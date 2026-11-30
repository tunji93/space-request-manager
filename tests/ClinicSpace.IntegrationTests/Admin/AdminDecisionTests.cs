
using System.Net;
using System.Net.Http.Json;
using ClinicSpace.Api.Data;
using ClinicSpace.Api.DTOs.Admin;
using ClinicSpace.Api.DTOs.Requests;
using ClinicSpace.Api.Models.Enums;
using ClinicSpace.IntegrationTests.Infrastructure;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace ClinicSpace.IntegrationTests.Admin;

public sealed class AdminDecisionTests : IAsyncLifetime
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
    [InlineData("Accepted")]
    [InlineData("Rejected")]
    public async Task ProcessDecision_ValidDecision_ReturnsSuccess(
        string decision)
    {
        using var requesterClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        var booking =
            await CreateBookingAsync(requesterClient);

        var beforeDecision = DateTimeOffset.UtcNow;

        using var response = await adminClient.PatchAsJsonAsync(
            $"/api/admin/requests/{booking.Id}/decision",
            new { decision });

        var afterDecision = DateTimeOffset.UtcNow;

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var result = await response.Content
            .ReadFromJsonAsync<RequestDecisionResponseDto>();

        Assert.NotNull(result);

        Assert.Equal(booking.Id, result.Id);

        Assert.Equal(decision, result.Status);

        Assert.Equal(
            TestData.AdminName,
            result.ProcessedByName);

        Assert.InRange(
            result.ProcessedAt,
            beforeDecision,
            afterDecision);

        Assert.Equal(
            result.ProcessedAt,
            result.UpdatedAt);

        Assert.True(result.NotificationGenerated);
    }

    [Theory]
    [InlineData("Accepted", RequestStatus.Accepted)]
    [InlineData("Rejected", RequestStatus.Rejected)]
    public async Task ProcessDecision_ValidDecision_PersistsChanges(
        string decision,
        RequestStatus expectedStatus)
    {
        using var requesterClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        var booking =
            await CreateBookingAsync(requesterClient);

        await using var scope =
            _factory.Services.CreateAsyncScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var original = await dbContext.SpaceRequests
            .AsNoTracking()
            .SingleAsync(request => request.Id == booking.Id);

        using var response = await adminClient.PatchAsJsonAsync(
            $"/api/admin/requests/{booking.Id}/decision",
            new { decision });

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var updated = await dbContext.SpaceRequests
            .AsNoTracking()
            .Include(request => request.ProcessedBy)
            .SingleAsync(request => request.Id == booking.Id);

        Assert.Equal(expectedStatus, updated.Status);

        Assert.NotNull(updated.ProcessedBy);

        Assert.Equal(
            TestData.AdminEmail,
            updated.ProcessedBy.Email);

        Assert.NotNull(updated.ProcessedAt);

        Assert.Equal(
            updated.ProcessedAt.Value,
            updated.UpdatedAt);

        Assert.True(
            updated.UpdatedAt >= original.UpdatedAt);

        Assert.Equal(
            original.CreatedAt,
            updated.CreatedAt);

        Assert.Equal(
            original.TermsAcceptedAt,
            updated.TermsAcceptedAt);

        Assert.Equal(
            original.RequesterId,
            updated.RequesterId);

        Assert.Equal(
            original.BuildingId,
            updated.BuildingId);

        Assert.Equal(
            original.CostCode,
            updated.CostCode);

        Assert.Equal(
            original.StartDateTime,
            updated.StartDateTime);

        Assert.Equal(
            original.EndDateTime,
            updated.EndDateTime);

        Assert.NotEqual(
            original.Version,
            updated.Version);

        Assert.NotEqual(
            Guid.Empty,
            updated.Version);
    }

    [Theory]
    [InlineData("Accepted")]
    [InlineData("Rejected")]
    public async Task ProcessDecision_RequesterCanSeeUpdatedStatus(
        string decision)
    {
        using var requesterClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        var booking =
            await CreateBookingAsync(requesterClient);

        using var decisionResponse =
            await adminClient.PatchAsJsonAsync(
                $"/api/admin/requests/{booking.Id}/decision",
                new { decision });

        Assert.Equal(
            HttpStatusCode.OK,
            decisionResponse.StatusCode);

        using var listResponse =
            await requesterClient.GetAsync("/api/requests/me");

        Assert.Equal(
            HttpStatusCode.OK,
            listResponse.StatusCode);

        var requests = await listResponse.Content
            .ReadFromJsonAsync<List<SpaceRequestSummaryDto>>();

        Assert.NotNull(requests);

        var summary = Assert.Single(requests);

        Assert.Equal(booking.Id, summary.Id);

        Assert.Equal(decision, summary.Status);

        using var detailsResponse =
            await requesterClient.GetAsync(
                $"/api/requests/{booking.Id}");

        Assert.Equal(
            HttpStatusCode.OK,
            detailsResponse.StatusCode);

        var details = await detailsResponse.Content
            .ReadFromJsonAsync<SpaceRequestDetailsDto>();

        Assert.NotNull(details);

        Assert.Equal(decision, details.Status);

        Assert.Equal(
            TestData.AdminName,
            details.ProcessedByName);

        Assert.NotNull(details.ProcessedAt);
    }

    [Theory]
    [InlineData("Accepted")]
    [InlineData("Rejected")]
    public async Task ProcessDecision_AdminCanSeeUpdatedStatus(
        string decision)
    {
        using var requesterClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        var booking =
            await CreateBookingAsync(requesterClient);

        using var decisionResponse =
            await adminClient.PatchAsJsonAsync(
                $"/api/admin/requests/{booking.Id}/decision",
                new { decision });

        Assert.Equal(
            HttpStatusCode.OK,
            decisionResponse.StatusCode);

        using var listResponse =
            await adminClient.GetAsync("/api/admin/requests");

        Assert.Equal(
            HttpStatusCode.OK,
            listResponse.StatusCode);

        var requests = await listResponse.Content
            .ReadFromJsonAsync<List<AdminRequestSummaryDto>>();

        Assert.NotNull(requests);

        var summary = Assert.Single(requests);

        Assert.Equal(booking.Id, summary.Id);

        Assert.Equal(decision, summary.Status);

        Assert.Equal(
            TestData.AdminName,
            summary.ProcessedByName);

        Assert.NotNull(summary.ProcessedAt);

        using var detailsResponse =
            await adminClient.GetAsync(
                $"/api/admin/requests/{booking.Id}");

        Assert.Equal(
            HttpStatusCode.OK,
            detailsResponse.StatusCode);

        var details = await detailsResponse.Content
            .ReadFromJsonAsync<SpaceRequestDetailsDto>();

        Assert.NotNull(details);

        Assert.Equal(decision, details.Status);

        Assert.Equal(
            summary.ProcessedAt,
            details.ProcessedAt);
    }

    [Theory]
    [InlineData("Accepted", "Rejected")]
    [InlineData("Rejected", "Accepted")]
    [InlineData("Accepted", "Accepted")]
    [InlineData("Rejected", "Rejected")]
    public async Task ProcessDecision_AlreadyProcessed_ReturnsConflict(
        string initialDecision,
        string subsequentDecision)
    {
        using var requesterClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        var booking =
            await CreateBookingAsync(requesterClient);

        using var firstResponse =
            await adminClient.PatchAsJsonAsync(
                $"/api/admin/requests/{booking.Id}/decision",
                new { decision = initialDecision });

        Assert.Equal(
            HttpStatusCode.OK,
            firstResponse.StatusCode);

        await using var scope =
            _factory.Services.CreateAsyncScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var processed = await dbContext.SpaceRequests
            .AsNoTracking()
            .SingleAsync(request => request.Id == booking.Id);

        using var secondResponse =
            await adminClient.PatchAsJsonAsync(
                $"/api/admin/requests/{booking.Id}/decision",
                new { decision = subsequentDecision });

        Assert.Equal(
            HttpStatusCode.Conflict,
            secondResponse.StatusCode);

        var final = await dbContext.SpaceRequests
            .AsNoTracking()
            .SingleAsync(request => request.Id == booking.Id);

        Assert.Equal(
            initialDecision,
            final.Status.ToString());

        Assert.Equal(
            processed.Status,
            final.Status);

        Assert.Equal(
            processed.Version,
            final.Version);

        Assert.Equal(
            processed.ProcessedAt,
            final.ProcessedAt);

        Assert.Equal(
            processed.ProcessedById,
            final.ProcessedById);

        Assert.Equal(
            processed.UpdatedAt,
            final.UpdatedAt);

        // Repeated or reversed decisions must not
        // generate additional notifications.
        Assert.Single(
            Directory.GetFiles(
                _factory.OutboxPath,
                "*.txt"));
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
