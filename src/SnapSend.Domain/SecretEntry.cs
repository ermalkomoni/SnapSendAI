namespace SnapSend.Domain;

/// <summary>
/// Plain Redis-backed value object for a one-time secret. No ORM/EF Core involved —
/// this is persisted directly as a Redis hash by the Data layer.
/// </summary>
public class SecretEntry
{
    public required string Id { get; set; }
    public required string Ciphertext { get; set; }
    public required string Iv { get; set; }
    public int MaxViews { get; set; }
    public int ViewsRemaining { get; set; }
    public required string DeleteToken { get; set; }
    public DateTimeOffset CreatedAt { get; set; }

    // "text" or "file". Not secret — the file name, type and bytes all live inside the
    // ciphertext; this only tells the viewer which envelope format to expect.
    public string Kind { get; set; } = SecretKinds.Text;
}
