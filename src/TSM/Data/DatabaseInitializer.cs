using Microsoft.EntityFrameworkCore;
using TSM.Models;
using TSM.Security;

namespace TSM.Data;

public sealed class DatabaseInitializer(ApplicationDbContext dbContext, IConfiguration configuration)
{
    public async Task InitializeAsync(CancellationToken cancellationToken = default)
    {
        await dbContext.Database.MigrateAsync(cancellationToken);

        var masterUser = configuration.GetSection(MasterUserOptions.SectionName).Get<MasterUserOptions>()
            ?? new MasterUserOptions();

        var existingUser = await dbContext.Users.SingleOrDefaultAsync(
            user => user.Username == masterUser.Username,
            cancellationToken);

        if (existingUser is null)
        {
            dbContext.Users.Add(new User
            {
                Username = masterUser.Username,
                Password = PasswordHasher.Hash(masterUser.Password)
            });

            await dbContext.SaveChangesAsync(cancellationToken);
        }
    }
}
