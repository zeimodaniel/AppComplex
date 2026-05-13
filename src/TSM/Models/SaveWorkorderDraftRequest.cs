namespace TSM.Models;

public sealed class SaveWorkorderDraftRequest
{
    public required string WorkorderId { get; init; }

    public required string Description { get; init; }

    public required string Material { get; init; }

    public required string Recipe { get; init; }

    public DateTime ManufacturingDate { get; init; }

    public DateTime ExpireDate { get; init; }

    public int Status { get; init; }
}
