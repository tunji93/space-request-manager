namespace ClinicSpace.Api.DTOs.Auth;

public sealed class CsrfTokenDto
{
    public required string Token { get; init; }
}