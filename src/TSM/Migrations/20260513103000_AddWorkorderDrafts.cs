using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TSM.Migrations;

/// <inheritdoc />
public partial class AddWorkorderDrafts : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "WorkorderDraft",
            columns: table => new
            {
                WorkorderId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                Description = table.Column<string>(type: "nvarchar(512)", maxLength: 512, nullable: false),
                Material = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                Recipe = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                ManufacturingDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                ExpireDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                status = table.Column<int>(type: "int", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_WorkorderDraft", x => x.WorkorderId);
            });

        migrationBuilder.CreateIndex(
            name: "IX_WorkorderDraft_status",
            table: "WorkorderDraft",
            column: "status");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "WorkorderDraft");
    }
}
