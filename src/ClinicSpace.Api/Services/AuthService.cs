using System.Security.Claims;
using ClinicSpace.Api.DTOs.Auth;
using ClinicSpace.Api.Models.Entities;
using ClinicSpace.Api.Services.Interfaces;
using Microsoft.AspNetCore.Identity;

namespace ClinicSpace.Api.Services;

public sealed class AuthService : IAuthService
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly SignInManager<ApplicationUser> _signInManager;
    private readonly ILogger<AuthService> _logger;

    public AuthService(
        UserManager<ApplicationUser> userManager,
        SignInManager<ApplicationUser> signInManager,
        ILogger<AuthService> logger)
    {
        _userManager = userManager;
        _signInManager = signInManager;
        _logger = logger;
    }

    public async Task<AuthUserDto?> LoginAsync(
        LoginRequestDto request)
    {
        var email = request.Email.Trim();

        var user = await _userManager.FindByEmailAsync(email);

        if (user is null)
        {
            _logger.LogWarning("Authentication attempt failed.");

            return null;
        }

        var result = await _signInManager.PasswordSignInAsync(
            user,
            request.Password,
            isPersistent: false,
            lockoutOnFailure: true);

        if (!result.Succeeded)
        {
            _logger.LogWarning("Authentication attempt failed.");

            return null;
        }

        _logger.LogInformation(
            "User {UserId} signed in successfully.",
            user.Id);

        return await MapToAuthUserDtoAsync(user);
    }

    public async Task LogoutAsync()
    {
        await _signInManager.SignOutAsync();
    }

    public async Task<AuthUserDto?> GetCurrentUserAsync(
        ClaimsPrincipal principal)
    {
        if (principal.Identity?.IsAuthenticated != true)
        {
            return null;
        }

        var user = await _userManager.GetUserAsync(principal);

        if (user is null)
        {
            return null;
        }

        return await MapToAuthUserDtoAsync(user);
    }

    private async Task<AuthUserDto> MapToAuthUserDtoAsync(
        ApplicationUser user)
    {
        var roles = await _userManager.GetRolesAsync(user);

        return new AuthUserDto
        {
            Id = user.Id,
            FullName = user.FullName,
            Email = user.Email ?? string.Empty,
            Roles = roles.ToArray()
        };
    }
}