namespace TSM.Models;

public sealed class SettingsResponse
{
    public required string AppVersion { get; init; }

    public required string DatabaseVersion { get; init; }
}
