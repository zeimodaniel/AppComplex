namespace TSM.Models;

public sealed class LoginResponse
{
    public required string Username { get; init; }

    public required string Message { get; init; }
}
