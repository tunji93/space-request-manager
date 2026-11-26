using System.Text.Json;
using ClinicSpace.Api.Data.Seed.Models;
using ClinicSpace.Api.Models.Entities;
using Microsoft.EntityFrameworkCore;

namespace ClinicSpace.Api.Data.Seed;

public sealed class LocationSeeder
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<LocationSeeder> _logger;

    public LocationSeeder(
        ApplicationDbContext context,
        ILogger<LocationSeeder> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task SeedAsync(
        string filePath,
        CancellationToken cancellationToken = default)
    {
        if (!File.Exists(filePath))
        {
            throw new FileNotFoundException(
                "Location seed file was not found.",
                filePath);
        }

        await using var stream = File.OpenRead(filePath);

        var locations = await JsonSerializer
            .DeserializeAsync<List<LocationSeedModel>>(
                stream,
                new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                },
                cancellationToken)
            ?? throw new InvalidOperationException(
                "Unable to deserialize location seed data.");

        if (locations.Count == 0)
        {
            throw new InvalidOperationException(
                "Location seed data is empty.");
        }

        ValidateLocations(locations);

        // Load existing locations using split queries
        var existingRegions = await _context.Regions
            .Include(r => r.Sites)
            .ThenInclude(s => s.Buildings)
            .AsSplitQuery()
            .ToListAsync(cancellationToken);

        // Create lookup dictionaries
        var regions = existingRegions
            .ToDictionary(r => r.Name);

        var sites = existingRegions
            .SelectMany(r => r.Sites)
            .ToDictionary(s => (s.Region.Name, s.Name));

        var buildings = existingRegions
            .SelectMany(r => r.Sites)
            .SelectMany(s => s.Buildings)
            .ToDictionary(b => (
                b.Site.Region.Name,
                b.Site.Name,
                b.Name));

        int regionsAdded = 0;
        int sitesAdded = 0;
        int buildingsAdded = 0;

        foreach (var location in locations)
        {
            var regionName = location.Region.Trim();
            var siteName = location.Site.Trim();
            var buildingName = location.Building.Trim();

            // Create region if it does not exist
            if (!regions.TryGetValue(regionName, out var region))
            {
                region = new Region
                {
                    Name = regionName
                };

                _context.Regions.Add(region);
                regions.Add(regionName, region);

                regionsAdded++;
            }

            // Create site if it does not exist within the region
            var siteKey = (regionName, siteName);

            if (!sites.TryGetValue(siteKey, out var site))
            {
                site = new Site
                {
                    Name = siteName,
                    Region = region
                };

                _context.Sites.Add(site);
                sites.Add(siteKey, site);

                sitesAdded++;
            }

            // Create building if it does not exist within the site
            var buildingKey = (
                regionName,
                siteName,
                buildingName);

            if (!buildings.ContainsKey(buildingKey))
            {
                var building = new Building
                {
                    Name = buildingName,
                    Site = site
                };

                _context.Buildings.Add(building);
                buildings.Add(buildingKey, building);

                buildingsAdded++;
            }
        }

        // Persist all new locations
        await _context.SaveChangesAsync(cancellationToken);

        _logger.LogInformation(
            "Location seeding completed. " +
            "Regions added: {RegionsAdded}, " +
            "Sites added: {SitesAdded}, " +
            "Buildings added: {BuildingsAdded}",
            regionsAdded,
            sitesAdded,
            buildingsAdded);
    }

    private static void ValidateLocations(
        IEnumerable<LocationSeedModel> locations)
    {
        foreach (var location in locations)
        {
            if (string.IsNullOrWhiteSpace(location.Region) ||
                string.IsNullOrWhiteSpace(location.Site) ||
                string.IsNullOrWhiteSpace(location.Building))
            {
                throw new InvalidOperationException(
                    "Location seed records must contain " +
                    "a region, site and building.");
            }

            if (location.Region.Trim().Length > 150 ||
                location.Site.Trim().Length > 150 ||
                location.Building.Trim().Length > 200)
            {
                throw new InvalidOperationException(
                    "Location seed record exceeds " +
                    "the permitted field length.");
            }
        }
    }
}