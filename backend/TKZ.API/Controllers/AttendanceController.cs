using System.IdentityModel.Tokens.Jwt;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TKZ.Core.DTOs.Attendance;
using TKZ.Core.Interfaces;

namespace TKZ.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public sealed class AttendanceController(IAttendanceService attendanceService) : ControllerBase
{
    /// <summary>
    /// Extracts the user ID from the JWT "sub" claim.
    /// MapInboundClaims = false preserves the original "sub" claim name.
    /// </summary>
    private int CurrentUserId
    {
        get
        {
            var raw = User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value
                   ?? User.FindFirst("sub")?.Value;

            return int.TryParse(raw, out var id)
                ? id
                : throw new UnauthorizedAccessException("Cannot resolve user identity from token.");
        }
    }

    /// <summary>
    /// Clocks the current user in. Time is fetched from World Time API server-side.
    /// </summary>
    [HttpPost("clock-in")]
    [ProducesResponseType(typeof(ClockActionResultDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ClockActionResultDto), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ClockIn()
    {
        var result = await attendanceService.ClockInAsync(CurrentUserId);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    /// <summary>
    /// Clocks the current user out. Time is fetched from World Time API server-side.
    /// </summary>
    [HttpPost("clock-out")]
    [ProducesResponseType(typeof(ClockActionResultDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ClockActionResultDto), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ClockOut()
    {
        var result = await attendanceService.ClockOutAsync(CurrentUserId);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    /// <summary>
    /// Returns paginated attendance history for the current user.
    /// </summary>
    [HttpGet("history")]
    [ProducesResponseType(typeof(IEnumerable<AttendanceRecordDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetHistory(
        [FromQuery] int page     = 1,
        [FromQuery] int pageSize = 10)
    {
        var history = await attendanceService.GetHistoryAsync(CurrentUserId, page, pageSize);
        return Ok(history);
    }

    /// <summary>
    /// Returns the currently active (open) session, or null if not clocked in.
    /// </summary>
    [HttpGet("active")]
    [ProducesResponseType(typeof(AttendanceRecordDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetActive()
    {
        var active = await attendanceService.GetActiveSessionAsync(CurrentUserId);
        return Ok(active);
    }
}
