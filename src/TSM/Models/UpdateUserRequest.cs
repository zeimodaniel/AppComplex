using System.ComponentModel.DataAnnotations;

namespace TSM.Models;

public sealed class UpdateUserRequest
{
    [Required]
    [StringLength(100, MinimumLength = 1)]
    public required string Username { get; init; }

    [StringLength(128, MinimumLength = 6)]
    public string? Password { get; init; }
}
