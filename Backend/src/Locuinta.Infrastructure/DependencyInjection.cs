using Locuinta.Application.Common.Interfaces;
using Locuinta.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Locuinta.Infrastructure;

public static class DependencyInjection
{
    // Apelat din Api/Program.cs. Aici legi interfețele din Application de implementările reale.
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("Default");
        if (string.IsNullOrWhiteSpace(connectionString))
            throw new InvalidOperationException("Lipsește ConnectionStrings:Default din configurare.");

        services.AddDbContext<AppDbContext>(options => options.UseNpgsql(connectionString));
        services.AddScoped<IAppDbContext>(sp => sp.GetRequiredService<AppDbContext>());

        // /health verifică și conexiunea la PostgreSQL (Unhealthy dacă baza nu răspunde).
        services.AddHealthChecks().AddDbContextCheck<AppDbContext>("database");

        // Mai târziu: services.AddScoped<IEmailSender, SmtpEmailSender>(); etc.
        return services;
    }
}
