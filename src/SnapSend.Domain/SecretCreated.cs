namespace SnapSend.Domain;

/// <summary>Result of creating a secret — returned to the caller once, never persisted as-is.</summary>
public record SecretCreated(string Id, string DeleteToken);
