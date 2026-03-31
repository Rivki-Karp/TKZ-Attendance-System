using TKZ.Core.Constants;

namespace TKZ.Core.DTOs.Admin;

public sealed record UserDto(
    int      Id,
    string   Username,
    string   Email,
    string   FullName,
    UserRole Role,
    DateTime CreatedAt
);
