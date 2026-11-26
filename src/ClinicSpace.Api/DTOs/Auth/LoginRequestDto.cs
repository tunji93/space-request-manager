using System.ComponentModel.DataAnnotations;

namespace ClinicSpace.Api.DTOs.Auth;

public sealed class LoginRequestDto
{
    [Required(ErrorMessage = "Email address is required.")]
    [EmailAddress(ErrorMessage = "Enter a valid email address.")]
    [StringLength(256)]
    public string Email { get; init; } = string.Empty;

    [Required(ErrorMessage = "Password is required.")]
    [StringLength(256)]
    public string Password { get; init; } = string.Empty;
}