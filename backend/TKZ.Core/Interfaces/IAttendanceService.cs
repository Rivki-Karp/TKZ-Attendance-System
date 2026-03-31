using TKZ.Core.DTOs.Admin;
using TKZ.Core.DTOs.Attendance;

namespace TKZ.Core.Interfaces;

public interface IAttendanceService
{
    Task<ClockActionResultDto> ClockInAsync(int userId);
    Task<ClockActionResultDto> ClockOutAsync(int userId);
    Task<IEnumerable<AttendanceRecordDto>> GetHistoryAsync(int userId, int page, int pageSize);
    Task<AttendanceRecordDto?> GetActiveSessionAsync(int userId);
    Task<IEnumerable<AdminAttendanceRecordDto>> GetAllAsync(int? userId, DateTime? from, DateTime? to, int page, int pageSize);
}
