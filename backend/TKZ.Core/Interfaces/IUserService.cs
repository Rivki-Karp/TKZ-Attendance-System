using TKZ.Core.DTOs.Admin;
using TKZ.Core.DTOs.Auth;

namespace TKZ.Core.Interfaces;

public interface IUserService
{
    Task<LoginResponseDto?> LoginAsync(LoginRequestDto request);
    Task<(bool success, string message)> RegisterAsync(RegisterRequestDto request);
    Task<IEnumerable<UserDto>> GetAllUsersAsync();
}
