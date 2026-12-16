using Microsoft.EntityFrameworkCore;
using Locuinta.Domain.Listings;
namespace Locuinta.Application.Common.Interfaces;


// Application vede baza de date DOAR prin interfața asta.
// Implementarea (AppDbContext + PostgreSQL) e în Infrastructure.
public interface IAppDbContext
{
    DbSet<Listing> Listings { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
