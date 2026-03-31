namespace TKZ.Core.DTOs.Time;

/// <summary>
/// Result returned by the external time service.
/// UtcTime  – authoritative UTC timestamp from World Time API (Europe/Zurich).
/// ReferenceApiId – the unixtime value from the API response (used as audit trail).
/// </summary>
public sealed record ZurichTimeResult(DateTime UtcTime, string ReferenceApiId);
