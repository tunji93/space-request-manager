namespace ClinicSpace.Api.Data.Seed.Models;

public sealed class UserSeedModel
{
    public required string FullName { get; init; }
    public required string Email { get; init; }
    public required string Role { get; init; }
    public required string Password { get; init; }
}