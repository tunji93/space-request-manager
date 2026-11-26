using ClinicSpace.Api.DTOs.Locations;

namespace ClinicSpace.Api.Services.Interfaces;

public interface ILocationService
{
    Task<IReadOnlyList<LocationOptionDto>> GetRegionsAsync(
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<LocationOptionDto>?> GetSitesAsync(
        int regionId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<LocationOptionDto>?> GetBuildingsAsync(
        int siteId,
        CancellationToken cancellationToken = default);
}