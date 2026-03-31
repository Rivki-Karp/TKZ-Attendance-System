using System.ComponentModel.DataAnnotations;

namespace TKZ.Core.DTOs.Auth;

public sealed record LoginRequestDto(
    [Required, EmailAddress] string Email,
    [Required] string Password
);
