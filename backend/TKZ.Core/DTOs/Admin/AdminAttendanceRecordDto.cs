namespace TKZ.Core.DTOs.Admin;

public sealed record AdminAttendanceRecordDto(
    int       Id,
    int       UserId,
    string    EmployeeFullName,
    string    EmployeeEmail,
    DateTime  ClockIn,
    DateTime? ClockOut,
    TimeSpan? Duration,
    string    Status,
    string?   ReferenceApiId
);
