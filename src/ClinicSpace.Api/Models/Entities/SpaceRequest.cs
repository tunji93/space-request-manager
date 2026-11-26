using ClinicSpace.Api.Models.Enums;

namespace ClinicSpace.Api.Models.Entities;

public class SpaceRequest
{
    public int Id { get; set; }

    // Requester
    public string RequesterId { get; set; } = string.Empty;
    public ApplicationUser Requester { get; set; } = null!;

    // Location
    public int BuildingId { get; set; }
    public Building Building { get; set; } = null!;

    // Budget information
    public string CostCode { get; set; } = string.Empty;
    public string BudgetHolderName { get; set; } = string.Empty;
    public string BudgetHolderEmail { get; set; } = string.Empty;

    // Booking period
    public DateTime StartDateTime { get; set; }
    public DateTime EndDateTime { get; set; }

    // Clinical requirements
    public bool RequiresSink { get; set; }
    public bool RequiresClinicalCouch { get; set; }
    public string? AdditionalRequirements { get; set; }

    // Terms and conditions
    public DateTime TermsAcceptedAt { get; set; }

    // Request status
    public RequestStatus Status { get; set; }
        = RequestStatus.Submitted;

    // Audit information
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    // Administrative processing
    public string? ProcessedById { get; set; }
    public ApplicationUser? ProcessedBy { get; set; }
    public DateTime? ProcessedAt { get; set; }

    // Optimistic concurrency
    public Guid Version { get; set; } = Guid.NewGuid();
}