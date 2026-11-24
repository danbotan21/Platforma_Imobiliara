using Microsoft.Extensions.DependencyInjection;

namespace Locuinta.Application;

public static class DependencyInjection
{
    // Apelat din Api/Program.cs. Înregistrezi aici serviciile din fiecare feature, ex:
    // services.AddScoped<IListingService, ListingService>();
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        return services;
    }
}
