using Microsoft.AspNetCore.Mvc;
using TKZ.Core.DTOs.Auth;
using TKZ.Core.Interfaces;

namespace TKZ.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class AuthController(IUserService userService) : ControllerBase
{
    /// <summary>
    /// Authenticates a user and returns a JWT token.
    /// </summary>
    [HttpPost("login")]
    [ProducesResponseType(typeof(LoginResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Login([FromBody] LoginRequestDto request)
    {
        var result = await userService.LoginAsync(request);

        if (result is null)
            return Unauthorized(new { message = "Invalid username or password." });

        return Ok(result);
    }
}
