using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using TKZ.Core.DTOs.Admin;
using TKZ.Core.DTOs.Auth;
using TKZ.Core.Interfaces;

namespace TKZ.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public sealed class AdminController(
    IUserService       userService,
    IAttendanceService attendanceService) : ControllerBase
{
    /// <summary>
    /// Registers a new employee. Only admins can call this.
    /// </summary>
    [HttpPost("users")]
    [EnableRateLimiting("attendance")]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> RegisterEmployee([FromBody] RegisterRequestDto request)
    {
        var (success, message) = await userService.RegisterAsync(request);

        if (!success)
            return BadRequest(new { message });

        return StatusCode(StatusCodes.Status201Created, new { message });
    }

    /// <summary>
    /// Returns all employees (id, username, email, fullName, role, createdAt).
    /// </summary>
    [HttpGet("users")]
    [ProducesResponseType(typeof(IEnumerable<UserDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAllUsers()
    {
        var users = await userService.GetAllUsersAsync();
        return Ok(users);
    }

    /// <summary>
    /// Returns all attendance records with optional filters.
    /// Query params: userId, from (ISO date), to (ISO date), page, pageSize.
    /// </summary>
    [HttpGet("attendance")]
    [ProducesResponseType(typeof(IEnumerable<AdminAttendanceRecordDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAllAttendance(
        [FromQuery] int?      userId   = null,
        [FromQuery] DateTime? from     = null,
        [FromQuery] DateTime? to       = null,
        [FromQuery] int       page     = 1,
        [FromQuery] int       pageSize = 10)
    {
        var records = await attendanceService.GetAllAsync(userId, from, to, page, pageSize);
        return Ok(records);
    }

    /// <summary>
    /// Exports attendance records as CSV.
    /// Supports the same filters as GET /admin/attendance.
    /// </summary>
    [HttpGet("attendance/export")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> ExportAttendanceCsv(
        [FromQuery] int?      userId   = null,
        [FromQuery] DateTime? from     = null,
        [FromQuery] DateTime? to       = null)
    {
        // Fetch up to 10 000 rows for export (no paging)
        var records = await attendanceService.GetAllAsync(userId, from, to, page: 1, pageSize: 10_000);

        var csv = BuildCsv(records);
        var bytes = System.Text.Encoding.UTF8.GetBytes(csv);

        return File(bytes, "text/csv", $"attendance_export_{DateTime.UtcNow:yyyyMMdd_HHmmss}.csv");
    }

    private static string BuildCsv(IEnumerable<AdminAttendanceRecordDto> records)
    {
        var sb = new System.Text.StringBuilder();
        sb.AppendLine("Id,UserId,EmployeeFullName,ClockIn,ClockOut,DurationHours,Status,ReferenceApiId");

        foreach (var r in records)
        {
            var duration = r.Duration.HasValue
                ? r.Duration.Value.TotalHours.ToString("F2")
                : string.Empty;

            sb.AppendLine(string.Join(",",
                r.Id,
                r.UserId,
                $"\"{r.EmployeeFullName}\"",
                r.ClockIn.ToString("yyyy-MM-ddTHH:mm:ss"),
                r.ClockOut?.ToString("yyyy-MM-ddTHH:mm:ss") ?? string.Empty,
                duration,
                r.Status,
                r.ReferenceApiId ?? string.Empty));
        }

        return sb.ToString();
    }
}
