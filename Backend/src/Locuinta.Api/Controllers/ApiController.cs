using Locuinta.Application.Common;
using Microsoft.AspNetCore.Mvc;

namespace Locuinta.Api.Controllers;

// Toate controllerele moștenesc de aici. Singurul rol: transformă Result în răspuns HTTP.
// Erorile ies ca ProblemDetails (formatul standard RFC 9457).
[ApiController]
[Route("api/[controller]")]
public abstract class ApiController : ControllerBase
{
    protected IActionResult FromResult<T>(Result<T> result) =>
        result.IsSuccess ? Ok(result.Value) : FromError(result.Error!);

    protected IActionResult FromResult(Result result) =>
        result.IsSuccess ? NoContent() : FromError(result.Error!);

    private ObjectResult FromError(Error error) =>
        Problem(
            title: error.Message,
            statusCode: error.Type switch
            {
                ErrorType.Validation => StatusCodes.Status400BadRequest,
                ErrorType.Unauthorized => StatusCodes.Status401Unauthorized,
                ErrorType.Forbidden => StatusCodes.Status403Forbidden,
                ErrorType.NotFound => StatusCodes.Status404NotFound,
                ErrorType.Conflict => StatusCodes.Status409Conflict,
                _ => StatusCodes.Status500InternalServerError,
            });
}
