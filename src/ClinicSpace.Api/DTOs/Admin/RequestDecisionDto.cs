using System.ComponentModel.DataAnnotations;

namespace ClinicSpace.Api.DTOs.Admin;

public sealed class RequestDecisionDto
{
    [Required(ErrorMessage = "A decision is required.")]
    [RegularExpression(
        "^(Accepted|Rejected)$",
        ErrorMessage = "Decision must be Accepted or Rejected.")]
    public string Decision { get; init; } = string.Empty;
}