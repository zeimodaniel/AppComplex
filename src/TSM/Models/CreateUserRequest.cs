using System.ComponentModel.DataAnnotations;

namespace TSM.Models;

public sealed class CreateUserRequest
{
    [Required]
    [StringLength(100, MinimumLength = 1)]
    public required string Username { get; init; }

    [Required]
    [StringLength(128, MinimumLength = 6)]
    public required string Password { get; init; }
}
