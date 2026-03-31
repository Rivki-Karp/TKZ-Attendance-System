using TKZ.Core.Constants;
using TKZ.Core.DTOs.Admin;
using TKZ.Core.DTOs.Attendance;
using TKZ.Core.Entities;
using TKZ.Core.Interfaces;

namespace TKZ.Service;

public sealed class AttendanceService(
    IAttendanceRepository attendanceRepository,
    ITimeService timeService) : IAttendanceService
{
    public async Task<ClockActionResultDto> ClockInAsync(int userId)
    {
        var existing = await attendanceRepository.GetOpenSessionAsync(userId);
        if (existing is not null)
            return new ClockActionResultDto(false, "You already have an active clock-in session.", null);

        var timeResult = await timeService.GetZurichTimeAsync();
        var record = new AttendanceRecord
        {
            UserId         = userId,
            ClockIn        = timeResult.UtcTime,
            Status         = AttendanceStatus.Open,
            ReferenceApiId = timeResult.ReferenceApiId,
        };

        await attendanceRepository.AddAsync(record);
        await attendanceRepository.SaveChangesAsync();

        return new ClockActionResultDto(true, "Clocked in successfully.", ToDto(record));
    }

    public async Task<ClockActionResultDto> ClockOutAsync(int userId)
    {
        var record = await attendanceRepository.GetOpenSessionAsync(userId);
        if (record is null)
            return new ClockActionResultDto(false, "No active session found. Please clock in first.", null);

        var timeResult = await timeService.GetZurichTimeAsync();
        record.ClockOut        = timeResult.UtcTime;
        record.Status          = AttendanceStatus.Completed;
        record.ReferenceApiId  = timeResult.ReferenceApiId;
        await attendanceRepository.SaveChangesAsync();

        return new ClockActionResultDto(true, "Clocked out successfully.", ToDto(record));
    }

    public async Task<IEnumerable<AttendanceRecordDto>> GetHistoryAsync(int userId, int page, int pageSize)
    {
        var records = await attendanceRepository.GetHistoryAsync(userId, page, pageSize);
        return records.Select(ToDto);
    }

    public async Task<AttendanceRecordDto?> GetActiveSessionAsync(int userId)
    {
        var record = await attendanceRepository.GetOpenSessionAsync(userId);
        return record is null ? null : ToDto(record);
    }

    public async Task<IEnumerable<AdminAttendanceRecordDto>> GetAllAsync(
        int? userId, DateTime? from, DateTime? to, int page, int pageSize)
    {
        var records = await attendanceRepository.GetAllAsync(userId, from, to, page, pageSize);
        return records.Select(ToAdminDto);
    }

    private static AttendanceRecordDto ToDto(AttendanceRecord r) =>
        new(r.Id, r.UserId, r.ClockIn, r.ClockOut,
            r.ClockOut.HasValue ? r.ClockOut.Value - r.ClockIn : null);

    private static AdminAttendanceRecordDto ToAdminDto(AttendanceRecord r) =>
        new(r.Id,
            r.UserId,
            r.User?.FullName ?? string.Empty,
            r.User?.Email    ?? string.Empty,
            r.ClockIn,
            r.ClockOut,
            r.ClockOut.HasValue ? r.ClockOut.Value - r.ClockIn : null,
            r.Status,
            r.ReferenceApiId);
}
