namespace ClinicSpace.Api.DTOs.Admin;

public sealed class AdminRequestSummaryDto
{
    public int Id { get; init; }

    public required string RequesterName { get; init; }

    public required string RequesterEmail { get; init; }

    public required string CostCode { get; init; }

    public required string RegionName { get; init; }

    public required string SiteName { get; init; }

    public required string BuildingName { get; init; }

    public DateTimeOffset StartDateTime { get; init; }

    public DateTimeOffset EndDateTime { get; init; }

    public required string Status { get; init; }

    public DateTimeOffset CreatedAt { get; init; }

    public DateTimeOffset? ProcessedAt { get; init; }

    public string? ProcessedByName { get; init; }
}