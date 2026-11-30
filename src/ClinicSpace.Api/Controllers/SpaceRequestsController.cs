using System.Security.Claims;
using ClinicSpace.Api.DTOs.Requests;
using ClinicSpace.Api.Exceptions;
using ClinicSpace.Api.Models.Constants;
using ClinicSpace.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ClinicSpace.Api.Controllers;

[ApiController]
[Route("api/requests")]
[Authorize(Roles = ApplicationRoles.Requester)]
[ResponseCache(
    NoStore = true,
    Location = ResponseCacheLocation.None)]
public sealed class SpaceRequestsController : ControllerBase
{
    private readonly ISpaceRequestService _spaceRequestService;

    public SpaceRequestsController(
        ISpaceRequestService spaceRequestService)
    {
        _spaceRequestService = spaceRequestService;
    }

    [HttpPost]
    public async Task<ActionResult<SpaceRequestDetailsDto>> Create(
        [FromBody] CreateSpaceRequestDto request,
        CancellationToken cancellationToken)
    {
        var requesterId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(requesterId))
        {
            return Unauthorized();
        }

        try
        {
            var createdRequest = await _spaceRequestService.CreateAsync(
                requesterId,
                request,
                cancellationToken);

            return CreatedAtAction(
                nameof(GetById),
                new { id = createdRequest.Id },
                createdRequest);
        }
        catch (BusinessValidationException exception)
        {
            foreach (var error in exception.Errors)
            {
                foreach (var message in error.Value)
                {
                    ModelState.AddModelError(error.Key, message);
                }
            }

            return ValidationProblem(ModelState);
        }
    }

    [HttpGet("me")]
    public async Task<ActionResult<IReadOnlyList<SpaceRequestSummaryDto>>>
        GetMyRequests(CancellationToken cancellationToken)
    {
        var requesterId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(requesterId))
        {
            return Unauthorized();
        }

        var requests = await _spaceRequestService.GetMyRequestsAsync(
            requesterId,
            cancellationToken);

        return Ok(requests);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<SpaceRequestDetailsDto>> GetById(
        int id,
        CancellationToken cancellationToken)
    {
        var requesterId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(requesterId))
        {
            return Unauthorized();
        }

        var request = await _spaceRequestService.GetByIdAsync(
            id,
            requesterId,
            cancellationToken);

        if (request is null)
        {
            return Problem(
                statusCode: StatusCodes.Status404NotFound,
                title: "Request not found",
                detail: "The specified request could not be found.");
        }

        return Ok(request);
    }
}