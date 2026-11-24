using Locuinta.Application.Common.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Locuinta.Infrastructure.Persistence;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options), IAppDbContext
{
    // Pentru fiecare DbSet din IAppDbContext pui implementarea aici, ex:
    // public DbSet<Listing> Listings => Set<Listing>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Încarcă automat toate clasele IEntityTypeConfiguration<T> din Persistence/Configurations/.
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
    }
}
