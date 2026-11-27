namespace ClinicSpace.Api.DTOs.Admin;

public sealed class RequestDecisionResponseDto
{
    public int Id { get; init; }

    public required string Status { get; init; }

    public required string ProcessedByName { get; init; }

    public DateTimeOffset ProcessedAt { get; init; }

    public DateTimeOffset UpdatedAt { get; init; }

    public bool NotificationGenerated { get; init; }
}