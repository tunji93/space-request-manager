using System.Net;
using System.Net.Http.Json;
using ClinicSpace.Api.DTOs.Requests;
using ClinicSpace.IntegrationTests.Infrastructure;
using Xunit;

namespace ClinicSpace.IntegrationTests.Security;

public sealed class ResponseCacheTests : IAsyncLifetime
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

    [Fact]
    public async Task GetCsrfToken_ReturnsNoStoreHeaders()
    {
        using var client =
            TestAuthClient.CreateAnonymousClient(_factory);

        using var response =
            await client.GetAsync("/api/auth/csrf");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        AssertNoStoreHeaders(response);
    }

    [Fact]
    public async Task GetCurrentUser_ReturnsNoStoreHeaders()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var response =
            await client.GetAsync("/api/auth/me");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        AssertNoStoreHeaders(response);
    }

    [Fact]
    public async Task GetMyRequests_ReturnsNoStoreHeaders()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        await CreateBookingAsync(client);

        using var response =
            await client.GetAsync("/api/requests/me");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        AssertNoStoreHeaders(response);
    }

    [Fact]
    public async Task GetRequesterBookingDetails_ReturnsNoStoreHeaders()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        var booking = await CreateBookingAsync(client);

        using var response = await client.GetAsync(
            $"/api/requests/{booking.Id}");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        AssertNoStoreHeaders(response);
    }

    [Fact]
    public async Task CreateBooking_ReturnsNoStoreHeaders()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var response = await client.PostAsJsonAsync(
            "/api/requests",
            TestRequestData.CreateValidRequest());

        Assert.Equal(
            HttpStatusCode.Created,
            response.StatusCode);

        AssertNoStoreHeaders(response);
    }

    [Fact]
    public async Task GetAllAdminRequests_ReturnsNoStoreHeaders()
    {
        using var requesterClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        await CreateBookingAsync(requesterClient);

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        using var response =
            await adminClient.GetAsync("/api/admin/requests");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        AssertNoStoreHeaders(response);
    }

    [Fact]
    public async Task GetAdminBookingDetails_ReturnsNoStoreHeaders()
    {
        using var requesterClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        var booking = await CreateBookingAsync(requesterClient);

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        using var response = await adminClient.GetAsync(
            $"/api/admin/requests/{booking.Id}");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        AssertNoStoreHeaders(response);
    }

    private static void AssertNoStoreHeaders(
        HttpResponseMessage response)
    {
        var cacheControl = response.Headers.CacheControl;

        Assert.NotNull(cacheControl);

        Assert.True(cacheControl.NoStore);

        Assert.True(cacheControl.NoCache);

        Assert.False(cacheControl.Public);

        Assert.Contains(
            response.Headers.Pragma,
            directive => string.Equals(
                directive.Name,
                "no-cache",
                StringComparison.OrdinalIgnoreCase));
    }

    private static async Task<SpaceRequestDetailsDto>
        CreateBookingAsync(HttpClient client)
    {
        using var response = await client.PostAsJsonAsync(
            "/api/requests",
            TestRequestData.CreateValidRequest());

        Assert.Equal(
            HttpStatusCode.Created,
            response.StatusCode);

        var booking = await response.Content
            .ReadFromJsonAsync<SpaceRequestDetailsDto>();

        Assert.NotNull(booking);

        return booking;
    }
}
