using ClinicSpace.Api.DTOs.Locations;
using ClinicSpace.Api.Models.Constants;
using ClinicSpace.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ClinicSpace.Api.Controllers;

[ApiController]
[Route("api/locations")]
[Authorize(
    Roles = ApplicationRoles.Admin + "," +
            ApplicationRoles.Requester)]
public sealed class LocationsController : ControllerBase
{
    private readonly ILocationService _locationService;

    public LocationsController(ILocationService locationService)
    {
        _locationService = locationService;
    }

    [HttpGet("regions")]
    public async Task<ActionResult<IReadOnlyList<LocationOptionDto>>> GetRegions(
        CancellationToken cancellationToken)
    {
        var regions = await _locationService
            .GetRegionsAsync(cancellationToken);

        return Ok(regions);
    }

    [HttpGet("regions/{regionId:int}/sites")]
    public async Task<ActionResult<IReadOnlyList<LocationOptionDto>>> GetSites(
        int regionId,
        CancellationToken cancellationToken)
    {
        var sites = await _locationService
            .GetSitesAsync(regionId, cancellationToken);

        if (sites is null)
        {
            return Problem(
                statusCode: StatusCodes.Status404NotFound,
                title: "Region not found",
                detail: "The specified region does not exist.");
        }

        return Ok(sites);
    }

    [HttpGet("sites/{siteId:int}/buildings")]
    public async Task<ActionResult<IReadOnlyList<LocationOptionDto>>> GetBuildings(
        int siteId,
        CancellationToken cancellationToken)
    {
        var buildings = await _locationService
            .GetBuildingsAsync(siteId, cancellationToken);

        if (buildings is null)
        {
            return Problem(
                statusCode: StatusCodes.Status404NotFound,
                title: "Site not found",
                detail: "The specified site does not exist.");
        }

        return Ok(buildings);
    }
}