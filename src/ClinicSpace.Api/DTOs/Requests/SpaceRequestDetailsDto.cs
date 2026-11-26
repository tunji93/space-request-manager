namespace ClinicSpace.Api.DTOs.Requests;

public sealed class SpaceRequestDetailsDto
{
    public int Id { get; init; }

    // Requester information
    public required string RequesterName { get; init; }

    public required string RequesterEmail { get; init; }

    // Budget information
    public required string CostCode { get; init; }

    public required string BudgetHolderName { get; init; }

    public required string BudgetHolderEmail { get; init; }

    // Location information
    public int RegionId { get; init; }

    public required string RegionName { get; init; }

    public int SiteId { get; init; }

    public required string SiteName { get; init; }

    public int BuildingId { get; init; }

    public required string BuildingName { get; init; }

    // Booking period
    public DateTimeOffset StartDateTime { get; init; }

    public DateTimeOffset EndDateTime { get; init; }

    // Clinical requirements
    public bool RequiresSink { get; init; }

    public bool RequiresClinicalCouch { get; init; }

    public string? AdditionalRequirements { get; init; }

    // Request status
    public required string Status { get; init; }

    // Audit information
    public DateTimeOffset TermsAcceptedAt { get; init; }

    public DateTimeOffset CreatedAt { get; init; }

    public DateTimeOffset UpdatedAt { get; init; }

    public DateTimeOffset? ProcessedAt { get; init; }

    public string? ProcessedByName { get; init; }
}