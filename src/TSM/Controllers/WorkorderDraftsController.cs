using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TSM.Data;
using TSM.Models;

namespace TSM.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class WorkorderDraftsController(ApplicationDbContext dbContext) : ControllerBase
{
    [HttpGet("new")]
    public async Task<ActionResult<IReadOnlyList<WorkorderDraftDto>>> GetNewWorkorders(
        [FromQuery] string? workorderId,
        [FromQuery] string? description,
        [FromQuery] string? material,
        [FromQuery] string? recipe,
        [FromQuery] DateTime? manufacturingDate,
        [FromQuery] DateTime? expireDate,
        CancellationToken cancellationToken)
    {
        var query = dbContext.WorkorderDrafts
            .AsNoTracking()
            .Where(workorderDraft => workorderDraft.Status == 0);

        if (!string.IsNullOrWhiteSpace(workorderId))
        {
            query = query.Where(workorderDraft => workorderDraft.WorkorderId.Contains(workorderId));
        }

        if (!string.IsNullOrWhiteSpace(description))
        {
            query = query.Where(workorderDraft => workorderDraft.Description.Contains(description));
        }

        if (!string.IsNullOrWhiteSpace(material))
        {
            query = query.Where(workorderDraft => workorderDraft.Material.Contains(material));
        }

        if (!string.IsNullOrWhiteSpace(recipe))
        {
            query = query.Where(workorderDraft => workorderDraft.Recipe.Contains(recipe));
        }

        if (manufacturingDate.HasValue)
        {
            query = query.Where(workorderDraft => workorderDraft.ManufacturingDate.Date == manufacturingDate.Value.Date);
        }

        if (expireDate.HasValue)
        {
            query = query.Where(workorderDraft => workorderDraft.ExpireDate.Date == expireDate.Value.Date);
        }

        var workorderDrafts = await query
            .OrderBy(workorderDraft => workorderDraft.ManufacturingDate)
            .ThenBy(workorderDraft => workorderDraft.WorkorderId)
            .Select(workorderDraft => new WorkorderDraftDto
            {
                WorkorderId = workorderDraft.WorkorderId,
                Description = workorderDraft.Description,
                Material = workorderDraft.Material,
                Recipe = workorderDraft.Recipe,
                ManufacturingDate = workorderDraft.ManufacturingDate,
                ExpireDate = workorderDraft.ExpireDate,
                Status = workorderDraft.Status
            })
            .ToListAsync(cancellationToken);

        return Ok(workorderDrafts);
    }

    [HttpGet("{workorderId}")]
    public async Task<ActionResult<WorkorderDraftDto>> GetWorkorderDraft(
        string workorderId,
        CancellationToken cancellationToken)
    {
        var workorderDraft = await dbContext.WorkorderDrafts
            .AsNoTracking()
            .SingleOrDefaultAsync(workorderDraft => workorderDraft.WorkorderId == workorderId, cancellationToken);

        if (workorderDraft is null)
        {
            return NotFound(new { message = "Workorder draft not found." });
        }

        return Ok(ToDto(workorderDraft));
    }

    [HttpPost]
    public async Task<ActionResult<WorkorderDraftDto>> CreateWorkorderDraft(
        SaveWorkorderDraftRequest request,
        CancellationToken cancellationToken)
    {
        var validationError = ValidateRequest(request);
        if (validationError is not null)
        {
            return BadRequest(new { message = validationError });
        }

        var workorderId = request.WorkorderId.Trim();
        if (await dbContext.WorkorderDrafts.AnyAsync(
            workorderDraft => workorderDraft.WorkorderId == workorderId,
            cancellationToken))
        {
            return Conflict(new { message = "Workorder draft already exists." });
        }

        var workorderDraft = new WorkorderDraft
        {
            WorkorderId = workorderId,
            Description = request.Description.Trim(),
            Material = request.Material.Trim(),
            Recipe = request.Recipe.Trim(),
            ManufacturingDate = request.ManufacturingDate,
            ExpireDate = request.ExpireDate,
            Status = request.Status
        };

        dbContext.WorkorderDrafts.Add(workorderDraft);
        await dbContext.SaveChangesAsync(cancellationToken);

        return CreatedAtAction(nameof(GetWorkorderDraft), new { workorderId = workorderDraft.WorkorderId }, ToDto(workorderDraft));
    }

    [HttpPut("{workorderId}")]
    public async Task<ActionResult<WorkorderDraftDto>> UpdateWorkorderDraft(
        string workorderId,
        SaveWorkorderDraftRequest request,
        CancellationToken cancellationToken)
    {
        var validationError = ValidateRequest(request);
        if (validationError is not null)
        {
            return BadRequest(new { message = validationError });
        }

        if (!string.Equals(workorderId, request.WorkorderId.Trim(), StringComparison.Ordinal))
        {
            return BadRequest(new { message = "Workorder ID cannot be changed." });
        }

        var workorderDraft = await dbContext.WorkorderDrafts.FindAsync(new object[] { workorderId }, cancellationToken);
        if (workorderDraft is null)
        {
            return NotFound(new { message = "Workorder draft not found." });
        }

        workorderDraft.Description = request.Description.Trim();
        workorderDraft.Material = request.Material.Trim();
        workorderDraft.Recipe = request.Recipe.Trim();
        workorderDraft.ManufacturingDate = request.ManufacturingDate;
        workorderDraft.ExpireDate = request.ExpireDate;
        workorderDraft.Status = request.Status;

        await dbContext.SaveChangesAsync(cancellationToken);

        return Ok(ToDto(workorderDraft));
    }

    [HttpDelete("{workorderId}")]
    public async Task<IActionResult> DeleteWorkorderDraft(string workorderId, CancellationToken cancellationToken)
    {
        var workorderDraft = await dbContext.WorkorderDrafts.FindAsync(new object[] { workorderId }, cancellationToken);
        if (workorderDraft is null)
        {
            return NotFound(new { message = "Workorder draft not found." });
        }

        dbContext.WorkorderDrafts.Remove(workorderDraft);
        await dbContext.SaveChangesAsync(cancellationToken);

        return NoContent();
    }

    private static string? ValidateRequest(SaveWorkorderDraftRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.WorkorderId))
        {
            return "Workorder ID is required.";
        }

        if (string.IsNullOrWhiteSpace(request.Description))
        {
            return "Description is required.";
        }

        if (string.IsNullOrWhiteSpace(request.Material))
        {
            return "Material is required.";
        }

        if (string.IsNullOrWhiteSpace(request.Recipe))
        {
            return "Recipe is required.";
        }

        return null;
    }

    private static WorkorderDraftDto ToDto(WorkorderDraft workorderDraft)
    {
        return new WorkorderDraftDto
        {
            WorkorderId = workorderDraft.WorkorderId,
            Description = workorderDraft.Description,
            Material = workorderDraft.Material,
            Recipe = workorderDraft.Recipe,
            ManufacturingDate = workorderDraft.ManufacturingDate,
            ExpireDate = workorderDraft.ExpireDate,
            Status = workorderDraft.Status
        };
    }
}
