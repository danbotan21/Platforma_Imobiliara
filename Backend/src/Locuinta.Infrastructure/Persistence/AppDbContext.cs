using Microsoft.EntityFrameworkCore;
using Locuinta.Application.Common.Interfaces;
using Locuinta.Domain.Listings;

namespace Locuinta.Infrastructure.Persistence;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options), IAppDbContext
{

    public DbSet<Listing> Listings => Set<Listing>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Încarcă automat toate clasele IEntityTypeConfiguration<T> din Persistence/Configurations/.
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
    }
}
