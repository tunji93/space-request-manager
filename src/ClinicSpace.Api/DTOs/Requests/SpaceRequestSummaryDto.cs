namespace ClinicSpace.Api.DTOs.Requests;

public sealed class SpaceRequestSummaryDto
{
    public int Id { get; init; }

    public required string RegionName { get; init; }

    public required string SiteName { get; init; }

    public required string BuildingName { get; init; }

    public DateTimeOffset StartDateTime { get; init; }

    public DateTimeOffset EndDateTime { get; init; }

    public required string Status { get; init; }

    public DateTimeOffset CreatedAt { get; init; }
}