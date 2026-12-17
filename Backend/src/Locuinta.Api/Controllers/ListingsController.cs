using Locuinta.Application.Listings;
using Microsoft.AspNetCore.Mvc;

namespace Locuinta.Api.Controllers;


public class ListingsController(IListingService listingService) : ApiController
{

    [HttpGet]
    public async Task<IActionResult> GetAllListings(CancellationToken ct) =>
        FromResult(await listingService.GetAllListingsAsync(ct));


    [HttpGet("{id}")]
    public async Task<IActionResult> GetListing(int id, CancellationToken ct) =>
        FromResult(await listingService.GetListingByIdAsync(id, ct));



    [HttpPost]
    public async Task<IActionResult> CreateListing(CreateListingRequest input, CancellationToken ct)
    {
        var result = await listingService.CreateListingAsync(input, ct);

        if (!result.IsSuccess)
        {
            return FromResult(result);
        }

        return CreatedAtAction(nameof(GetListing), new { id = result.Value!.Id }, result.Value);
    }



    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateListing(int id, UpdateListingRequest input, CancellationToken ct) => FromResult(await listingService.UpdateListingByIdAsync(id, input, ct));


    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteListing(int id, CancellationToken ct) =>
    FromResult(await listingService.DeleteListingByIdAsync(id, ct));
















}