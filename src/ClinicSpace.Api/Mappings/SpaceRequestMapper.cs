using ClinicSpace.Api.DTOs.Requests;
using ClinicSpace.Api.Models.Entities;

namespace ClinicSpace.Api.Mappings;

public static class SpaceRequestMapper
{
    public static SpaceRequestDetailsDto ToDetailsDto(
        SpaceRequest request)
    {
        return new SpaceRequestDetailsDto
        {
            Id = request.Id,

            RequesterName = request.Requester.FullName,
            RequesterEmail = request.Requester.Email ?? string.Empty,

            CostCode = request.CostCode,
            BudgetHolderName = request.BudgetHolderName,
            BudgetHolderEmail = request.BudgetHolderEmail,

            RegionId = request.Building.Site.RegionId,
            RegionName = request.Building.Site.Region.Name,

            SiteId = request.Building.SiteId,
            SiteName = request.Building.Site.Name,

            BuildingId = request.BuildingId,
            BuildingName = request.Building.Name,

            StartDateTime = ToUtcOffset(request.StartDateTime),
            EndDateTime = ToUtcOffset(request.EndDateTime),

            RequiresSink = request.RequiresSink,
            RequiresClinicalCouch = request.RequiresClinicalCouch,
            AdditionalRequirements = request.AdditionalRequirements,

            Status = request.Status.ToString(),

            TermsAcceptedAt = ToUtcOffset(request.TermsAcceptedAt),
            CreatedAt = ToUtcOffset(request.CreatedAt),
            UpdatedAt = ToUtcOffset(request.UpdatedAt),

            ProcessedAt = request.ProcessedAt.HasValue
                ? ToUtcOffset(request.ProcessedAt.Value)
                : null,

            ProcessedByName = request.ProcessedBy?.FullName
        };
    }

    public static DateTimeOffset ToUtcOffset(DateTime value)
    {
        return new DateTimeOffset(
            DateTime.SpecifyKind(value, DateTimeKind.Utc));
    }
}