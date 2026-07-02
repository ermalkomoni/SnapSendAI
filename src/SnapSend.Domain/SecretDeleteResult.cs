namespace SnapSend.Domain;

/// <summary>
/// Result of a manual delete attempt, distinguishing "never existed / already gone"
/// from "exists but the caller supplied the wrong delete token" so the API layer
/// can map these to 404 vs 403 respectively.
/// </summary>
public enum SecretDeleteResult
{
    Deleted,
    NotFound,
    TokenMismatch
}
