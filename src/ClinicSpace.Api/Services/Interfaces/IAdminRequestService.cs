using ClinicSpace.Api.DTOs.Admin;
using ClinicSpace.Api.DTOs.Requests;

namespace ClinicSpace.Api.Services.Interfaces;

public interface IAdminRequestService
{
    Task<IReadOnlyList<AdminRequestSummaryDto>> GetAllRequestsAsync(
        CancellationToken cancellationToken = default);

    Task<SpaceRequestDetailsDto?> GetByIdAsync(
        int requestId,
        CancellationToken cancellationToken = default);

    Task<RequestDecisionResponseDto> ProcessDecisionAsync(
        int requestId,
        string administratorId,
        RequestDecisionDto decision,
        CancellationToken cancellationToken = default);
}