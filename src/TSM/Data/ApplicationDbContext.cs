using Microsoft.EntityFrameworkCore;
using TSM.Models;

namespace TSM.Data;

public sealed class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(entity =>
        {
            entity.ToTable("User");
            entity.HasKey(user => user.Id);
            entity.Property(user => user.Id).ValueGeneratedOnAdd();
            entity.Property(user => user.Username).HasMaxLength(100).IsRequired();
            entity.Property(user => user.Password).HasMaxLength(512).IsRequired();
            entity.HasIndex(user => user.Username).IsUnique();
        });
    }
}
