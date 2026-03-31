namespace TKZ.Core.DTOs.Attendance;

public sealed record ClockActionResultDto(
    bool Success,
    string Message,
    AttendanceRecordDto? Record
);
