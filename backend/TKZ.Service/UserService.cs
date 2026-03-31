using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using TKZ.Core.Constants;
using TKZ.Core.DTOs.Admin;
using TKZ.Core.DTOs.Auth;
using TKZ.Core.Entities;
using TKZ.Core.Interfaces;

namespace TKZ.Service;

public sealed class UserService(
    IUserRepository userRepository,
    IConfiguration configuration) : IUserService
{
    public async Task<LoginResponseDto?> LoginAsync(LoginRequestDto request)
    {
        var user = await userRepository.GetByEmailAsync(request.Email);
        if (user is null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            return null;

        var token = GenerateJwtToken(user.Id, user.Username, user.Role);
        return new LoginResponseDto(user.Id, user.Username, user.FullName, token);
    }

    public async Task<(bool success, string message)> RegisterAsync(RegisterRequestDto request)
    {
        if (await userRepository.ExistsByUsernameAsync(request.Username))
            return (false, "Username is already taken.");

        if (await userRepository.ExistsByEmailAsync(request.Email))
            return (false, "Email is already registered.");

        var user = new User
        {
            Username     = request.Username,
            Email        = request.Email,
            FullName     = request.FullName,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            Role         = UserRole.Employee,
            CreatedAt    = DateTime.UtcNow,
        };

        await userRepository.AddAsync(user);
        await userRepository.SaveChangesAsync();

        return (true, $"Employee '{request.Username}' registered successfully.");
    }

    public async Task<IEnumerable<UserDto>> GetAllUsersAsync()
    {
        var users = await userRepository.GetAllAsync();
        return users.Select(u => new UserDto(u.Id, u.Username, u.Email, u.FullName, u.Role, u.CreatedAt));
    }

    private string GenerateJwtToken(int userId, string username, UserRole role)
    {
        var secretKey = configuration["JwtSettings:SecretKey"]
            ?? throw new InvalidOperationException("JWT SecretKey is not configured.");

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        Claim[] claims =
        [
            new(JwtRegisteredClaimNames.Sub, userId.ToString()),
            new(JwtRegisteredClaimNames.UniqueName, username),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            new(ClaimTypes.Role, role.ToString()),
        ];

        var token = new JwtSecurityToken(
            issuer: configuration["JwtSettings:Issuer"],
            audience: configuration["JwtSettings:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(AppConstants.JwtExpiryHours),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
