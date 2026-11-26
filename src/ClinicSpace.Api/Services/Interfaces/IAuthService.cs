using System.Security.Claims;
using ClinicSpace.Api.DTOs.Auth;

namespace ClinicSpace.Api.Services.Interfaces;

public interface IAuthService
{
    Task<AuthUserDto?> LoginAsync(LoginRequestDto request);

    Task LogoutAsync();

    Task<AuthUserDto?> GetCurrentUserAsync(
        ClaimsPrincipal principal);
}