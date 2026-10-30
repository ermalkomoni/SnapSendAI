namespace SnapSend.Api.Contracts;

public record GetSecretResponse(string Ciphertext, string Iv, int ViewsRemaining, string Kind);
