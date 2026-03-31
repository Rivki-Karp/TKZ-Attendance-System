using System.Net;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;

namespace TKZ.API.Middleware;

/// <summary>
/// Catches every unhandled exception, logs it, and returns a RFC 7807
/// ProblemDetails JSON response so callers always get a consistent error shape.
/// </summary>
public sealed class GlobalExceptionMiddleware(
    RequestDelegate next,
    ILogger<GlobalExceptionMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex)
        {
            logger.LogError(ex,
                "Unhandled exception [{ExceptionType}] on {Method} {Path}",
                ex.GetType().Name,
                context.Request.Method,
                context.Request.Path);

            await WriteErrorResponseAsync(context, ex);
        }
    }

    private static async Task WriteErrorResponseAsync(HttpContext context, Exception exception)
    {
        if (context.Response.HasStarted) return;

        context.Response.ContentType = "application/problem+json";

        var (statusCode, title) = exception switch
        {
            InvalidOperationException  => (HttpStatusCode.BadRequest,            "Bad Request"),
            UnauthorizedAccessException => (HttpStatusCode.Unauthorized,          "Unauthorized"),
            KeyNotFoundException        => (HttpStatusCode.NotFound,              "Not Found"),
            _                          => (HttpStatusCode.InternalServerError,   "Internal Server Error"),
        };

        context.Response.StatusCode = (int)statusCode;

        var problem = new ProblemDetails
        {
            Status   = (int)statusCode,
            Title    = title,
            Detail   = exception.Message,
            Instance = context.Request.Path,
        };

        var json = JsonSerializer.Serialize(problem, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        });

        await context.Response.WriteAsync(json);
    }
}
