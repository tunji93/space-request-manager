using ClinicSpace.Api.Data;
using ClinicSpace.Api.DTOs.Requests;
using ClinicSpace.Api.Exceptions;
using ClinicSpace.Api.Models.Entities;
using ClinicSpace.Api.Models.Enums;
using ClinicSpace.Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using ClinicSpace.Api.Mappings;


namespace ClinicSpace.Api.Services;

public sealed class SpaceRequestService : ISpaceRequestService
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<SpaceRequestService> _logger;

    public SpaceRequestService(
        ApplicationDbContext context,
        ILogger<SpaceRequestService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<SpaceRequestDetailsDto> CreateAsync(
        string requesterId,
        CreateSpaceRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;

        await ValidateRequestAsync(
            request,
            now,
            cancellationToken);

        var spaceRequest = new SpaceRequest
        {
            RequesterId = requesterId,
            BuildingId = request.BuildingId,

            CostCode = request.CostCode.Trim(),
            BudgetHolderName = request.BudgetHolderName.Trim(),
            BudgetHolderEmail = request.BudgetHolderEmail.Trim(),

            StartDateTime = request.StartDateTime!.Value.UtcDateTime,
            EndDateTime = request.EndDateTime!.Value.UtcDateTime,

            RequiresSink = request.RequiresSink!.Value,
            RequiresClinicalCouch = request.RequiresClinicalCouch!.Value,

            AdditionalRequirements =
                string.IsNullOrWhiteSpace(request.AdditionalRequirements)
                    ? null
                    : request.AdditionalRequirements.Trim(),

            TermsAcceptedAt = now,
            Status = RequestStatus.Submitted,
            CreatedAt = now,
            UpdatedAt = now
        };

        _context.SpaceRequests.Add(spaceRequest);

        await _context.SaveChangesAsync(cancellationToken);

        _logger.LogInformation(
            "Space request {RequestId} created by user {RequesterId}.",
            spaceRequest.Id,
            requesterId);

        return await GetByIdAsync(
            spaceRequest.Id,
            requesterId,
            cancellationToken)
            ?? throw new InvalidOperationException(
                "Unable to retrieve the newly created request.");
    }

    public async Task<IReadOnlyList<SpaceRequestSummaryDto>> GetMyRequestsAsync(
        string requesterId,
        CancellationToken cancellationToken = default)
    {
        var requests = await _context.SpaceRequests
            .AsNoTracking()
            .Where(request => request.RequesterId == requesterId)
            .OrderByDescending(request => request.CreatedAt)
            .ThenByDescending(request => request.Id)
            .Select(request => new
            {
                request.Id,
                RegionName = request.Building.Site.Region.Name,
                SiteName = request.Building.Site.Name,
                BuildingName = request.Building.Name,
                request.StartDateTime,
                request.EndDateTime,
                request.Status,
                request.CreatedAt
            })
            .ToListAsync(cancellationToken);

        return requests.Select(request => new SpaceRequestSummaryDto
        {
            Id = request.Id,
            RegionName = request.RegionName,
            SiteName = request.SiteName,
            BuildingName = request.BuildingName,
            StartDateTime = SpaceRequestMapper.ToUtcOffset(request.StartDateTime),
            EndDateTime = SpaceRequestMapper.ToUtcOffset(request.EndDateTime),
            CreatedAt = SpaceRequestMapper.ToUtcOffset(request.CreatedAt),
            Status = request.Status.ToString(),

        }).ToList();
    }

    public async Task<SpaceRequestDetailsDto?> GetByIdAsync(
        int requestId,
        string requesterId,
        CancellationToken cancellationToken = default)
    {
        var request = await _context.SpaceRequests
            .AsNoTracking()
            .Include(request => request.Requester)
            .Include(request => request.Building)
                .ThenInclude(building => building.Site)
                .ThenInclude(site => site.Region)
            .Include(request => request.ProcessedBy)
            .FirstOrDefaultAsync(
                request =>
                    request.Id == requestId &&
                    request.RequesterId == requesterId,
                cancellationToken);

        return request is null
            ? null
            : SpaceRequestMapper.ToDetailsDto(request);
    }

    private async Task ValidateRequestAsync(
        CreateSpaceRequestDto request,
        DateTime now,
        CancellationToken cancellationToken)
    {
        var errors = new Dictionary<string, string[]>();

        if (request.StartDateTime is null)
        {
            errors["startDateTime"] =
                ["Start date and time is required."];
        }
        else if (request.StartDateTime.Value.UtcDateTime <= now)
        {
            errors["startDateTime"] =
                ["Start date and time must be in the future."];
        }

        if (request.EndDateTime is null)
        {
            errors["endDateTime"] =
                ["End date and time is required."];
        }
        else if (
            request.StartDateTime.HasValue &&
            request.EndDateTime.Value <= request.StartDateTime.Value)
        {
            errors["endDateTime"] =
                ["End date and time must be after start date and time."];
        }

        if (request.RequiresSink is null)
        {
            errors["requiresSink"] =
                ["Specify whether a sink is required."];
        }

        if (request.RequiresClinicalCouch is null)
        {
            errors["requiresClinicalCouch"] =
                ["Specify whether a clinical couch is required."];
        }

        if (request.TermsAccepted != true)
        {
            errors["termsAccepted"] =
                ["You must accept the terms and conditions."];
        }

        var validLocation = await _context.Buildings
            .AnyAsync(
                building =>
                    building.Id == request.BuildingId &&
                    building.SiteId == request.SiteId &&
                    building.Site.RegionId == request.RegionId,
                cancellationToken);

        if (!validLocation)
        {
            errors["buildingId"] =
                ["The selected region, site and building are inconsistent or invalid."];
        }

        if (errors.Count > 0)
        {
            throw new BusinessValidationException(errors);
        }
    }

    private static SpaceRequestDetailsDto MapToDetailsDto(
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

    private static DateTimeOffset ToUtcOffset(DateTime value)
    {
        return new DateTimeOffset(
            DateTime.SpecifyKind(value, DateTimeKind.Utc));
    }
}
