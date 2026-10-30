using System.ComponentModel.DataAnnotations;
using SnapSend.Domain;

namespace SnapSend.Api.Contracts;

public class CreateSecretRequest : IValidatableObject
{
    // Text ciphertext is Base64 and capped at roughly 100 KB of raw encrypted bytes (Base64
    // inflates size by ~4/3).
    public const int MaxCiphertextLength = 140_000;

    // File ciphertext: a 5 MB raw file plus its encrypted envelope (name, type, GCM tag),
    // Base64-encoded, lands just under 7 MB.
    public const int MaxFileCiphertextLength = 7_000_000;

    // AES-256-GCM IV is 12 bytes -> 16 Base64 chars. Generous cap well above that.
    public const int MaxIvLength = 100;

    // The attribute enforces the larger file cap; Validate() narrows it back down for text.
    [Required]
    [MinLength(1)]
    [MaxLength(MaxFileCiphertextLength)]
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

    // Optional for backwards compatibility with clients that only send text secrets.
    [AllowedValues(SecretKinds.Text, SecretKinds.File)]
    public string Kind { get; set; } = SecretKinds.Text;

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (Kind == SecretKinds.Text && Ciphertext.Length > MaxCiphertextLength)
        {
            yield return new ValidationResult(
                $"Text secrets are limited to {MaxCiphertextLength} characters of ciphertext.",
                [nameof(Ciphertext)]);
        }
    }
}
