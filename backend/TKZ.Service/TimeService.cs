using System.Globalization;
using System.Text.Json;
using Microsoft.Extensions.Logging;
using TKZ.Core.Constants;
using TKZ.Core.DTOs.Time;
using TKZ.Core.Interfaces;

namespace TKZ.Service;

/// <summary>
/// Fetches authoritative time from timeapi.io (Europe/Zurich).
/// The server is the SOLE source of truth for timestamps — the client
/// never sends a timestamp to prevent local clock manipulation.
/// </summary>
public sealed class TimeService(HttpClient httpClient, ILogger<TimeService> logger) : ITimeService
{
    public async Task<ZurichTimeResult> GetZurichTimeAsync()
    {
        try
        {
            using var response = await httpClient.GetAsync(AppConstants.WorldTimeApiUrl);
            response.EnsureSuccessStatusCode();

            await using var stream = await response.Content.ReadAsStreamAsync();
            using var doc = await JsonDocument.ParseAsync(stream);

            // timeapi.io returns { "dateTime": "2026-03-31T03:05:44.519...", "dstActive": true, ... }
            // dateTime is local Zurich time. Offset: CEST = +02:00 (DST active), CET = +01:00.
            var datetimeStr = doc.RootElement.GetProperty("dateTime").GetString()
                ?? throw new InvalidOperationException("Time API returned an empty dateTime field.");

            var dstActive = doc.RootElement.GetProperty("dstActive").GetBoolean();
            var offset    = dstActive ? TimeSpan.FromHours(2) : TimeSpan.FromHours(1);

            var localTime = DateTime.Parse(datetimeStr, CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind);
            var utcTime   = new DateTimeOffset(localTime, offset).UtcDateTime;

            var referenceApiId = new DateTimeOffset(utcTime).ToUnixTimeSeconds().ToString();
            return new ZurichTimeResult(utcTime, referenceApiId);
        }
        catch (Exception ex) when (ex is not InvalidOperationException)
        {
            logger.LogWarning(ex, "Failed to fetch time from timeapi.io. Falling back to server UTC clock.");
            var utcTime = DateTime.UtcNow;
            var referenceApiId = new DateTimeOffset(utcTime).ToUnixTimeSeconds().ToString();
            return new ZurichTimeResult(utcTime, referenceApiId);
        }
    }
}
