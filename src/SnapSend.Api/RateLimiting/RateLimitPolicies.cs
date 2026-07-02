namespace SnapSend.Api.RateLimiting;

public static class RateLimitPolicies
{
    // Attribute arguments must be compile-time constants, so this lives here rather than
    // as a local const in Program.cs, to avoid the name being duplicated (and drifting) in
    // both Program.cs and SecretsController.
    public const string CreateSecretPerIp = "CreateSecretPerIp";
}
