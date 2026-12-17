using Locuinta.Application.Common;

namespace Locuinta.Application.Listings;

public interface IListingService
{
    Task<Result<List<ListingResponse>>> GetAllListingsAsync(CancellationToken ct);
    Task<Result<ListingResponse>> GetListingByIdAsync(int id, CancellationToken ct);
    Task<Result<ListingResponse>> CreateListingAsync(CreateListingRequest input, CancellationToken ct);
    Task<Result<ListingResponse>> UpdateListingByIdAsync(int id, UpdateListingRequest input, CancellationToken ct);
    Task<Result> DeleteListingByIdAsync(int id, CancellationToken ct);
}
