using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using SnapSend.Data;
using StackExchange.Redis;

namespace SnapSend.Services;

public static class ServiceCollectionExtensions
{
    /// <summary>
    /// Wires up the Redis connection and repository layer. Connects eagerly (and
    /// synchronously) so the app fails fast at startup if Redis is unreachable,
    /// rather than surfacing a confusing error on the first request.
    /// </summary>
    public static IServiceCollection AddSnapSendServices(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration["Redis:ConnectionString"];
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException(
                "Redis:ConnectionString is not configured. Set it in appsettings.json, user secrets, or an environment variable.");
        }

        var redisOptions = ConfigurationOptions.Parse(connectionString);
        redisOptions.AbortOnConnectFail = true;

        var connectionMultiplexer = ConnectionMultiplexer.Connect(redisOptions);

        services.AddSingleton<IConnectionMultiplexer>(connectionMultiplexer);
        services.AddSingleton<IRedisSecretRepository, RedisSecretRepository>();
        services.AddScoped<ISecretService, SecretService>();

        return services;
    }
}
