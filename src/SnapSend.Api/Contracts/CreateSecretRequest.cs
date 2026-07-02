using System.ComponentModel.DataAnnotations;

namespace SnapSend.Api.Contracts;

public class CreateSecretRequest
{
    // Ciphertext is Base64 and capped at roughly 100 KB of raw encrypted bytes (Base64
    // inflates size by ~4/3). This is a text-secrets-only v1 — see project context for
    // the deferred file/attachment variant.
    public const int MaxCiphertextLength = 140_000;

    // AES-256-GCM IV is 12 bytes -> 16 Base64 chars. Generous cap well above that.
    public const int MaxIvLength = 100;

    [Required]
    [MinLength(1)]
    [MaxLength(MaxCiphertextLength)]
    public required string Ciphertext { get; set; }

    [Required]
    [MinLength(1)]
    [MaxLength(MaxIvLength)]
    public required string Iv { get; set; }

    // 5 min / 1 hr / 1 day / 1 week, per project scope.
    [AllowedValues(5, 60, 1440, 10080)]
    public int ExpiryMinutes { get; set; }

    [Range(1, 10)]
    public int MaxViews { get; set; }
}
