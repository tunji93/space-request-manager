using System.Security.Claims;
using ClinicSpace.Api.DTOs.Admin;
using ClinicSpace.Api.DTOs.Requests;
using ClinicSpace.Api.Exceptions;
using ClinicSpace.Api.Models.Constants;
using ClinicSpace.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ClinicSpace.Api.Controllers;

[ApiController]
[Route("api/admin/requests")]
[Authorize(Roles = ApplicationRoles.Admin)]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class AdminRequestsController : ControllerBase
{
    private readonly IAdminRequestService _adminRequestService;

    public AdminRequestsController(
        IAdminRequestService adminRequestService)
    {
        _adminRequestService = adminRequestService;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<AdminRequestSummaryDto>>>
        GetAllRequests(CancellationToken cancellationToken)
    {
        var requests = await _adminRequestService
            .GetAllRequestsAsync(cancellationToken);

        return Ok(requests);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<SpaceRequestDetailsDto>>
        GetById(int id, CancellationToken cancellationToken)
    {
        var request = await _adminRequestService
            .GetByIdAsync(id, cancellationToken);

        if (request is null)
        {
            return Problem(
                statusCode: StatusCodes.Status404NotFound,
                title: "Request not found",
                detail: "The specified request could not be found.");
        }

        return Ok(request);
    }

    [HttpPatch("{id:int}/decision")]
    public async Task<ActionResult<RequestDecisionResponseDto>>
        ProcessDecision(
            int id,
            [FromBody] RequestDecisionDto decision,
            CancellationToken cancellationToken)
    {
        var administratorId =
            User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(administratorId))
        {
            return Unauthorized();
        }

        try
        {
            var result = await _adminRequestService
                .ProcessDecisionAsync(
                    id,
                    administratorId,
                    decision,
                    cancellationToken);

            return Ok(result);
        }
        catch (RequestNotFoundException)
        {
            return Problem(
                statusCode: StatusCodes.Status404NotFound,
                title: "Request not found",
                detail: "The specified request could not be found.");
        }
        catch (RequestConflictException exception)
        {
            return Problem(
                statusCode: StatusCodes.Status409Conflict,
                title: "Request conflict",
                detail: exception.Message);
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
}