using System.Net;
using System.Net.Http.Json;
using ClinicSpace.Api.DTOs.Admin;
using ClinicSpace.Api.DTOs.Requests;
using ClinicSpace.IntegrationTests.Infrastructure;
using Xunit;

namespace ClinicSpace.IntegrationTests.Admin;

public sealed class AdminRequestRetrievalTests : IAsyncLifetime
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
    public async Task GetAllRequests_NoBookings_ReturnsEmptyList()
    {
        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        var requests =
            await GetAllRequestsAsync(adminClient);

        Assert.Empty(requests);
    }

    [Fact]
    public async Task GetAllRequests_ReturnsBookingsFromAllRequesters()
    {
        using var firstClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var secondClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.SecondRequesterEmail);

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        var firstBooking =
            await CreateBookingAsync(firstClient);

        var secondBooking =
            await CreateBookingAsync(secondClient);

        var requests =
            await GetAllRequestsAsync(adminClient);

        Assert.Equal(2, requests.Count);

        Assert.Contains(
            requests,
            request => request.Id == firstBooking.Id);

        Assert.Contains(
            requests,
            request => request.Id == secondBooking.Id);
    }

    [Fact]
    public async Task GetAllRequests_ReturnsNewestBookingsFirst()
    {
        using var requesterClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        var first =
            await CreateBookingAsync(requesterClient);

        var second =
            await CreateBookingAsync(requesterClient);

        var third =
            await CreateBookingAsync(requesterClient);

        var requests =
            await GetAllRequestsAsync(adminClient);

        Assert.Equal(
            new[] { third.Id, second.Id, first.Id },
            requests.Select(request => request.Id).ToArray());
    }

    [Fact]
    public async Task GetAllRequests_ReturnsRequiredSummaryInformation()
    {
        using var requesterClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        var created =
            await CreateBookingAsync(requesterClient);

        var requests =
            await GetAllRequestsAsync(adminClient);

        var booking = Assert.Single(requests);

        Assert.Equal(created.Id, booking.Id);

        Assert.Equal(
            TestData.RequesterName,
            booking.RequesterName);

        Assert.Equal(
            TestData.RequesterEmail,
            booking.RequesterEmail);

        Assert.Equal(created.CostCode, booking.CostCode);

        Assert.Equal(created.RegionName, booking.RegionName);

        Assert.Equal(created.SiteName, booking.SiteName);

        Assert.Equal(
            created.BuildingName,
            booking.BuildingName);

        Assert.Equal(
            created.StartDateTime,
            booking.StartDateTime);

        Assert.Equal(
            created.EndDateTime,
            booking.EndDateTime);

        Assert.Equal("Submitted", booking.Status);

        Assert.Equal(created.CreatedAt, booking.CreatedAt);

        Assert.Null(booking.ProcessedAt);

        Assert.Null(booking.ProcessedByName);
    }

    [Fact]
    public async Task GetRequestDetails_AdminCanViewAnyRequesterBooking()
    {
        using var firstClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var secondClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.SecondRequesterEmail);

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        var firstBooking =
            await CreateBookingAsync(firstClient);

        var secondBooking =
            await CreateBookingAsync(secondClient);

        var firstDetails = await GetDetailsAsync(
            adminClient,
            firstBooking.Id);

        var secondDetails = await GetDetailsAsync(
            adminClient,
            secondBooking.Id);

        Assert.Equal(firstBooking.Id, firstDetails.Id);

        Assert.Equal(secondBooking.Id, secondDetails.Id);

        Assert.Equal(
            TestData.RequesterEmail,
            firstDetails.RequesterEmail);

        Assert.Equal(
            TestData.SecondRequesterEmail,
            secondDetails.RequesterEmail);
    }

    [Fact]
    public async Task GetRequestDetails_ReturnsCompleteBookingInformation()
    {
        using var requesterClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        var created =
            await CreateBookingAsync(requesterClient);

        var details = await GetDetailsAsync(
            adminClient,
            created.Id);

        Assert.Equal(created.Id, details.Id);

        Assert.Equal(
            created.RequesterName,
            details.RequesterName);

        Assert.Equal(
            created.RequesterEmail,
            details.RequesterEmail);

        Assert.Equal(created.CostCode, details.CostCode);

        Assert.Equal(
            created.BudgetHolderName,
            details.BudgetHolderName);

        Assert.Equal(
            created.BudgetHolderEmail,
            details.BudgetHolderEmail);

        Assert.Equal(created.RegionId, details.RegionId);

        Assert.Equal(created.SiteId, details.SiteId);

        Assert.Equal(created.BuildingId, details.BuildingId);

        Assert.Equal(
            created.StartDateTime,
            details.StartDateTime);

        Assert.Equal(
            created.EndDateTime,
            details.EndDateTime);

        Assert.Equal(
            created.RequiresSink,
            details.RequiresSink);

        Assert.Equal(
            created.RequiresClinicalCouch,
            details.RequiresClinicalCouch);

        Assert.Equal(
            created.AdditionalRequirements,
            details.AdditionalRequirements);

        Assert.Equal(
            created.TermsAcceptedAt,
            details.TermsAcceptedAt);

        Assert.Equal(created.Status, details.Status);

        Assert.Equal(created.CreatedAt, details.CreatedAt);

        Assert.Equal(created.UpdatedAt, details.UpdatedAt);

        Assert.Null(details.ProcessedAt);

        Assert.Null(details.ProcessedByName);
    }

    [Theory]
    [InlineData(99999)]
    [InlineData(0)]
    [InlineData(-1)]
    public async Task GetRequestDetails_NonexistentBooking_ReturnsNotFound(
        int requestId)
    {
        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        using var response = await adminClient.GetAsync(
            $"/api/admin/requests/{requestId}");

        Assert.Equal(
            HttpStatusCode.NotFound,
            response.StatusCode);
    }

    [Theory]
    [InlineData("/api/admin/requests")]
    [InlineData("/api/admin/requests/1")]
    public async Task AdminEndpoint_AnonymousUser_ReturnsUnauthorized(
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

    [Fact]
    public async Task GetAllRequests_Requester_ReturnsForbidden()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var response =
            await client.GetAsync("/api/admin/requests");

        Assert.Equal(
            HttpStatusCode.Forbidden,
            response.StatusCode);
    }

    [Fact]
    public async Task GetRequestDetails_RequesterEvenIfOwner_ReturnsForbidden()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        var booking =
            await CreateBookingAsync(client);

        using var response = await client.GetAsync(
            $"/api/admin/requests/{booking.Id}");

        Assert.Equal(
            HttpStatusCode.Forbidden,
            response.StatusCode);

        // The requester can still use their own endpoint.
        using var ownerResponse = await client.GetAsync(
            $"/api/requests/{booking.Id}");

        Assert.Equal(
            HttpStatusCode.OK,
            ownerResponse.StatusCode);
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

    private static async Task<List<AdminRequestSummaryDto>>
        GetAllRequestsAsync(HttpClient client)
    {
        using var response =
            await client.GetAsync("/api/admin/requests");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var requests = await response.Content
            .ReadFromJsonAsync<List<AdminRequestSummaryDto>>();

        Assert.NotNull(requests);

        return requests;
    }

    private static async Task<SpaceRequestDetailsDto>
        GetDetailsAsync(HttpClient client, int requestId)
    {
        using var response = await client.GetAsync(
            $"/api/admin/requests/{requestId}");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var details = await response.Content
            .ReadFromJsonAsync<SpaceRequestDetailsDto>();

        Assert.NotNull(details);

        return details;
    }
}
