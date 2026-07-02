using SnapSend.Domain;
using StackExchange.Redis;

namespace SnapSend.Data;

public class RedisSecretRepository : IRedisSecretRepository
{
    private readonly IConnectionMultiplexer _connectionMultiplexer;

    public RedisSecretRepository(IConnectionMultiplexer connectionMultiplexer)
    {
        _connectionMultiplexer = connectionMultiplexer;
    }

    private IDatabase Database => _connectionMultiplexer.GetDatabase();

    private static string KeyFor(string id) => $"secret:{id}";

    public async Task CreateAsync(SecretEntry entry, TimeSpan ttl)
    {
        var key = KeyFor(entry.Id);
        var hashEntries = new HashEntry[]
        {
            new(nameof(SecretEntry.Ciphertext), entry.Ciphertext),
            new(nameof(SecretEntry.Iv), entry.Iv),
            new(nameof(SecretEntry.MaxViews), entry.MaxViews),
            new(nameof(SecretEntry.ViewsRemaining), entry.ViewsRemaining),
            new(nameof(SecretEntry.DeleteToken), entry.DeleteToken),
            new(nameof(SecretEntry.CreatedAt), entry.CreatedAt.ToString("O"))
        };

        var transaction = Database.CreateTransaction();
        _ = transaction.HashSetAsync(key, hashEntries);
        _ = transaction.KeyExpireAsync(key, ttl);
        await transaction.ExecuteAsync();
    }

    public async Task<SecretEntry?> TryGetAndDecrementAsync(string id)
    {
        // NOTE: naive read-then-write, NOT atomic. Two concurrent requests against a
        // "burn after 1 view" secret can both read ViewsRemaining=1 here and both succeed,
        // which defeats the "burn on read" guarantee. This is fixed in Phase B4 with a
        // single atomic Lua script (check + decrement + conditional delete in one round trip).
        var key = KeyFor(id);
        var entry = await ReadEntryAsync(key);
        if (entry is null)
        {
            return null;
        }

        var remainingAfterThisView = entry.ViewsRemaining - 1;
        if (remainingAfterThisView <= 0)
        {
            await Database.KeyDeleteAsync(key);
        }
        else
        {
            await Database.HashSetAsync(key, nameof(SecretEntry.ViewsRemaining), remainingAfterThisView);
        }

        entry.ViewsRemaining = remainingAfterThisView;
        return entry;
    }

    public async Task<SecretDeleteResult> DeleteAsync(string id, string deleteToken)
    {
        var key = KeyFor(id);
        var storedToken = await Database.HashGetAsync(key, nameof(SecretEntry.DeleteToken));
        if (storedToken.IsNull)
        {
            return SecretDeleteResult.NotFound;
        }

        if (storedToken != deleteToken)
        {
            return SecretDeleteResult.TokenMismatch;
        }

        await Database.KeyDeleteAsync(key);
        return SecretDeleteResult.Deleted;
    }

    private async Task<SecretEntry?> ReadEntryAsync(string key)
    {
        var hash = await Database.HashGetAllAsync(key);
        if (hash.Length == 0)
        {
            return null;
        }

        var fields = hash.ToDictionary(e => e.Name.ToString(), e => e.Value);

        return new SecretEntry
        {
            Id = key[(key.IndexOf(':') + 1)..],
            Ciphertext = fields[nameof(SecretEntry.Ciphertext)]!,
            Iv = fields[nameof(SecretEntry.Iv)]!,
            MaxViews = (int)fields[nameof(SecretEntry.MaxViews)],
            ViewsRemaining = (int)fields[nameof(SecretEntry.ViewsRemaining)],
            DeleteToken = fields[nameof(SecretEntry.DeleteToken)]!,
            CreatedAt = DateTimeOffset.Parse(fields[nameof(SecretEntry.CreatedAt)]!)
        };
    }
}
