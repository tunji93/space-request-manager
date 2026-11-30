
using System.Net;
using System.Net.Http.Json;
using ClinicSpace.Api.DTOs.Locations;
using ClinicSpace.IntegrationTests.Infrastructure;
using Xunit;

namespace ClinicSpace.IntegrationTests.Locations;

public sealed class LocationTests : IAsyncLifetime
{
    private readonly ClinicSpaceWebApplicationFactory _factory =
        new();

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
    [InlineData(TestData.RequesterEmail)]
    [InlineData(TestData.AdminEmail)]
    public async Task GetRegions_AuthenticatedUser_ReturnsRegions(
        string email)
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                email);

        using var response =
            await client.GetAsync("/api/locations/regions");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var regions = await response.Content
            .ReadFromJsonAsync<List<LocationOptionDto>>();

        Assert.NotNull(regions);

        Assert.Collection(
            regions,
            region =>
            {
                Assert.Equal(
                    TestData.RegionAId,
                    region.Id);

                Assert.Equal(
                    "Test Region A",
                    region.Name);
            },
            region =>
            {
                Assert.Equal(
                    TestData.RegionBId,
                    region.Id);

                Assert.Equal(
                    "Test Region B",
                    region.Name);
            });
    }

    [Theory]
    [InlineData(
        TestData.RegionAId,
        TestData.SiteAId,
        "Test Site A")]
    [InlineData(
        TestData.RegionBId,
        TestData.SiteBId,
        "Test Site B")]
    public async Task GetSites_ValidRegion_ReturnsOnlyItsSites(
        int regionId,
        int expectedSiteId,
        string expectedSiteName)
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var response = await client.GetAsync(
            $"/api/locations/regions/{regionId}/sites");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var sites = await response.Content
            .ReadFromJsonAsync<List<LocationOptionDto>>();

        Assert.NotNull(sites);

        var site = Assert.Single(sites);

        Assert.Equal(expectedSiteId, site.Id);

        Assert.Equal(expectedSiteName, site.Name);
    }

    [Fact]
    public async Task GetBuildings_SiteA_ReturnsOnlyItsBuildings()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var response = await client.GetAsync(
            $"/api/locations/sites/{TestData.SiteAId}/buildings");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var buildings = await response.Content
            .ReadFromJsonAsync<List<LocationOptionDto>>();

        Assert.NotNull(buildings);

        Assert.Collection(
            buildings,
            building =>
            {
                Assert.Equal(
                    TestData.BuildingAId,
                    building.Id);

                Assert.Equal(
                    "Test Building A",
                    building.Name);
            },
            building =>
            {
                Assert.Equal(
                    TestData.BuildingBId,
                    building.Id);

                Assert.Equal(
                    "Test Building B",
                    building.Name);
            });
    }

    [Fact]
    public async Task GetBuildings_SiteB_ReturnsOnlyItsBuildings()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var response = await client.GetAsync(
            $"/api/locations/sites/{TestData.SiteBId}/buildings");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var buildings = await response.Content
            .ReadFromJsonAsync<List<LocationOptionDto>>();

        Assert.NotNull(buildings);

        var building = Assert.Single(buildings);

        Assert.Equal(
            TestData.BuildingCId,
            building.Id);

        Assert.Equal(
            "Test Building C",
            building.Name);
    }

    [Theory]
    [InlineData(99999)]
    [InlineData(0)]
    [InlineData(-1)]
    public async Task GetSites_InvalidRegion_ReturnsNotFound(
        int regionId)
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var response = await client.GetAsync(
            $"/api/locations/regions/{regionId}/sites");

        Assert.Equal(
            HttpStatusCode.NotFound,
            response.StatusCode);
    }

    [Theory]
    [InlineData(99999)]
    [InlineData(0)]
    [InlineData(-1)]
    public async Task GetBuildings_InvalidSite_ReturnsNotFound(
        int siteId)
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var response = await client.GetAsync(
            $"/api/locations/sites/{siteId}/buildings");

        Assert.Equal(
            HttpStatusCode.NotFound,
            response.StatusCode);
    }

    [Theory]
    [InlineData("/api/locations/regions")]
    [InlineData("/api/locations/regions/1/sites")]
    [InlineData("/api/locations/sites/1/buildings")]
    public async Task LocationEndpoint_Anonymous_ReturnsUnauthorized(
        string endpoint)
    {
        using var client =
            TestAuthClient.CreateAnonymousClient(_factory);

        using var response =
            await client.GetAsync(endpoint);

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            response.StatusCode);
    }
}
