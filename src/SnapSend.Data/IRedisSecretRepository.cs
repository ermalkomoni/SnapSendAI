using SnapSend.Domain;

namespace SnapSend.Data;

public interface IRedisSecretRepository
{
    /// <summary>
    /// Writes a new secret entry to Redis and sets the key's TTL to <paramref name="ttl"/>.
    /// </summary>
    Task CreateAsync(SecretEntry entry, TimeSpan ttl);

    /// <summary>
    /// Atomically reads a secret and decrements its remaining view count, deleting it once
    /// exhausted. Returns null if the secret does not exist (never existed, expired, or
    /// already burned) — all three cases are indistinguishable to the caller by design.
    /// </summary>
    /// <remarks>
    /// Implemented as a single Redis Lua script (check + decrement + conditional delete +
    /// read, all in one round trip) so concurrent callers can never both "win" a read against
    /// a secret with one view remaining. See <see cref="RedisSecretRepository"/> for the script.
    /// </remarks>
    Task<SecretView?> TryGetAndDecrementAsync(string id);

    /// <summary>
    /// Deletes a secret only if it exists and <paramref name="deleteToken"/> matches.
    /// </summary>
    Task<SecretDeleteResult> DeleteAsync(string id, string deleteToken);
}
