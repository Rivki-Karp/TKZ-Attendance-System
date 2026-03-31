using TKZ.Core.Constants;

namespace TKZ.Core.Entities;

public sealed class AttendanceRecord
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public User User { get; set; } = null!;
    public DateTime ClockIn { get; set; }
    public DateTime? ClockOut { get; set; }
    public string Status { get; set; } = AttendanceStatus.Open;
    public string? ReferenceApiId { get; set; }
}
