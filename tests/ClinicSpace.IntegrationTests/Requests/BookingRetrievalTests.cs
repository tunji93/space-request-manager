
using System.Net;
using System.Net.Http.Json;
using ClinicSpace.Api.DTOs.Requests;
using ClinicSpace.IntegrationTests.Infrastructure;
using Xunit;

namespace ClinicSpace.IntegrationTests.Requests;

public sealed class BookingRetrievalTests : IAsyncLifetime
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
    public async Task GetMyRequests_NoBookings_ReturnsEmptyList()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        var requests = await GetMyRequestsAsync(client);

        Assert.Empty(requests);
    }

    [Fact]
    public async Task GetMyRequests_MultipleBookings_ReturnsAllOwnedBookings()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        var first = await CreateBookingAsync(client);

        var second = await CreateBookingAsync(client);

        var third = await CreateBookingAsync(client);

        var requests = await GetMyRequestsAsync(client);

        Assert.Equal(3, requests.Count);

        Assert.Contains(
            requests,
            request => request.Id == first.Id);

        Assert.Contains(
            requests,
            request => request.Id == second.Id);

        Assert.Contains(
            requests,
            request => request.Id == third.Id);
    }

    [Fact]
    public async Task GetMyRequests_ReturnsNewestBookingsFirst()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        var first = await CreateBookingAsync(client);

        var second = await CreateBookingAsync(client);

        var third = await CreateBookingAsync(client);

        var requests = await GetMyRequestsAsync(client);

        Assert.Equal(
            new[] { third.Id, second.Id, first.Id },
            requests.Select(request => request.Id).ToArray());
    }

    [Fact]
    public async Task GetMyRequests_ExcludesOtherRequestersBookings()
    {
        using var firstClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var secondClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.SecondRequesterEmail);

        var firstBooking =
            await CreateBookingAsync(firstClient);

        var secondBooking =
            await CreateBookingAsync(secondClient);

        var firstRequests =
            await GetMyRequestsAsync(firstClient);

        var secondRequests =
            await GetMyRequestsAsync(secondClient);

        Assert.Equal(
            firstBooking.Id,
            Assert.Single(firstRequests).Id);

        Assert.Equal(
            secondBooking.Id,
            Assert.Single(secondRequests).Id);

        Assert.DoesNotContain(
            firstRequests,
            request => request.Id == secondBooking.Id);

        Assert.DoesNotContain(
            secondRequests,
            request => request.Id == firstBooking.Id);
    }

    [Fact]
    public async Task GetMyRequests_OnlyOtherUserHasBookings_ReturnsEmptyList()
    {
        using var firstClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var secondClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.SecondRequesterEmail);

        await CreateBookingAsync(firstClient);

        var requests =
            await GetMyRequestsAsync(secondClient);

        Assert.Empty(requests);
    }

    [Fact]
    public async Task GetRequestDetails_OwnBooking_ReturnsDetails()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        var created = await CreateBookingAsync(client);

        using var response = await client.GetAsync(
            $"/api/requests/{created.Id}");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var details = await response.Content
            .ReadFromJsonAsync<SpaceRequestDetailsDto>();

        Assert.NotNull(details);

        Assert.Equal(created.Id, details.Id);

        Assert.Equal(
            TestData.RequesterEmail,
            details.RequesterEmail);

        Assert.Equal(
            created.CostCode,
            details.CostCode);

        Assert.Equal(
            created.BuildingId,
            details.BuildingId);

        Assert.Equal(
            created.StartDateTime,
            details.StartDateTime);

        Assert.Equal(
            created.EndDateTime,
            details.EndDateTime);

        Assert.Equal("Submitted", details.Status);
    }

    [Fact]
    public async Task GetRequestDetails_OtherRequestersBooking_ReturnsNotFound()
    {
        using var ownerClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var otherClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.SecondRequesterEmail);

        var booking =
            await CreateBookingAsync(ownerClient);

        using var response = await otherClient.GetAsync(
            $"/api/requests/{booking.Id}");

        Assert.Equal(
            HttpStatusCode.NotFound,
            response.StatusCode);

        // The legitimate owner must retain access.
        using var ownerResponse = await ownerClient.GetAsync(
            $"/api/requests/{booking.Id}");

        Assert.Equal(
            HttpStatusCode.OK,
            ownerResponse.StatusCode);
    }

    [Theory]
    [InlineData(99999)]
    [InlineData(0)]
    [InlineData(-1)]
    public async Task GetRequestDetails_NonexistentBooking_ReturnsNotFound(
        int requestId)
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var response = await client.GetAsync(
            $"/api/requests/{requestId}");

        Assert.Equal(
            HttpStatusCode.NotFound,
            response.StatusCode);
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

    private static async Task<List<SpaceRequestSummaryDto>>
        GetMyRequestsAsync(HttpClient client)
    {
        using var response =
            await client.GetAsync("/api/requests/me");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var requests = await response.Content
            .ReadFromJsonAsync<List<SpaceRequestSummaryDto>>();

        Assert.NotNull(requests);

        return requests;
    }
}
