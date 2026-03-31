using TKZ.Core.DTOs.Time;

namespace TKZ.Core.Interfaces;

public interface ITimeService
{
    /// <summary>
    /// Fetches the current time from the World Time API (Europe/Zurich)
    /// and returns it as UTC. The client NEVER provides the timestamp.
    /// </summary>
    Task<ZurichTimeResult> GetZurichTimeAsync();
}
