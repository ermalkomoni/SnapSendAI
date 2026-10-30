using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using SnapSend.Api.Contracts;
using SnapSend.Api.RateLimiting;
using SnapSend.Domain;
using SnapSend.Services;

namespace SnapSend.Api.Controllers;

[ApiController]
[Route("api/secrets")]
public class SecretsController : ControllerBase
{
    private readonly ISecretService _secretService;

    public SecretsController(ISecretService secretService)
    {
        _secretService = secretService;
    }

    [HttpPost]
    [EnableRateLimiting(RateLimitPolicies.CreateSecretPerIp)]
    // Slightly above CreateSecretRequest's largest field-level cap (file ciphertext + iv) to
    // leave headroom for JSON structure/whitespace, while still rejecting abusive payloads
    // early. Overrides the global Kestrel limit for this endpoint only.
    [RequestSizeLimit(7_500_000)]
    [ProducesResponseType(typeof(CreateSecretResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
    public async Task<ActionResult<CreateSecretResponse>> Create([FromBody] CreateSecretRequest request)
    {
        var created = await _secretService.CreateSecretAsync(
            request.Ciphertext, request.Iv, request.ExpiryMinutes, request.MaxViews, request.Kind);

        var response = new CreateSecretResponse(created.Id, created.DeleteToken);
        return CreatedAtAction(nameof(Get), new { id = created.Id }, response);
    }

    [HttpGet("{id}")]
    [ProducesResponseType(typeof(GetSecretResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<GetSecretResponse>> Get(string id)
    {
        var view = await _secretService.GetSecretAsync(id);
        if (view is null)
        {
            // Not found, expired, and already-burned are all indistinguishable on purpose —
            // leaking which case it was would leak information about the secret's history.
            return NotFound();
        }

        return Ok(new GetSecretResponse(view.Ciphertext, view.Iv, view.ViewsRemaining, view.Kind));
    }

    [HttpDelete("{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(string id, [FromQuery] string? token)
    {
        if (string.IsNullOrWhiteSpace(token))
        {
            return BadRequest(new { error = "The 'token' query parameter is required." });
        }

        var result = await _secretService.DeleteSecretAsync(id, token);
        return result switch
        {
            SecretDeleteResult.Deleted => NoContent(),
            SecretDeleteResult.NotFound => NotFound(),
            SecretDeleteResult.TokenMismatch => StatusCode(StatusCodes.Status403Forbidden),
            _ => StatusCode(StatusCodes.Status500InternalServerError)
        };
    }
}
