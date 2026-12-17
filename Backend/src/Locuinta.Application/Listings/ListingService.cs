using Locuinta.Application.Common;
using Locuinta.Application.Common.Interfaces;
using Locuinta.Domain.Listings;
using Microsoft.EntityFrameworkCore;

namespace Locuinta.Application.Listings;

public class ListingService(IAppDbContext db) : IListingService
{
    public async Task<Result<List<ListingResponse>>> GetAllListingsAsync(CancellationToken ct)
    {
        var listings = await db.Listings
            .Select(l => new ListingResponse(
                l.Id,
                l.Title,
                l.Description,
                l.Price,
                l.Views,
                l.Status,
                l.Type,
                l.CreatedAt,
                l.PublishedAt
            ))
            .ToListAsync(ct);

        return Result<List<ListingResponse>>.Success(listings);
    }

    public async Task<Result<ListingResponse>> GetListingByIdAsync(int id, CancellationToken ct)
    {
        var listing = await db.Listings
            .Where(l => l.Id == id)
            .Select(l => new ListingResponse(
                l.Id,
                l.Title,
                l.Description,
                l.Price,
                l.Views,
                l.Status,
                l.Type,
                l.CreatedAt,
                l.PublishedAt
            ))
            .FirstOrDefaultAsync(ct);

        if (listing is null)
        {
            return Result<ListingResponse>.Failure(Error.NotFound("Anuntul nu exista"));
        }

        return Result<ListingResponse>.Success(listing);
    }

    public async Task<Result<ListingResponse>> CreateListingAsync(CreateListingRequest input, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(input.Title))
        {
            return Result<ListingResponse>.Failure(Error.Validation("Titlu e obligatoriu"));
        }

        if (input.Title.Length > 200)
        {
            return Result<ListingResponse>.Failure(Error.Validation("Titlul nu este permis sa fie mai mare de 200"));
        }

        if (input.Description.Length > 500)
        {
            return Result<ListingResponse>.Failure(Error.Validation("Descrierea nu este permisa sa fie mai mare de 500"));
        }

        if (input.Price <= 0)
        {
            return Result<ListingResponse>.Failure(Error.Validation("Pretul nu poate fi 0 sau mai mic"));
        }

        if (input.Price > 10000000)
        {
            return Result<ListingResponse>.Failure(Error.Validation("Pretul nu este o suma realista"));
        }

        var newListing = new Listing
        {
            Title = input.Title,
            Description = input.Description,
            Price = input.Price,
            CreatedAt = DateTime.UtcNow,
            Type = input.Type,
            Status = ListingStatus.Pending,
        };

        db.Listings.Add(newListing);
        await db.SaveChangesAsync(ct);

        var response = ToResponse(newListing);

        return Result<ListingResponse>.Success(response);
    }

    public async Task<Result<ListingResponse>> UpdateListingByIdAsync(int id, UpdateListingRequest input, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(input.Title))
        {
            return Result<ListingResponse>.Failure(Error.Validation("Titlu este gol. Introdu ceva"));
        }

        if (input.Title.Length > 200)
        {
            return Result<ListingResponse>.Failure(Error.Validation("Titlul nu este permis sa fie mai mare de 200"));
        }

        if (input.Description.Length > 500)
        {
            return Result<ListingResponse>.Failure(Error.Validation("Descrierea nu este permisa sa fie mai mare de 500"));
        }

        if (input.Price <= 0)
        {
            return Result<ListingResponse>.Failure(Error.Validation("Pretul nu poate fi 0 sau mai mic"));
        }

        if (input.Price > 10000000)
        {
            return Result<ListingResponse>.Failure(Error.Validation("Pretul nu este o suma realista"));
        }

        var findListing = await db.Listings
            .Where(l => l.Id == id)
            .FirstOrDefaultAsync(ct);

        if (findListing is null)
        {
            return Result<ListingResponse>.Failure(Error.NotFound("Anuntul nu a fost gasit"));
        }

        findListing.Title = input.Title;
        findListing.Description = input.Description;
        findListing.Price = input.Price;
        findListing.Type = input.Type;
        findListing.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync(ct);

        var response = ToResponse(findListing);

        return Result<ListingResponse>.Success(response);
    }

    public async Task<Result> DeleteListingByIdAsync(int id, CancellationToken ct)
    {
        var findListForDelete = await db.Listings
            .Where(l => l.Id == id)
            .FirstOrDefaultAsync(ct);

        if (findListForDelete is null)
        {
            return Result.Failure(Error.NotFound("Anuntul nu a fost gasit"));
        }

        db.Listings.Remove(findListForDelete);
        await db.SaveChangesAsync(ct);

        return Result.Success();
    }


    private static ListingResponse ToResponse(Listing l) => new(
     l.Id,
     l.Title,
     l.Description,
     l.Price,
     l.Views,
     l.Status,
     l.Type,
     l.CreatedAt,
     l.PublishedAt);
}
