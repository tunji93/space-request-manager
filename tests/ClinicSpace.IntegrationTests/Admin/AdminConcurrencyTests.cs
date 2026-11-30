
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

public sealed class AdminConcurrencyTests : IAsyncLifetime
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
    [InlineData("Accepted", "Rejected")]
    [InlineData("Rejected", "Accepted")]
    [InlineData("Accepted", "Accepted")]
    [InlineData("Rejected", "Rejected")]
    public async Task ProcessDecision_ConcurrentRequests_OnlyOneSucceeds(
        string firstDecision,
        string secondDecision)
    {
        var booking = await CreateBookingAsync();

        using var firstAdminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        using var secondAdminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        await using var scope =
            _factory.Services.CreateAsyncScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var original = await dbContext.SpaceRequests
            .AsNoTracking()
            .SingleAsync(
                request => request.Id == booking.Id);

        var endpoint =
            $"/api/admin/requests/{booking.Id}/decision";

        // Start both requests before awaiting either.
        var firstTask = firstAdminClient.PatchAsJsonAsync(
            endpoint,
            new { decision = firstDecision });

        var secondTask = secondAdminClient.PatchAsJsonAsync(
            endpoint,
            new { decision = secondDecision });

        var responses = await Task.WhenAll(
            firstTask,
            secondTask);

        using var firstResponse = responses[0];

        using var secondResponse = responses[1];

        // Exactly one operation must succeed.
        var successfulResponse = Assert.Single(
            responses.Where(
                response =>
                    response.StatusCode == HttpStatusCode.OK));

        // Exactly one operation must be rejected.
        Assert.Single(
            responses.Where(
                response =>
                    response.StatusCode ==
                    HttpStatusCode.Conflict));

        var winningDecision =
            firstResponse.StatusCode == HttpStatusCode.OK
                ? firstDecision
                : secondDecision;

        var result = await successfulResponse.Content
            .ReadFromJsonAsync<RequestDecisionResponseDto>();

        Assert.NotNull(result);

        Assert.Equal(
            winningDecision,
            result.Status);

        Assert.True(result.NotificationGenerated);

        // Verify the final persisted state.
        var saved = await dbContext.SpaceRequests
            .AsNoTracking()
            .Include(request => request.ProcessedBy)
            .SingleAsync(
                request => request.Id == booking.Id);

        Assert.Equal(
            winningDecision,
            saved.Status.ToString());

        Assert.NotEqual(
            original.Version,
            saved.Version);

        Assert.Equal(
            original.CreatedAt,
            saved.CreatedAt);

        Assert.Equal(
            original.RequesterId,
            saved.RequesterId);

        Assert.NotNull(saved.ProcessedBy);

        Assert.Equal(
            TestData.AdminEmail,
            saved.ProcessedBy.Email);

        Assert.NotNull(saved.ProcessedAt);

        Assert.Equal(
            result.ProcessedAt.UtcDateTime,
            saved.ProcessedAt.Value);

        // Exactly one notification must exist.
        var notificationFile = Assert.Single(
            Directory.GetFiles(
                _factory.OutboxPath,
                "*.txt"));

        var notification =
            await File.ReadAllTextAsync(notificationFile);

        Assert.Contains(
            $"To: {TestData.RequesterEmail}",
            notification);

        Assert.Contains(
            $"#{booking.Id}",
            notification);

        Assert.Contains(
            winningDecision,
            notification,
            StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task SaveChanges_StaleConcurrencyToken_ThrowsConcurrencyException()
    {
        var booking = await CreateBookingAsync();

        await using var firstScope =
            _factory.Services.CreateAsyncScope();

        await using var secondScope =
            _factory.Services.CreateAsyncScope();

        var firstContext = firstScope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var secondContext = secondScope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        // Both contexts load the same original record.
        var firstBooking = await firstContext.SpaceRequests
            .SingleAsync(
                request => request.Id == booking.Id);

        var secondBooking = await secondContext.SpaceRequests
            .SingleAsync(
                request => request.Id == booking.Id);

        Assert.Equal(
            firstBooking.Version,
            secondBooking.Version);

        Assert.Equal(
            RequestStatus.Submitted,
            firstBooking.Status);

        Assert.Equal(
            RequestStatus.Submitted,
            secondBooking.Status);

        var administratorId = await firstContext.Users
            .Where(user =>
                user.Email == TestData.AdminEmail)
            .Select(user => user.Id)
            .SingleAsync();

        var originalVersion = firstBooking.Version;

        var firstTimestamp = DateTime.UtcNow;

        // First context processes the booking.
        firstBooking.Status = RequestStatus.Accepted;
        firstBooking.ProcessedById = administratorId;
        firstBooking.ProcessedAt = firstTimestamp;
        firstBooking.UpdatedAt = firstTimestamp;
        firstBooking.Version = Guid.NewGuid();

        await firstContext.SaveChangesAsync();

        var winningVersion = firstBooking.Version;

        Assert.NotEqual(
            originalVersion,
            winningVersion);

        // Second context still holds the stale version.
        var secondTimestamp = DateTime.UtcNow;

        secondBooking.Status = RequestStatus.Rejected;
        secondBooking.ProcessedById = administratorId;
        secondBooking.ProcessedAt = secondTimestamp;
        secondBooking.UpdatedAt = secondTimestamp;
        secondBooking.Version = Guid.NewGuid();

        await Assert.ThrowsAsync<DbUpdateConcurrencyException>(
            async () =>
            {
                await secondContext.SaveChangesAsync();
            });

        // Use a fresh context to verify persisted state.
        await using var verificationScope =
            _factory.Services.CreateAsyncScope();

        var verificationContext =
            verificationScope.ServiceProvider
                .GetRequiredService<ApplicationDbContext>();

        var saved = await verificationContext.SpaceRequests
            .AsNoTracking()
            .SingleAsync(
                request => request.Id == booking.Id);

        Assert.Equal(
            RequestStatus.Accepted,
            saved.Status);

        Assert.Equal(
            winningVersion,
            saved.Version);

        Assert.Equal(
            firstTimestamp,
            saved.ProcessedAt);

        Assert.Equal(
            firstTimestamp,
            saved.UpdatedAt);
    }

    private async Task<SpaceRequestDetailsDto>
        CreateBookingAsync()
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

        var booking = await response.Content
            .ReadFromJsonAsync<SpaceRequestDetailsDto>();

        Assert.NotNull(booking);

        return booking;
    }
}
