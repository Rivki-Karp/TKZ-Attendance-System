using Microsoft.AspNetCore.Mvc;
using TKZ.Core.Interfaces;

namespace TKZ.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class TimeController(ITimeService timeService) : ControllerBase
{
    [HttpGet("current")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> GetCurrentTime()
    {
        var result = await timeService.GetZurichTimeAsync();
        return Ok(new { utcDateTime = result.UtcTime.ToString("o") });
    }
}
