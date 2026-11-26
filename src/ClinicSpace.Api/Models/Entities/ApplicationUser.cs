using Microsoft.AspNetCore.Identity;

namespace ClinicSpace.Api.Models.Entities;

public class ApplicationUser : IdentityUser
{
    public string FullName { get; set; } = string.Empty;

    public ICollection<SpaceRequest> Requests { get; set; }
        = new List<SpaceRequest>();
}