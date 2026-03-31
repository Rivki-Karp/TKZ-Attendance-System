using Microsoft.EntityFrameworkCore;
using TKZ.Core.Entities;
using TKZ.Core.Interfaces;
using TKZ.Data.Context;

namespace TKZ.Data.Repositories;

public sealed class AttendanceRepository(TkzDbContext context) : IAttendanceRepository
{
    public async Task<AttendanceRecord?> GetOpenSessionAsync(int userId) =>
        await context.AttendanceRecords
            .FirstOrDefaultAsync(a => a.UserId == userId && a.ClockOut == null);

    public async Task<IEnumerable<AttendanceRecord>> GetHistoryAsync(int userId, int page, int pageSize) =>
        await context.AttendanceRecords
            .Where(a => a.UserId == userId)
            .OrderByDescending(a => a.ClockIn)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

    public async Task<IEnumerable<AttendanceRecord>> GetAllAsync(
        int? userId, DateTime? from, DateTime? to, int page, int pageSize)
    {
        var query = context.AttendanceRecords
            .Include(a => a.User)
            .AsQueryable();

        if (userId.HasValue)
            query = query.Where(a => a.UserId == userId.Value);

        if (from.HasValue)
            query = query.Where(a => a.ClockIn >= from.Value);

        if (to.HasValue)
            query = query.Where(a => a.ClockIn <= to.Value);

        return await query
            .OrderByDescending(a => a.ClockIn)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();
    }

    public async Task AddAsync(AttendanceRecord record) =>
        await context.AttendanceRecords.AddAsync(record);

    public async Task SaveChangesAsync() =>
        await context.SaveChangesAsync();
}
