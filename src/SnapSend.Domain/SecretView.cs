namespace SnapSend.Domain;

/// <summary>
/// What a viewer is allowed to see. Deliberately excludes <see cref="SecretEntry.DeleteToken"/>
/// and <see cref="SecretEntry.MaxViews"/> — the API's GET response should never leak them.
/// </summary>
public record SecretView(string Ciphertext, string Iv, int ViewsRemaining, string Kind = SecretKinds.Text);
