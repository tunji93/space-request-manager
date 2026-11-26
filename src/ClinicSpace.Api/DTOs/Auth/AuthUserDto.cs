namespace ClinicSpace.Api.DTOs.Auth;

public sealed class AuthUserDto
{
    public required string Id { get; init; }

    public required string FullName { get; init; }

    public required string Email { get; init; }

    public required IReadOnlyList<string> Roles { get; init; }
}