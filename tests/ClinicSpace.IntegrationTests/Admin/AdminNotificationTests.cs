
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

public sealed class AdminNotificationTests : IAsyncLifetime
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
    public async Task ProcessDecision_GeneratesNotificationFile(
        string decision)
    {
        var booking = await CreateBookingAsync();

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        using var response = await adminClient.PatchAsJsonAsync(
            $"/api/admin/requests/{booking.Id}/decision",
            new { decision });

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var result = await response.Content
            .ReadFromJsonAsync<RequestDecisionResponseDto>();

        Assert.NotNull(result);

        Assert.True(result.NotificationGenerated);

        var file = Assert.Single(GetNotificationFiles());

        Assert.True(File.Exists(file));

        Assert.True(new FileInfo(file).Length > 0);
    }

    [Theory]
    [InlineData("Accepted")]
    [InlineData("Rejected")]
    public async Task ProcessDecision_NotificationContainsCorrectInformation(
        string decision)
    {
        var booking = await CreateBookingAsync();

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        using var response = await adminClient.PatchAsJsonAsync(
            $"/api/admin/requests/{booking.Id}/decision",
            new { decision });

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var file = Assert.Single(GetNotificationFiles());

        var content = await File.ReadAllTextAsync(file);

        Assert.Contains(
            "SIMULATED EMAIL NOTIFICATION",
            content);

        Assert.Contains(
            $"To: {TestData.RequesterEmail}",
            content);

        Assert.Contains("Subject:", content);

        Assert.Contains(
            $"#{booking.Id}",
            content);

        Assert.Contains(
            decision,
            content,
            StringComparison.OrdinalIgnoreCase);

        Assert.Contains(
            TestData.RequesterName,
            content);

        Assert.Contains(
            booking.RegionName,
            content);

        Assert.Contains(
            booking.SiteName,
            content);

        Assert.Contains(
            booking.BuildingName,
            content);

        Assert.Contains(
            booking.StartDateTime.UtcDateTime
                .ToString("dd MMM yyyy HH:mm"),
            content);

        Assert.Contains(
            booking.EndDateTime.UtcDateTime
                .ToString("dd MMM yyyy HH:mm"),
            content);

        Assert.DoesNotContain(
            TestData.Password,
            content);
    }

    [Fact]
    public async Task ProcessDecision_NotificationTargetsCorrectRequester()
    {
        var firstBooking = await CreateBookingAsync(
            TestData.RequesterEmail);

        var secondBooking = await CreateBookingAsync(
            TestData.SecondRequesterEmail);

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        using var response = await adminClient.PatchAsJsonAsync(
            $"/api/admin/requests/{secondBooking.Id}/decision",
            new { decision = "Accepted" });

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var file = Assert.Single(GetNotificationFiles());

        var content = await File.ReadAllTextAsync(file);

        Assert.Contains(
            $"To: {TestData.SecondRequesterEmail}",
            content);

        Assert.Contains(
            TestData.SecondRequesterName,
            content);

        Assert.Contains(
            $"#{secondBooking.Id}",
            content);

        Assert.DoesNotContain(
            $"To: {TestData.RequesterEmail}",
            content);

        Assert.DoesNotContain(
            $"To: {TestData.AdminEmail}",
            content);

        await using var scope =
            _factory.Services.CreateAsyncScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var unchangedBooking = await dbContext.SpaceRequests
            .AsNoTracking()
            .SingleAsync(
                request => request.Id == firstBooking.Id);

        Assert.Equal(
            RequestStatus.Submitted,
            unchangedBooking.Status);
    }

    [Fact]
    public async Task ProcessDecision_MultipleBookings_GenerateSeparateNotifications()
    {
        var firstBooking = await CreateBookingAsync();

        var secondBooking = await CreateBookingAsync();

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        using var firstResponse =
            await adminClient.PatchAsJsonAsync(
                $"/api/admin/requests/{firstBooking.Id}/decision",
                new { decision = "Accepted" });

        using var secondResponse =
            await adminClient.PatchAsJsonAsync(
                $"/api/admin/requests/{secondBooking.Id}/decision",
                new { decision = "Rejected" });

        Assert.Equal(
            HttpStatusCode.OK,
            firstResponse.StatusCode);

        Assert.Equal(
            HttpStatusCode.OK,
            secondResponse.StatusCode);

        var files = GetNotificationFiles();

        Assert.Equal(2, files.Length);

        var contents = await Task.WhenAll(
            files.Select(
                file => File.ReadAllTextAsync(file)));

        Assert.Contains(
            contents,
            content =>
                content.Contains($"#{firstBooking.Id}") &&
                content.Contains(
                    "Accepted",
                    StringComparison.OrdinalIgnoreCase));

        Assert.Contains(
            contents,
            content =>
                content.Contains($"#{secondBooking.Id}") &&
                content.Contains(
                    "Rejected",
                    StringComparison.OrdinalIgnoreCase));
    }

    [Theory]
    [InlineData("Accepted", RequestStatus.Accepted)]
    [InlineData("Rejected", RequestStatus.Rejected)]
    public async Task ProcessDecision_NotificationFailure_PreservesDecision(
        string decision,
        RequestStatus expectedStatus)
    {
        var booking = await CreateBookingAsync();

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        // Create a regular file where the notification
        // service expects a directory.
        Directory.CreateDirectory(
            Path.GetDirectoryName(_factory.OutboxPath)!);

        Assert.False(
            Directory.Exists(_factory.OutboxPath));

        await File.WriteAllTextAsync(
            _factory.OutboxPath,
            "Simulated notification storage failure.");

        using var response = await adminClient.PatchAsJsonAsync(
            $"/api/admin/requests/{booking.Id}/decision",
            new { decision });

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var result = await response.Content
            .ReadFromJsonAsync<RequestDecisionResponseDto>();

        Assert.NotNull(result);

        Assert.Equal(decision, result.Status);

        Assert.False(result.NotificationGenerated);

        Assert.Equal(
            TestData.AdminName,
            result.ProcessedByName);

        await using var scope =
            _factory.Services.CreateAsyncScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var saved = await dbContext.SpaceRequests
            .AsNoTracking()
            .Include(request => request.ProcessedBy)
            .SingleAsync(
                request => request.Id == booking.Id);

        Assert.Equal(expectedStatus, saved.Status);

        Assert.NotNull(saved.ProcessedAt);

        Assert.NotNull(saved.ProcessedBy);

        Assert.Equal(
            TestData.AdminEmail,
            saved.ProcessedBy.Email);

        Assert.Empty(GetNotificationFiles());

        Assert.True(File.Exists(_factory.OutboxPath));

        // The requester must still see the decision.
        using var requesterClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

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

        // Notification failure must not permit the
        // administrator to process the booking again.
        using var repeatedResponse =
            await adminClient.PatchAsJsonAsync(
                $"/api/admin/requests/{booking.Id}/decision",
                new { decision });

        Assert.Equal(
            HttpStatusCode.Conflict,
            repeatedResponse.StatusCode);
    }

    private async Task<SpaceRequestDetailsDto>
        CreateBookingAsync(
            string email = TestData.RequesterEmail)
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                email);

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

    private string[] GetNotificationFiles()
    {
        return Directory.Exists(_factory.OutboxPath)
            ? Directory.GetFiles(
                _factory.OutboxPath,
                "*.txt")
            : Array.Empty<string>();
    }
}
