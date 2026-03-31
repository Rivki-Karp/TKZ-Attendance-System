using System.ComponentModel.DataAnnotations;

namespace TKZ.Core.DTOs.Auth;

public sealed record RegisterRequestDto(
    [Required, MaxLength(100)] string FullName,
    [Required, EmailAddress, MaxLength(255)] string Email,
    [Required, MaxLength(50)] string Username,
    [Required, MinLength(6)] string Password
);
