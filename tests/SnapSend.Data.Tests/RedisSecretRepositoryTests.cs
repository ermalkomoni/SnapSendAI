using SnapSend.Data;
using SnapSend.Domain;
using StackExchange.Redis;
using Xunit;

namespace SnapSend.Data.Tests;

/// <summary>
/// Integration tests against a real local Redis instance (see docker-compose.yml at the
/// solution root). Run `docker-compose up -d` before running these tests.
/// </summary>
public class RedisSecretRepositoryTests : IAsyncLifetime
{
    private ConnectionMultiplexer _connectionMultiplexer = null!;
    private RedisSecretRepository _repository = null!;

    public async Task InitializeAsync()
    {
        _connectionMultiplexer = await ConnectionMultiplexer.ConnectAsync("localhost:6379");
        _repository = new RedisSecretRepository(_connectionMultiplexer);
    }

    public Task DisposeAsync()
    {
        _connectionMultiplexer.Dispose();
        return Task.CompletedTask;
    }

    private static SecretEntry NewEntry(int maxViews = 1) => new()
    {
        Id = Guid.NewGuid().ToString("N"),
        Ciphertext = "cGxhY2Vob2xkZXItY2lwaGVydGV4dA==",
        Iv = "cGxhY2Vob2xkZXItaXY=",
        MaxViews = maxViews,
        ViewsRemaining = maxViews,
        DeleteToken = Guid.NewGuid().ToString("N"),
        CreatedAt = DateTimeOffset.UtcNow
    };

    [Fact]
    public async Task CreateAsync_PersistsEntry_WithCorrectTtl()
    {
        var entry = NewEntry();
        var ttl = TimeSpan.FromMinutes(5);

        await _repository.CreateAsync(entry, ttl);

        var database = _connectionMultiplexer.GetDatabase();
        var actualTtl = await database.KeyTimeToLiveAsync($"secret:{entry.Id}");

        Assert.True(actualTtl.HasValue, "Expected the key to have a TTL set.");
        Assert.InRange(actualTtl!.Value, TimeSpan.FromMinutes(4.5), ttl);
    }

    [Fact]
    public async Task TryGetAndDecrementAsync_ReturnsEntry_ForExistingSecret()
    {
        var entry = NewEntry(maxViews: 2);
        await _repository.CreateAsync(entry, TimeSpan.FromMinutes(5));

        var result = await _repository.TryGetAndDecrementAsync(entry.Id);

        Assert.NotNull(result);
        Assert.Equal(entry.Ciphertext, result!.Ciphertext);
        Assert.Equal(entry.Iv, result.Iv);
        Assert.Equal(1, result.ViewsRemaining);
    }

    [Fact]
    public async Task TryGetAndDecrementAsync_DeletesEntry_AfterLastView()
    {
        var entry = NewEntry(maxViews: 1);
        await _repository.CreateAsync(entry, TimeSpan.FromMinutes(5));

        var firstRead = await _repository.TryGetAndDecrementAsync(entry.Id);
        var secondRead = await _repository.TryGetAndDecrementAsync(entry.Id);

        Assert.NotNull(firstRead);
        Assert.Null(secondRead);
    }

    [Fact]
    public async Task TryGetAndDecrementAsync_ReturnsNull_ForUnknownId()
    {
        var result = await _repository.TryGetAndDecrementAsync(Guid.NewGuid().ToString("N"));

        Assert.Null(result);
    }

    [Fact]
    public async Task DeleteAsync_Deletes_WhenTokenMatches()
    {
        var entry = NewEntry();
        await _repository.CreateAsync(entry, TimeSpan.FromMinutes(5));

        var result = await _repository.DeleteAsync(entry.Id, entry.DeleteToken);

        Assert.Equal(SecretDeleteResult.Deleted, result);
        Assert.Null(await _repository.TryGetAndDecrementAsync(entry.Id));
    }

    [Fact]
    public async Task DeleteAsync_ReturnsTokenMismatch_WhenTokenIsWrong()
    {
        var entry = NewEntry();
        await _repository.CreateAsync(entry, TimeSpan.FromMinutes(5));

        var result = await _repository.DeleteAsync(entry.Id, "wrong-token");

        Assert.Equal(SecretDeleteResult.TokenMismatch, result);
    }

    [Fact]
    public async Task DeleteAsync_ReturnsNotFound_ForUnknownId()
    {
        var result = await _repository.DeleteAsync(Guid.NewGuid().ToString("N"), "any-token");

        Assert.Equal(SecretDeleteResult.NotFound, result);
    }

    [Theory]
    [InlineData(SecretKinds.Text)]
    [InlineData(SecretKinds.File)]
    public async Task TryGetAndDecrementAsync_ReturnsStoredKind(string kind)
    {
        var entry = NewEntry();
        entry.Kind = kind;
        await _repository.CreateAsync(entry, TimeSpan.FromMinutes(5));

        var result = await _repository.TryGetAndDecrementAsync(entry.Id);

        Assert.NotNull(result);
        Assert.Equal(kind, result!.Kind);
    }

    // Secrets created before file support existed have no Kind field in their hash.
    [Fact]
    public async Task TryGetAndDecrementAsync_ReturnsTextKind_ForLegacyEntryWithoutKind()
    {
        var id = Guid.NewGuid().ToString("N");
        var key = $"secret:{id}";
        var database = _connectionMultiplexer.GetDatabase();
        await database.HashSetAsync(key,
        [
            new(nameof(SecretEntry.Ciphertext), "cGxhY2Vob2xkZXItY2lwaGVydGV4dA=="),
            new(nameof(SecretEntry.Iv), "cGxhY2Vob2xkZXItaXY="),
            new(nameof(SecretEntry.MaxViews), 1),
            new(nameof(SecretEntry.ViewsRemaining), 1),
            new(nameof(SecretEntry.DeleteToken), Guid.NewGuid().ToString("N")),
            new(nameof(SecretEntry.CreatedAt), DateTimeOffset.UtcNow.ToString("O"))
        ]);
        await database.KeyExpireAsync(key, TimeSpan.FromMinutes(5));

        var result = await _repository.TryGetAndDecrementAsync(id);

        Assert.NotNull(result);
        Assert.Equal(SecretKinds.Text, result!.Kind);
    }

    [Fact]
    public async Task TryGetAndDecrementAsync_HandlesMaxSizeFileCiphertext()
    {
        var entry = NewEntry(maxViews: 1);
        entry.Kind = SecretKinds.File;
        entry.Ciphertext = new string('A', 7_000_000);
        await _repository.CreateAsync(entry, TimeSpan.FromMinutes(5));

        var firstRead = await _repository.TryGetAndDecrementAsync(entry.Id);
        var secondRead = await _repository.TryGetAndDecrementAsync(entry.Id);

        Assert.NotNull(firstRead);
        Assert.Equal(entry.Ciphertext.Length, firstRead!.Ciphertext.Length);
        Assert.Equal(entry.Ciphertext, firstRead.Ciphertext);
        Assert.Equal(SecretKinds.File, firstRead.Kind);
        Assert.Null(secondRead);
    }

    // Guards against the exact race the naive Phase B2 implementation was vulnerable to:
    // many concurrent readers hitting a "burn after 1 view" secret must yield exactly one
    // winner. Repeated across several rounds so a single lucky interleaving can't mask a
    // race — a non-atomic implementation would occasionally (not always) let >1 through.
    [Fact]
    public async Task TryGetAndDecrementAsync_IsRaceSafe_UnderConcurrentReads()
    {
        const int rounds = 5;
        const int concurrentReaders = 25;

        for (var round = 0; round < rounds; round++)
        {
            var entry = NewEntry(maxViews: 1);
            await _repository.CreateAsync(entry, TimeSpan.FromMinutes(5));

            var tasks = Enumerable.Range(0, concurrentReaders)
                .Select(_ => _repository.TryGetAndDecrementAsync(entry.Id))
                .ToArray();

            var results = await Task.WhenAll(tasks);
            var successCount = results.Count(r => r is not null);

            Assert.True(
                successCount == 1,
                $"Round {round}: expected exactly 1 of {concurrentReaders} concurrent reads to succeed, got {successCount}.");
        }
    }
}
