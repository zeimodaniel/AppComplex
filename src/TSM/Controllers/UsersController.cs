using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TSM.Data;
using TSM.Models;
using TSM.Security;

namespace TSM.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class UsersController(ApplicationDbContext dbContext) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<UserDto>>> GetUsers(CancellationToken cancellationToken)
    {
        var users = await dbContext.Users
            .OrderBy(user => user.Username)
            .Select(user => new UserDto
            {
                Id = user.Id,
                Username = user.Username
            })
            .ToListAsync(cancellationToken);

        return Ok(users);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<UserDto>> GetUser(int id, CancellationToken cancellationToken)
    {
        var user = await dbContext.Users.FindAsync(new object[] { id }, cancellationToken);
        if (user is null)
        {
            return NotFound(new { message = "User not found." });
        }

        return Ok(ToDto(user));
    }

    [HttpPost]
    public async Task<ActionResult<UserDto>> CreateUser(CreateUserRequest request, CancellationToken cancellationToken)
    {
        var username = request.Username.Trim();
        if (string.IsNullOrWhiteSpace(username))
        {
            return BadRequest(new { message = "Username is required." });
        }

        if (string.IsNullOrWhiteSpace(request.Password))
        {
            return BadRequest(new { message = "Password is required." });
        }

        if (await UsernameExistsAsync(username, null, cancellationToken))
        {
            return Conflict(new { message = "Username already exists." });
        }

        var user = new User
        {
            Username = username,
            Password = PasswordHasher.Hash(request.Password)
        };

        dbContext.Users.Add(user);
        await dbContext.SaveChangesAsync(cancellationToken);

        var response = ToDto(user);
        return CreatedAtAction(nameof(GetUser), new { id = user.Id }, response);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<UserDto>> UpdateUser(int id, UpdateUserRequest request, CancellationToken cancellationToken)
    {
        var user = await dbContext.Users.FindAsync(new object[] { id }, cancellationToken);
        if (user is null)
        {
            return NotFound(new { message = "User not found." });
        }

        var username = request.Username.Trim();
        if (string.IsNullOrWhiteSpace(username))
        {
            return BadRequest(new { message = "Username is required." });
        }

        if (await UsernameExistsAsync(username, id, cancellationToken))
        {
            return Conflict(new { message = "Username already exists." });
        }

        user.Username = username;
        if (!string.IsNullOrWhiteSpace(request.Password))
        {
            user.Password = PasswordHasher.Hash(request.Password);
        }

        await dbContext.SaveChangesAsync(cancellationToken);

        return Ok(ToDto(user));
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteUser(int id, CancellationToken cancellationToken)
    {
        var user = await dbContext.Users.FindAsync(new object[] { id }, cancellationToken);
        if (user is null)
        {
            return NotFound(new { message = "User not found." });
        }

        dbContext.Users.Remove(user);
        await dbContext.SaveChangesAsync(cancellationToken);

        return NoContent();
    }

    private Task<bool> UsernameExistsAsync(string username, int? excludedUserId, CancellationToken cancellationToken)
    {
        return dbContext.Users.AnyAsync(
            user => user.Username == username && (!excludedUserId.HasValue || user.Id != excludedUserId.Value),
            cancellationToken);
    }

    private static UserDto ToDto(User user)
    {
        return new UserDto
        {
            Id = user.Id,
            Username = user.Username
        };
    }
}
