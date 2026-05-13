namespace TSM.Models;

public sealed class MasterUserOptions
{
    public const string SectionName = "MasterUser";

    public string Username { get; init; } = "master";

    public string Password { get; init; } = "ChangeMe123!";
}
