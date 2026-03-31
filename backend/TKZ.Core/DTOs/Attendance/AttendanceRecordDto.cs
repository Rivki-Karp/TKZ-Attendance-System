namespace TKZ.Core.DTOs.Attendance;

public sealed record AttendanceRecordDto(
    int Id,
    int UserId,
    DateTime ClockIn,
    DateTime? ClockOut,
    TimeSpan? Duration
);
