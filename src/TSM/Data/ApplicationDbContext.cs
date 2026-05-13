using Microsoft.EntityFrameworkCore;
using TSM.Models;

namespace TSM.Data;

public sealed class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();

    public DbSet<WorkorderDraft> WorkorderDrafts => Set<WorkorderDraft>();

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

        modelBuilder.Entity<WorkorderDraft>(entity =>
        {
            entity.ToTable("WorkorderDraft");
            entity.HasKey(workorderDraft => workorderDraft.WorkorderId);
            entity.Property(workorderDraft => workorderDraft.WorkorderId).HasMaxLength(100).IsRequired();
            entity.Property(workorderDraft => workorderDraft.Description).HasMaxLength(512).IsRequired();
            entity.Property(workorderDraft => workorderDraft.Material).HasMaxLength(100).IsRequired();
            entity.Property(workorderDraft => workorderDraft.Recipe).HasMaxLength(100).IsRequired();
            entity.Property(workorderDraft => workorderDraft.ManufacturingDate).IsRequired();
            entity.Property(workorderDraft => workorderDraft.ExpireDate).IsRequired();
            entity.Property(workorderDraft => workorderDraft.Status).HasColumnName("status").IsRequired();
            entity.HasIndex(workorderDraft => workorderDraft.Status);
        });
    }
}
