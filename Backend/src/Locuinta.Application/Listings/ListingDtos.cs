using Locuinta.Domain.Listings;

namespace Locuinta.Application.Listings;

public record CreateListingRequest(
    string Title,
    string Description,
    decimal Price,
    ListingType Type
);

public record UpdateListingRequest(
    string Title,
    string Description,
    decimal Price,
    ListingType Type
);

public record ListingResponse(
    int Id,
    string Title,
    string Description,
    decimal Price,
    int Views,
    ListingStatus Status,
    ListingType Type,
    DateTime CreatedAt,
    DateTime? PublishedAt
);
