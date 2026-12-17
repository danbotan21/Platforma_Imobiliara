using Microsoft.Extensions.DependencyInjection;
using Locuinta.Application.Listings;
namespace Locuinta.Application;

public static class DependencyInjection
{
    // Apelat din Api/Program.cs. Înregistrezi aici serviciile din fiecare feature, ex:
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IListingService, ListingService>();
        return services;
    }
}
