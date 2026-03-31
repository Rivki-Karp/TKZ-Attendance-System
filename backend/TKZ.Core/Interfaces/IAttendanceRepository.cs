using TKZ.Core.Entities;

namespace TKZ.Core.Interfaces;

public interface IAttendanceRepository
{
    Task<AttendanceRecord?> GetOpenSessionAsync(int userId);
    Task<IEnumerable<AttendanceRecord>> GetHistoryAsync(int userId, int page, int pageSize);
    Task<IEnumerable<AttendanceRecord>> GetAllAsync(int? userId, DateTime? from, DateTime? to, int page, int pageSize);
    Task AddAsync(AttendanceRecord record);
    Task SaveChangesAsync();
}
