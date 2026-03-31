namespace TKZ.Core.DTOs.Auth;

public sealed record LoginResponseDto(int UserId, string Username, string FullName, string Token);
