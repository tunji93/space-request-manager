using System.Net;
using ClinicSpace.Api.Models.Entities;
using ClinicSpace.IntegrationTests.Infrastructure;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace ClinicSpace.IntegrationTests.Locations;

public sealed class LocationAuthorizationTests : IAsyncLifetime
{
    private readonly ClinicSpaceWebApplicationFactory _factory =
        new();

    private const string RestrictedUserEmail =
        "restricted@example.test";

    private const string UnsupportedRole = "UnsupportedRole";

    public async Task InitializeAsync()
    {
        await _factory.InitialiseDatabaseAsync();

        await TestDataSeeder.SeedAsync(_factory.Services);
    }

    public async Task DisposeAsync()
    {
        await _factory.DisposeAsync();
    }

    [Theory]
    [InlineData(
        "/api/locations/regions/{0}/sites",
        TestData.RegionAId)]
    [InlineData(
        "/api/locations/sites/{0}/buildings",
        TestData.SiteAId)]
    public async Task LocationEndpoint_Admin_ReturnsOk(
        string endpointTemplate,
        int locationId)
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        var endpoint = string.Format(
            endpointTemplate,
            locationId);

        using var response =
            await client.GetAsync(endpoint);

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);
    }

    [Theory]
    [InlineData("/api/locations/regions")]
    [InlineData("/api/locations/regions/1/sites")]
    [InlineData("/api/locations/sites/1/buildings")]
    public async Task LocationEndpoint_UserWithoutRole_ReturnsForbidden(
        string endpoint)
    {
        await CreateRestrictedUserAsync();

        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                RestrictedUserEmail);

        using var response =
            await client.GetAsync(endpoint);

        Assert.Equal(
            HttpStatusCode.Forbidden,
            response.StatusCode);
    }

    [Theory]
    [InlineData("/api/locations/regions")]
    [InlineData("/api/locations/regions/1/sites")]
    [InlineData("/api/locations/sites/1/buildings")]
    public async Task LocationEndpoint_UnsupportedRole_ReturnsForbidden(
        string endpoint)
    {
        await CreateRestrictedUserAsync(UnsupportedRole);

        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                RestrictedUserEmail);

        using var response =
            await client.GetAsync(endpoint);

        Assert.Equal(
            HttpStatusCode.Forbidden,
            response.StatusCode);
    }

    private async Task CreateRestrictedUserAsync(
        string? role = null)
    {
        await using var scope =
            _factory.Services.CreateAsyncScope();

        var userManager = scope.ServiceProvider
            .GetRequiredService<UserManager<ApplicationUser>>();

        var roleManager = scope.ServiceProvider
            .GetRequiredService<RoleManager<IdentityRole>>();

        var user = new ApplicationUser
        {
            FullName = "Restricted Test User",
            Email = RestrictedUserEmail,
            UserName = RestrictedUserEmail,
            EmailConfirmed = true
        };

        var createResult = await userManager.CreateAsync(
            user,
            TestData.Password);

        Assert.True(
            createResult.Succeeded,
            string.Join(
                "; ",
                createResult.Errors.Select(
                    error => error.Description)));

        if (role is not null)
        {
            var roleResult = await roleManager.CreateAsync(
                new IdentityRole(role));

            Assert.True(roleResult.Succeeded);

            var assignmentResult =
                await userManager.AddToRoleAsync(user, role);

            Assert.True(assignmentResult.Succeeded);
        }

        var roles = await userManager.GetRolesAsync(user);

        if (role is null)
        {
            Assert.Empty(roles);
        }
        else
        {
            Assert.Equal(role, Assert.Single(roles));
        }
    }
}