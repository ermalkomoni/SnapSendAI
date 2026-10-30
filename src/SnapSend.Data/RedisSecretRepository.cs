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
            new(nameof(SecretEntry.CreatedAt), entry.CreatedAt.ToString("O")),
            new(nameof(SecretEntry.Kind), entry.Kind)
        };

        var transaction = Database.CreateTransaction();
        _ = transaction.HashSetAsync(key, hashEntries);
        _ = transaction.KeyExpireAsync(key, ttl);
        await transaction.ExecuteAsync();
    }

    // Why this must be a single atomic script rather than "read views, then decrement, then
    // delete if zero" in separate round trips: with separate commands, two concurrent GET
    // requests against a "burn after 1 view" secret can both read ViewsRemaining=1 before
    // either one writes back, so both would decrement to 0 and both would successfully return
    // the ciphertext — defeating the entire "burn on read" guarantee. Redis executes a Lua
    // script as one indivisible operation (no other client's commands can interleave with it),
    // so EXISTS + HGET + decrement + DEL/HSET all happen as a single step: only one caller can
    // ever observe ViewsRemaining go from 1 to 0.
    private const string BurnOnReadScript = """
        if redis.call('EXISTS', KEYS[1]) == 0 then
            return false
        end

        local viewsRemaining = tonumber(redis.call('HGET', KEYS[1], 'ViewsRemaining'))
        local ciphertext = redis.call('HGET', KEYS[1], 'Ciphertext')
        local iv = redis.call('HGET', KEYS[1], 'Iv')
        -- Entries written before file secrets existed have no Kind field; they are all text.
        local kind = redis.call('HGET', KEYS[1], 'Kind')
        if not kind then
            kind = 'text'
        end

        viewsRemaining = viewsRemaining - 1

        if viewsRemaining <= 0 then
            redis.call('DEL', KEYS[1])
        else
            redis.call('HSET', KEYS[1], 'ViewsRemaining', viewsRemaining)
        end

        return {ciphertext, iv, viewsRemaining, kind}
        """;

    public async Task<SecretView?> TryGetAndDecrementAsync(string id)
    {
        var key = KeyFor(id);
        var result = await Database.ScriptEvaluateAsync(BurnOnReadScript, [(RedisKey)key]);

        // The script returns Lua `false` (never existed, expired, or already burned) as a
        // Redis nil reply — deliberately the same shape for all three cases.
        if (result.IsNull)
        {
            return null;
        }

        var values = (RedisValue[])result!;
        return new SecretView(
            Ciphertext: values[0]!,
            Iv: values[1]!,
            ViewsRemaining: (int)values[2],
            Kind: values[3]!);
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
}
