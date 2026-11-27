using ClinicSpace.Api.Data;
using ClinicSpace.Api.DTOs.Admin;
using ClinicSpace.Api.DTOs.Requests;
using ClinicSpace.Api.Exceptions;
using ClinicSpace.Api.Mappings;
using ClinicSpace.Api.Models.Entities;
using ClinicSpace.Api.Models.Enums;
using ClinicSpace.Api.Models.Notifications;
using ClinicSpace.Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace ClinicSpace.Api.Services;

public sealed class AdminRequestService : IAdminRequestService
{
    private readonly ApplicationDbContext _context;
    private readonly IEmailService _emailService;
    private readonly ILogger<AdminRequestService> _logger;

    public AdminRequestService(
        ApplicationDbContext context,
        IEmailService emailService,
        ILogger<AdminRequestService> logger)
    {
        _context = context;
        _emailService = emailService;
        _logger = logger;
    }

    public async Task<IReadOnlyList<AdminRequestSummaryDto>>
        GetAllRequestsAsync(
            CancellationToken cancellationToken = default)
    {
        var requests = await _context.SpaceRequests
            .AsNoTracking()
            .OrderByDescending(request => request.CreatedAt)
            .ThenByDescending(request => request.Id)
            .Select(request => new
            {
                request.Id,
                RequesterName = request.Requester.FullName,
                RequesterEmail = request.Requester.Email,
                request.CostCode,
                RegionName = request.Building.Site.Region.Name,
                SiteName = request.Building.Site.Name,
                BuildingName = request.Building.Name,
                request.StartDateTime,
                request.EndDateTime,
                request.Status,
                request.CreatedAt,
                request.ProcessedAt,
                ProcessedByName = request.ProcessedBy != null
                    ? request.ProcessedBy.FullName
                    : null
            })
            .ToListAsync(cancellationToken);

        return requests.Select(request =>
            new AdminRequestSummaryDto
            {
                Id = request.Id,
                RequesterName = request.RequesterName,
                RequesterEmail =
                    request.RequesterEmail ?? string.Empty,
                CostCode = request.CostCode,
                RegionName = request.RegionName,
                SiteName = request.SiteName,
                BuildingName = request.BuildingName,

                StartDateTime = SpaceRequestMapper.ToUtcOffset(
                    request.StartDateTime),

                EndDateTime = SpaceRequestMapper.ToUtcOffset(
                    request.EndDateTime),

                Status = request.Status.ToString(),

                CreatedAt = SpaceRequestMapper.ToUtcOffset(
                    request.CreatedAt),

                ProcessedAt = request.ProcessedAt.HasValue
                    ? SpaceRequestMapper.ToUtcOffset(
                        request.ProcessedAt.Value)
                    : null,

                ProcessedByName = request.ProcessedByName
            })
            .ToList();
    }

    public async Task<SpaceRequestDetailsDto?> GetByIdAsync(
        int requestId,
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
                request => request.Id == requestId,
                cancellationToken);

        return request is null
            ? null
            : SpaceRequestMapper.ToDetailsDto(request);
    }

    public async Task<RequestDecisionResponseDto>
        ProcessDecisionAsync(
            int requestId,
            string administratorId,
            RequestDecisionDto decision,
            CancellationToken cancellationToken = default)
    {
        var newStatus = decision.Decision switch
        {
            "Accepted" => RequestStatus.Accepted,
            "Rejected" => RequestStatus.Rejected,

            _ => throw new BusinessValidationException(
                new Dictionary<string, string[]>
                {
                    ["decision"] =
                        ["Decision must be Accepted or Rejected."]
                })
        };

        var request = await _context.SpaceRequests
            .Include(request => request.Requester)
            .Include(request => request.Building)
                .ThenInclude(building => building.Site)
                .ThenInclude(site => site.Region)
            .FirstOrDefaultAsync(
                request => request.Id == requestId,
                cancellationToken);

        if (request is null)
        {
            throw new RequestNotFoundException(requestId);
        }

        if (request.Status != RequestStatus.Submitted)
        {
            throw new RequestConflictException(
                "This request has already been processed.");
        }

        var administrator = await _context.Users
            .AsNoTracking()
            .Where(user => user.Id == administratorId)
            .Select(user => new
            {
                user.Id,
                user.FullName
            })
            .FirstOrDefaultAsync(cancellationToken);

        if (administrator is null)
        {
            throw new InvalidOperationException(
                "The authenticated administrator could not be found.");
        }

        var now = DateTime.UtcNow;

        request.Status = newStatus;
        request.ProcessedById = administrator.Id;
        request.ProcessedAt = now;
        request.UpdatedAt = now;
        request.Version = Guid.NewGuid();

        try
        {
            await _context.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateConcurrencyException exception)
        {
            _logger.LogWarning(
                "Concurrent decision detected for request {RequestId}.",
                requestId);

            throw new RequestConflictException(
                "This request was processed by another administrator. "
                + "Refresh the request to view its current status.",
                exception);
        }

        _logger.LogInformation(
            "Request {RequestId} processed by administrator "
            + "{AdministratorId} with status {Status}.",
            request.Id,
            administratorId,
            request.Status);

        var notificationGenerated =
            await GenerateNotificationAsync(request);

        return new RequestDecisionResponseDto
        {
            Id = request.Id,
            Status = request.Status.ToString(),
            ProcessedByName = administrator.FullName,
            ProcessedAt = SpaceRequestMapper.ToUtcOffset(now),
            UpdatedAt = SpaceRequestMapper.ToUtcOffset(now),
            NotificationGenerated = notificationGenerated
        };
    }

    private async Task<bool> GenerateNotificationAsync(
        SpaceRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Requester.Email))
        {
            _logger.LogWarning(
                "Notification could not be generated for request "
                + "{RequestId}: requester email is missing.",
                request.Id);

            return false;
        }

        var message = new EmailMessage
        {
            To = request.Requester.Email,

            Subject =
                $"Clinical space request #{request.Id} — "
                + $"{request.Status}",

            Body = $"""
                Dear {request.Requester.FullName},

                Your clinical space request has been
                {request.Status.ToString().ToLowerInvariant()}.

                Request ID: {request.Id}
                Region: {request.Building.Site.Region.Name}
                Site: {request.Building.Site.Name}
                Building: {request.Building.Name}
                Start (UTC): {request.StartDateTime:dd MMM yyyy HH:mm}
                End (UTC): {request.EndDateTime:dd MMM yyyy HH:mm}
                Status: {request.Status}

                Please sign in to Clinic Space to view your request.

                Kind regards,
                MPFT Clinic Space Team
                """
        };

        try
        {
            using var timeout = new CancellationTokenSource(
                TimeSpan.FromSeconds(10));

            await _emailService.SendAsync(
                message,
                timeout.Token);

            return true;
        }
        catch (Exception exception)
        {
            _logger.LogError(
                exception,
                "Decision saved, but notification generation "
                + "failed for request {RequestId}.",
                request.Id);

            return false;
        }
    }
}