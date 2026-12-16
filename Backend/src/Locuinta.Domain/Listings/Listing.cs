using Locuinta.Domain.Common;
namespace Locuinta.Domain.Listings;


public class Listing : BaseEntity
{
    public required string Title { get; set; }
    public required string Description { get; set; }
    public decimal Price { get; set; }
    public ListingType Type { get; set; }
    public ListingStatus Status { get; set; }
    public DateTime? PublishedAt { get; set; }
    public int Views { get; set; }
}

