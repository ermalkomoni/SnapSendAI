using System.Security.Cryptography;
using SnapSend.Data;
using SnapSend.Domain;

namespace SnapSend.Services;

public class SecretService : ISecretService
{
    private readonly IRedisSecretRepository _repository;

    public SecretService(IRedisSecretRepository repository)
    {
        _repository = repository;
    }

    public async Task<SecretCreated> CreateSecretAsync(string ciphertext, string iv, int expiryMinutes, int maxViews, string kind)
    {
        var entry = new SecretEntry
        {
            Id = GenerateUrlSafeToken(),
            Ciphertext = ciphertext,
            Iv = iv,
            MaxViews = maxViews,
            ViewsRemaining = maxViews,
            DeleteToken = GenerateUrlSafeToken(),
            CreatedAt = DateTimeOffset.UtcNow,
            Kind = kind
        };

        await _repository.CreateAsync(entry, TimeSpan.FromMinutes(expiryMinutes));

        return new SecretCreated(entry.Id, entry.DeleteToken);
    }

    public Task<SecretView?> GetSecretAsync(string id)
    {
        return _repository.TryGetAndDecrementAsync(id);
    }

    public Task<SecretDeleteResult> DeleteSecretAsync(string id, string deleteToken)
    {
        return _repository.DeleteAsync(id, deleteToken);
    }

    // Cryptographically random, URL-safe (no padding/slashes), used for both the share ID
    // and the delete token. Neither is a secret-adjacent value on its own — the encryption
    // key never touches this layer at all.
    private static string GenerateUrlSafeToken()
    {
        return Convert.ToHexString(RandomNumberGenerator.GetBytes(16)).ToLowerInvariant();
    }
}
