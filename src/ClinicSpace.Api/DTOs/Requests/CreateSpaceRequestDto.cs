using System.ComponentModel.DataAnnotations;

namespace ClinicSpace.Api.DTOs.Requests;

public sealed class CreateSpaceRequestDto
{
    [Required(ErrorMessage = "Cost code is required.")]
    [StringLength(50)]
    public string CostCode { get; init; } = string.Empty;

    [Required(ErrorMessage = "Budget holder name is required.")]
    [StringLength(150)]
    public string BudgetHolderName { get; init; } = string.Empty;

    [Required(ErrorMessage = "Budget holder email is required.")]
    [EmailAddress(ErrorMessage = "Enter a valid email address.")]
    [StringLength(256)]
    public string BudgetHolderEmail { get; init; } = string.Empty;

    [Range(1, int.MaxValue, ErrorMessage = "Select a valid region.")]
    public int RegionId { get; init; }

    [Range(1, int.MaxValue, ErrorMessage = "Select a valid site.")]
    public int SiteId { get; init; }

    [Range(1, int.MaxValue, ErrorMessage = "Select a valid building.")]
    public int BuildingId { get; init; }

    [Required(ErrorMessage = "Start date and time is required.")]
    public DateTimeOffset? StartDateTime { get; init; }

    [Required(ErrorMessage = "End date and time is required.")]
    public DateTimeOffset? EndDateTime { get; init; }

    [Required(ErrorMessage = "Specify whether a sink is required.")]
    public bool? RequiresSink { get; init; }

    [Required(ErrorMessage = "Specify whether a clinical couch is required.")]
    public bool? RequiresClinicalCouch { get; init; }

    [StringLength(2000)]
    public string? AdditionalRequirements { get; init; }

    [Required(ErrorMessage = "Confirm acceptance of the terms and conditions.")]
    public bool? TermsAccepted { get; init; }
}