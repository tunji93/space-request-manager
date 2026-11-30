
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

public sealed class BookingSecurityTests : IAsyncLifetime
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
    public async Task CreateRequest_AnonymousUser_ReturnsUnauthorized()
    {
        using var client =
            TestAuthClient.CreateAnonymousClient(_factory);

        await TestAuthClient.RefreshCsrfTokenAsync(client);

        using var response = await client.PostAsJsonAsync(
            "/api/requests",
            TestRequestData.CreateValidRequest());

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            response.StatusCode);

        await AssertNoBookingsAsync();
    }

    [Fact]
    public async Task CreateRequest_Administrator_ReturnsForbidden()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        using var response = await client.PostAsJsonAsync(
            "/api/requests",
            TestRequestData.CreateValidRequest());

        Assert.Equal(
            HttpStatusCode.Forbidden,
            response.StatusCode);

        await AssertNoBookingsAsync();
    }

    [Fact]
    public async Task CreateRequest_MissingCsrfToken_ReturnsBadRequest()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        TestAuthClient.RemoveCsrfToken(client);

        using var response = await client.PostAsJsonAsync(
            "/api/requests",
            TestRequestData.CreateValidRequest());

        Assert.Equal(
            HttpStatusCode.BadRequest,
            response.StatusCode);

        await AssertNoBookingsAsync();
    }

    [Fact]
    public async Task CreateRequest_InvalidCsrfToken_ReturnsBadRequest()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        TestAuthClient.RemoveCsrfToken(client);

        client.DefaultRequestHeaders.Add(
            "X-CSRF-TOKEN",
            "invalid-csrf-token");

        using var response = await client.PostAsJsonAsync(
            "/api/requests",
            TestRequestData.CreateValidRequest());

        Assert.Equal(
            HttpStatusCode.BadRequest,
            response.StatusCode);

        await AssertNoBookingsAsync();
    }

    [Theory]
    [InlineData("/api/requests/me")]
    [InlineData("/api/requests/1")]
    public async Task GetRequest_AnonymousUser_ReturnsUnauthorized(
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

    [Theory]
    [InlineData("/api/requests/me")]
    [InlineData("/api/requests/1")]
    public async Task GetRequest_Administrator_ReturnsForbidden(
        string endpoint)
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        using var response =
            await client.GetAsync(endpoint);

        Assert.Equal(
            HttpStatusCode.Forbidden,
            response.StatusCode);
    }

    [Fact]
    public async Task CreateRequest_OverpostedProperties_CannotOverrideServerValues()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        await using var scope =
            _factory.Services.CreateAsyncScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var otherRequesterId = await dbContext.Users
            .Where(user =>
                user.Email == TestData.SecondRequesterEmail)
            .Select(user => user.Id)
            .SingleAsync();

        var administratorId = await dbContext.Users
            .Where(user =>
                user.Email == TestData.AdminEmail)
            .Select(user => user.Id)
            .SingleAsync();

        var request =
            TestRequestData.CreateValidRequest();

        var forgedTimestamp =
            DateTimeOffset.UtcNow.AddYears(-1);

        var forgedVersion = Guid.NewGuid();

        // Include legitimate fields alongside properties
        // that must remain under server control.
        var payload = new
        {
            request.CostCode,
            request.BudgetHolderName,
            request.BudgetHolderEmail,
            request.RegionId,
            request.SiteId,
            request.BuildingId,
            request.StartDateTime,
            request.EndDateTime,
            request.RequiresSink,
            request.RequiresClinicalCouch,
            request.AdditionalRequirements,
            request.TermsAccepted,

            Id = 99999,
            RequesterId = otherRequesterId,
            RequesterName = "Forged Requester",
            RequesterEmail = TestData.SecondRequesterEmail,
            Status = "Accepted",
            ProcessedById = administratorId,
            ProcessedAt = forgedTimestamp,
            CreatedAt = forgedTimestamp,
            UpdatedAt = forgedTimestamp,
            TermsAcceptedAt = forgedTimestamp,
            Version = forgedVersion
        };

        var beforeSubmission = DateTimeOffset.UtcNow;

        using var response = await client.PostAsJsonAsync(
            "/api/requests",
            payload);

        var afterSubmission = DateTimeOffset.UtcNow;

        Assert.Equal(
            HttpStatusCode.Created,
            response.StatusCode);

        var result = await response.Content
            .ReadFromJsonAsync<SpaceRequestDetailsDto>();

        Assert.NotNull(result);

        // Verify the API response.
        Assert.NotEqual(99999, result.Id);

        Assert.Equal("Submitted", result.Status);

        Assert.Equal(
            TestData.RequesterName,
            result.RequesterName);

        Assert.Equal(
            TestData.RequesterEmail,
            result.RequesterEmail);

        Assert.Null(result.ProcessedAt);

        Assert.Null(result.ProcessedByName);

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

        // Verify the actual persisted record.
        var savedRequest = await dbContext.SpaceRequests
            .AsNoTracking()
            .Include(booking => booking.Requester)
            .SingleAsync();

        Assert.Equal(result.Id, savedRequest.Id);

        Assert.Equal(
            RequestStatus.Submitted,
            savedRequest.Status);

        Assert.NotEqual(
            otherRequesterId,
            savedRequest.RequesterId);

        Assert.Equal(
            TestData.RequesterEmail,
            savedRequest.Requester.Email);

        Assert.Null(savedRequest.ProcessedById);

        Assert.Null(savedRequest.ProcessedAt);

        Assert.NotEqual(
            forgedVersion,
            savedRequest.Version);

        Assert.NotEqual(
            Guid.Empty,
            savedRequest.Version);

        AssertNoNotifications();
    }

    private async Task AssertNoBookingsAsync()
    {
        await using var scope =
            _factory.Services.CreateAsyncScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        Assert.Equal(
            0,
            await dbContext.SpaceRequests.CountAsync());

        AssertNoNotifications();
    }

    private void AssertNoNotifications()
    {
        var files = Directory.Exists(_factory.OutboxPath)
            ? Directory.GetFiles(
                _factory.OutboxPath,
                "*.txt")
            : Array.Empty<string>();

        Assert.Empty(files);
    }
}
