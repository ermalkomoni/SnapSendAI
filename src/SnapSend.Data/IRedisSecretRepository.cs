using SnapSend.Domain;

namespace SnapSend.Data;

public interface IRedisSecretRepository
{
    /// <summary>
    /// Writes a new secret entry to Redis and sets the key's TTL to <paramref name="ttl"/>.
    /// </summary>
    Task CreateAsync(SecretEntry entry, TimeSpan ttl);

    /// <summary>
    /// Reads a secret and decrements its remaining view count, deleting it once exhausted.
    /// Returns null if the secret does not exist (never existed, expired, or already burned).
    /// </summary>
    /// <remarks>
    /// NOTE: this is a naive, non-atomic implementation for Phase B2 only. Under concurrent
    /// requests it has a race window (see Phase B4, which replaces it with a Redis Lua script).
    /// </remarks>
    Task<SecretEntry?> TryGetAndDecrementAsync(string id);

    /// <summary>
    /// Deletes a secret only if it exists and <paramref name="deleteToken"/> matches.
    /// </summary>
    Task<SecretDeleteResult> DeleteAsync(string id, string deleteToken);
}
