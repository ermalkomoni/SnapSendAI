using System.Threading.RateLimiting;
using SnapSend.Api.RateLimiting;
using SnapSend.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

const string FrontendCorsPolicy = "Frontend";
// Empty by default (fails closed) — no wildcard is ever used, only explicit configured origins.
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(options =>
{
    options.AddPolicy(FrontendCorsPolicy, policy =>
    {
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Global Kestrel-level safety net so an oversized body is rejected while streaming the
// request, before it's ever buffered or reaches application/validation code. The per-field
// caps in CreateSecretRequest are the "real" limits; this is defense in depth on top of them.
builder.WebHost.ConfigureKestrel(kestrel =>
{
    kestrel.Limits.MaxRequestBodySize = 256 * 1024;
});

var rateLimitPermits = builder.Configuration.GetValue<int?>("RateLimiting:CreateSecretPermitLimit") ?? 10;
var rateLimitWindowSeconds = builder.Configuration.GetValue<int?>("RateLimiting:CreateSecretWindowSeconds") ?? 60;
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

    // Fixed window, per client IP: simplest limiter that stops naive abuse/scripted spam
    // of the create endpoint without needing any extra infrastructure (Redis-backed limiter
    // would be needed for a multi-instance deployment, but a single-instance portfolio
    // deployment doesn't need that complexity).
    options.AddPolicy(RateLimitPolicies.CreateSecretPerIp, httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = rateLimitPermits,
                Window = TimeSpan.FromSeconds(rateLimitWindowSeconds),
                QueueLimit = 0
            }));
});

// Connects to Redis eagerly, so a misconfigured/unreachable Redis fails app startup
// immediately instead of surfacing as a runtime error on the first request.
builder.Services.AddSnapSendServices(builder.Configuration);

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Baseline security headers. This is an API (JSON only), so there's no need for a full CSP.
app.Use(async (context, next) =>
{
    context.Response.Headers.Append("X-Content-Type-Options", "nosniff");
    context.Response.Headers.Append("X-Frame-Options", "DENY");
    context.Response.Headers.Append("Referrer-Policy", "no-referrer");
    await next();
});

app.UseHttpsRedirection();

app.UseCors(FrontendCorsPolicy);

app.UseAuthorization();

app.UseRateLimiter();

app.MapControllers();

app.MapGet("/health", () => Results.Ok(new { status = "healthy" }));

app.Run();
