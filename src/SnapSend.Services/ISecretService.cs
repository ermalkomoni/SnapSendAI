using SnapSend.Domain;

namespace SnapSend.Services;

public interface ISecretService
{
    Task<SecretCreated> CreateSecretAsync(string ciphertext, string iv, int expiryMinutes, int maxViews, string kind);

    /// <summary>Retrieves and burns a view. Returns null if not found, expired, or already burned.</summary>
    Task<SecretView?> GetSecretAsync(string id);

    Task<SecretDeleteResult> DeleteSecretAsync(string id, string deleteToken);
}
