using Microsoft.AspNetCore.Mvc;

namespace ClinicSpace.Api.Controllers;

[ApiController]
[Route("api/health")]
public class HealthController : ControllerBase
{
    [HttpGet]
    public IActionResult Get()
    {
        return Ok(new
        {
            status = "healthy",
            service = "ClinicSpace.Api"
        });
    }
}