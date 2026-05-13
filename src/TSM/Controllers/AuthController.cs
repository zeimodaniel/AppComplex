using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TSM.Data;
using TSM.Models;
using TSM.Security;

namespace TSM.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class AuthController(ApplicationDbContext dbContext) : ControllerBase
{
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login(LoginRequest request, CancellationToken cancellationToken)
    {
        var user = await dbContext.Users.SingleOrDefaultAsync(
            user => user.Username == request.Username,
            cancellationToken);

        if (user is null || !PasswordHasher.Verify(request.Password, user.Password))
        {
            return Unauthorized(new { message = "Invalid username or password." });
        }

        return Ok(new LoginResponse
        {
            Username = user.Username,
            Message = "Login successful."
        });
    }
}
