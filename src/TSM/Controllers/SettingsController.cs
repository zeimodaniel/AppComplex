using System.Reflection;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TSM.Data;
using TSM.Models;

namespace TSM.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class SettingsController(ApplicationDbContext dbContext) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<SettingsResponse>> GetSettings(CancellationToken cancellationToken)
    {
        var appliedMigrations = await dbContext.Database.GetAppliedMigrationsAsync(cancellationToken);
        var databaseVersion = appliedMigrations
            .OrderBy(migration => migration)
            .LastOrDefault() ?? "none";

        return Ok(new SettingsResponse
        {
            AppVersion = GetAppVersion(),
            DatabaseVersion = databaseVersion
        });
    }

    private static string GetAppVersion()
    {
        var assembly = Assembly.GetExecutingAssembly();
        return assembly.GetCustomAttribute<AssemblyInformationalVersionAttribute>()?.InformationalVersion
            ?? assembly.GetName().Version?.ToString()
            ?? "unknown";
    }
}
