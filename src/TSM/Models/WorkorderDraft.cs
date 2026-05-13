namespace TSM.Models;

public sealed class WorkorderDraft
{
    public required string WorkorderId { get; set; }

    public required string Description { get; set; }

    public required string Material { get; set; }

    public required string Recipe { get; set; }

    public DateTime ManufacturingDate { get; set; }

    public DateTime ExpireDate { get; set; }

    public int Status { get; set; }
}
