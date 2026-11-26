using ClinicSpace.Api.DTOs.Requests;

namespace ClinicSpace.Api.Services.Interfaces;

public interface ISpaceRequestService
{
    Task<SpaceRequestDetailsDto> CreateAsync(
        string requesterId,
        CreateSpaceRequestDto request,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<SpaceRequestSummaryDto>> GetMyRequestsAsync(
        string requesterId,
        CancellationToken cancellationToken = default);

    Task<SpaceRequestDetailsDto?> GetByIdAsync(
        int requestId,
        string requesterId,
        CancellationToken cancellationToken = default);
}