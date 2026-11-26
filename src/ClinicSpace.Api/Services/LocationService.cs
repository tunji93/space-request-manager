using ClinicSpace.Api.Data;
using ClinicSpace.Api.DTOs.Locations;
using ClinicSpace.Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace ClinicSpace.Api.Services;

public sealed class LocationService : ILocationService
{
    private readonly ApplicationDbContext _context;

    public LocationService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<LocationOptionDto>> GetRegionsAsync(
        CancellationToken cancellationToken = default)
    {
        return await _context.Regions
            .AsNoTracking()
            .OrderBy(region => region.Name)
            .Select(region => new LocationOptionDto
            {
                Id = region.Id,
                Name = region.Name
            })
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<LocationOptionDto>?> GetSitesAsync(
        int regionId,
        CancellationToken cancellationToken = default)
    {
        var regionExists = await _context.Regions
            .AnyAsync(
                region => region.Id == regionId,
                cancellationToken);

        if (!regionExists)
        {
            return null;
        }

        return await _context.Sites
            .AsNoTracking()
            .Where(site => site.RegionId == regionId)
            .OrderBy(site => site.Name)
            .Select(site => new LocationOptionDto
            {
                Id = site.Id,
                Name = site.Name
            })
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<LocationOptionDto>?> GetBuildingsAsync(
        int siteId,
        CancellationToken cancellationToken = default)
    {
        var siteExists = await _context.Sites
            .AnyAsync(
                site => site.Id == siteId,
                cancellationToken);

        if (!siteExists)
        {
            return null;
        }

        return await _context.Buildings
            .AsNoTracking()
            .Where(building => building.SiteId == siteId)
            .OrderBy(building => building.Name)
            .Select(building => new LocationOptionDto
            {
                Id = building.Id,
                Name = building.Name
            })
            .ToListAsync(cancellationToken);
    }
}