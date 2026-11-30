
using System.Net;
using System.Net.Http.Json;
using ClinicSpace.Api.Data;
using ClinicSpace.Api.DTOs.Requests;
using ClinicSpace.Api.Models.Enums;
using ClinicSpace.IntegrationTests.Infrastructure;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace ClinicSpace.IntegrationTests.Requests;

public sealed class BookingCreationTests : IAsyncLifetime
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
    public async Task CreateRequest_ValidBooking_ReturnsCreated()
    {
        // Arrange
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        var request =
            TestRequestData.CreateValidRequest();

        // Act
        using var response = await client.PostAsJsonAsync(
            "/api/requests",
            request);

        // Assert
        Assert.Equal(
            HttpStatusCode.Created,
            response.StatusCode);

        var result = await response.Content
            .ReadFromJsonAsync<SpaceRequestDetailsDto>();

        Assert.NotNull(result);

        Assert.True(result.Id > 0);

        Assert.Equal("Submitted", result.Status);

        Assert.Equal(
            TestData.RequesterName,
            result.RequesterName);

        Assert.Equal(
            TestData.RequesterEmail,
            result.RequesterEmail);

        Assert.Equal(request.CostCode, result.CostCode);

        Assert.Equal(
            request.BudgetHolderName,
            result.BudgetHolderName);

        Assert.Equal(
            request.BudgetHolderEmail,
            result.BudgetHolderEmail);

        Assert.Equal(
            request.BuildingId,
            result.BuildingId);

        Assert.Equal(
            "Test Region A",
            result.RegionName);

        Assert.Equal(
            "Test Site A",
            result.SiteName);

        Assert.Equal(
            "Test Building A",
            result.BuildingName);

        Assert.Equal(
            request.StartDateTime,
            result.StartDateTime);

        Assert.Equal(
            request.EndDateTime,
            result.EndDateTime);

        Assert.True(result.RequiresSink);

        Assert.False(result.RequiresClinicalCouch);

        Assert.Equal(
            request.AdditionalRequirements,
            result.AdditionalRequirements);

        Assert.Null(result.ProcessedAt);

        Assert.Null(result.ProcessedByName);
    }

    [Fact]
    public async Task CreateRequest_ValidBooking_PersistsToDatabase()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        var request =
            TestRequestData.CreateValidRequest();

        using var response = await client.PostAsJsonAsync(
            "/api/requests",
            request);

        Assert.Equal(
            HttpStatusCode.Created,
            response.StatusCode);

        var result = await response.Content
            .ReadFromJsonAsync<SpaceRequestDetailsDto>();

        Assert.NotNull(result);

        await using var scope =
            _factory.Services.CreateAsyncScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var savedRequest = await dbContext.SpaceRequests
            .Include(booking => booking.Requester)
            .SingleAsync();

        Assert.Equal(result.Id, savedRequest.Id);

        Assert.Equal(
            RequestStatus.Submitted,
            savedRequest.Status);

        Assert.Equal(
            TestData.RequesterEmail,
            savedRequest.Requester.Email);

        Assert.Equal(
            request.CostCode,
            savedRequest.CostCode);

        Assert.Equal(
            TestData.BuildingAId,
            savedRequest.BuildingId);

        Assert.Equal(
            request.StartDateTime!.Value.UtcDateTime,
            savedRequest.StartDateTime);

        Assert.Equal(
            request.EndDateTime!.Value.UtcDateTime,
            savedRequest.EndDateTime);

        Assert.True(savedRequest.RequiresSink);

        Assert.False(savedRequest.RequiresClinicalCouch);

        Assert.Equal(
            request.AdditionalRequirements,
            savedRequest.AdditionalRequirements);

        Assert.Null(savedRequest.ProcessedById);

        Assert.Null(savedRequest.ProcessedAt);

        Assert.NotEqual(Guid.Empty, savedRequest.Version);
    }

    [Fact]
    public async Task CreateRequest_ValidBooking_SetsAuditTimestamps()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        var beforeSubmission = DateTimeOffset.UtcNow;

        using var response = await client.PostAsJsonAsync(
            "/api/requests",
            TestRequestData.CreateValidRequest());

        var afterSubmission = DateTimeOffset.UtcNow;

        Assert.Equal(
            HttpStatusCode.Created,
            response.StatusCode);

        var result = await response.Content
            .ReadFromJsonAsync<SpaceRequestDetailsDto>();

        Assert.NotNull(result);

        Assert.InRange(
            result.CreatedAt,
            beforeSubmission,
            afterSubmission);

        Assert.InRange(
            result.TermsAcceptedAt,
            beforeSubmission,
            afterSubmission);

        Assert.Equal(
            result.CreatedAt,
            result.UpdatedAt);

        Assert.Null(result.ProcessedAt);
    }

    [Fact]
    public async Task CreateRequest_ReturnsValidLocationHeader()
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

        var created = await response.Content
            .ReadFromJsonAsync<SpaceRequestDetailsDto>();

        Assert.NotNull(created);

        Assert.NotNull(response.Headers.Location);

        using var detailsResponse = await client.GetAsync(
            response.Headers.Location);

        Assert.Equal(
            HttpStatusCode.OK,
            detailsResponse.StatusCode);

        var retrieved = await detailsResponse.Content
            .ReadFromJsonAsync<SpaceRequestDetailsDto>();

        Assert.NotNull(retrieved);

        Assert.Equal(created.Id, retrieved.Id);

        Assert.Equal(created.Status, retrieved.Status);
    }

    [Fact]
    public async Task CreateRequest_AppearsInRequesterDashboard()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var createResponse = await client.PostAsJsonAsync(
            "/api/requests",
            TestRequestData.CreateValidRequest());

        Assert.Equal(
            HttpStatusCode.Created,
            createResponse.StatusCode);

        var created = await createResponse.Content
            .ReadFromJsonAsync<SpaceRequestDetailsDto>();

        Assert.NotNull(created);

        using var listResponse =
            await client.GetAsync("/api/requests/me");

        Assert.Equal(
            HttpStatusCode.OK,
            listResponse.StatusCode);

        var requests = await listResponse.Content
            .ReadFromJsonAsync<List<SpaceRequestSummaryDto>>();

        Assert.NotNull(requests);

        var booking = Assert.Single(requests);

        Assert.Equal(created.Id, booking.Id);

        Assert.Equal("Submitted", booking.Status);

        Assert.Equal(
            "Test Building A",
            booking.BuildingName);
    }

    [Fact]
    public async Task CreateRequest_DoesNotGenerateDecisionNotification()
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

        var notificationFiles =
            Directory.Exists(_factory.OutboxPath)
                ? Directory.GetFiles(
                    _factory.OutboxPath,
                    "*.txt")
                : Array.Empty<string>();

        Assert.Empty(notificationFiles);
    }
}
