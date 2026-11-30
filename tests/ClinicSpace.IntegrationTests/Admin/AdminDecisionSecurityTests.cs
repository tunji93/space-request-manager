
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

public sealed class AdminDecisionSecurityTests : IAsyncLifetime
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
    [InlineData("Submitted")]
    [InlineData("Pending")]
    [InlineData("Cancelled")]
    [InlineData("accepted")]
    [InlineData("rejected")]
    [InlineData("")]
    [InlineData(" ")]
    [InlineData(null)]
    public async Task ProcessDecision_InvalidDecision_ReturnsBadRequest(
        string? decision)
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
            HttpStatusCode.BadRequest,
            response.StatusCode);

        await AssertBookingUnchangedAsync(booking);
    }

    [Fact]
    public async Task ProcessDecision_MissingDecision_ReturnsBadRequest()
    {
        var booking = await CreateBookingAsync();

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        using var response = await adminClient.PatchAsJsonAsync(
            $"/api/admin/requests/{booking.Id}/decision",
            new Dictionary<string, object>());

        Assert.Equal(
            HttpStatusCode.BadRequest,
            response.StatusCode);

        await AssertBookingUnchangedAsync(booking);
    }

    [Theory]
    [InlineData(99999)]
    [InlineData(0)]
    [InlineData(-1)]
    public async Task ProcessDecision_NonexistentBooking_ReturnsNotFound(
        int requestId)
    {
        var booking = await CreateBookingAsync();

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        using var response = await adminClient.PatchAsJsonAsync(
            $"/api/admin/requests/{requestId}/decision",
            new { decision = "Accepted" });

        Assert.Equal(
            HttpStatusCode.NotFound,
            response.StatusCode);

        await AssertBookingUnchangedAsync(booking);
    }

    [Fact]
    public async Task ProcessDecision_AnonymousUser_ReturnsUnauthorized()
    {
        var booking = await CreateBookingAsync();

        using var client =
            TestAuthClient.CreateAnonymousClient(_factory);

        await TestAuthClient.RefreshCsrfTokenAsync(client);

        using var response = await client.PatchAsJsonAsync(
            $"/api/admin/requests/{booking.Id}/decision",
            new { decision = "Accepted" });

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            response.StatusCode);

        await AssertBookingUnchangedAsync(booking);
    }

    [Theory]
    [InlineData(TestData.RequesterEmail)]
    [InlineData(TestData.SecondRequesterEmail)]
    public async Task ProcessDecision_Requester_ReturnsForbidden(
        string email)
    {
        var booking = await CreateBookingAsync();

        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                email);

        using var response = await client.PatchAsJsonAsync(
            $"/api/admin/requests/{booking.Id}/decision",
            new { decision = "Accepted" });

        Assert.Equal(
            HttpStatusCode.Forbidden,
            response.StatusCode);

        await AssertBookingUnchangedAsync(booking);
    }

    [Fact]
    public async Task ProcessDecision_MissingCsrfToken_ReturnsBadRequest()
    {
        var booking = await CreateBookingAsync();

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        TestAuthClient.RemoveCsrfToken(adminClient);

        using var response = await adminClient.PatchAsJsonAsync(
            $"/api/admin/requests/{booking.Id}/decision",
            new { decision = "Accepted" });

        Assert.Equal(
            HttpStatusCode.BadRequest,
            response.StatusCode);

        await AssertBookingUnchangedAsync(booking);
    }

    [Fact]
    public async Task ProcessDecision_InvalidCsrfToken_ReturnsBadRequest()
    {
        var booking = await CreateBookingAsync();

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        TestAuthClient.RemoveCsrfToken(adminClient);

        adminClient.DefaultRequestHeaders.Add(
            "X-CSRF-TOKEN",
            "invalid-csrf-token");

        using var response = await adminClient.PatchAsJsonAsync(
            $"/api/admin/requests/{booking.Id}/decision",
            new { decision = "Rejected" });

        Assert.Equal(
            HttpStatusCode.BadRequest,
            response.StatusCode);

        await AssertBookingUnchangedAsync(booking);
    }

    [Fact]
    public async Task ProcessDecision_OverpostedProperties_CannotOverrideServerValues()
    {
        var booking = await CreateBookingAsync();

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        await using var scope =
            _factory.Services.CreateAsyncScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var requesterId = await dbContext.Users
            .Where(user =>
                user.Email == TestData.RequesterEmail)
            .Select(user => user.Id)
            .SingleAsync();

        var administratorId = await dbContext.Users
            .Where(user =>
                user.Email == TestData.AdminEmail)
            .Select(user => user.Id)
            .SingleAsync();

        var forgedTimestamp =
            DateTimeOffset.UtcNow.AddYears(-1);

        var forgedVersion = Guid.NewGuid();

        var payload = new
        {
            Decision = "Accepted",
            Status = "Rejected",
            Id = 99999,
            ProcessedById = requesterId,
            ProcessedByName = "Forged Administrator",
            ProcessedAt = forgedTimestamp,
            UpdatedAt = forgedTimestamp,
            CreatedAt = forgedTimestamp,
            CostCode = "FORGED-COST-CODE",
            BuildingId = TestData.BuildingCId,
            Version = forgedVersion
        };

        var beforeDecision = DateTimeOffset.UtcNow;

        using var response = await adminClient.PatchAsJsonAsync(
            $"/api/admin/requests/{booking.Id}/decision",
            payload);

        var afterDecision = DateTimeOffset.UtcNow;

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var result = await response.Content
            .ReadFromJsonAsync<RequestDecisionResponseDto>();

        Assert.NotNull(result);

        Assert.Equal(booking.Id, result.Id);

        Assert.Equal("Accepted", result.Status);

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

        var saved = await dbContext.SpaceRequests
            .AsNoTracking()
            .SingleAsync();

        Assert.Equal(booking.Id, saved.Id);

        Assert.Equal(
            RequestStatus.Accepted,
            saved.Status);

        Assert.Equal(
            administratorId,
            saved.ProcessedById);

        Assert.Equal(
            requesterId,
            saved.RequesterId);

        Assert.Equal(
            booking.CostCode,
            saved.CostCode);

        Assert.Equal(
            booking.BuildingId,
            saved.BuildingId);

        Assert.Equal(
            booking.CreatedAt.UtcDateTime,
            saved.CreatedAt);

        Assert.NotEqual(
            forgedVersion,
            saved.Version);

        Assert.True(result.NotificationGenerated);

        Assert.Single(
            Directory.GetFiles(
                _factory.OutboxPath,
                "*.txt"));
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

    private async Task AssertBookingUnchangedAsync(
        SpaceRequestDetailsDto original)
    {
        await using var scope =
            _factory.Services.CreateAsyncScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var booking = await dbContext.SpaceRequests
            .AsNoTracking()
            .SingleAsync();

        Assert.Equal(original.Id, booking.Id);

        Assert.Equal(
            RequestStatus.Submitted,
            booking.Status);

        Assert.Null(booking.ProcessedById);

        Assert.Null(booking.ProcessedAt);

        Assert.Equal(
            original.CreatedAt.UtcDateTime,
            booking.CreatedAt);

        Assert.Equal(
            original.UpdatedAt.UtcDateTime,
            booking.UpdatedAt);

        Assert.Equal(
            original.CostCode,
            booking.CostCode);

        Assert.Equal(
            original.BuildingId,
            booking.BuildingId);

        var notifications =
            Directory.Exists(_factory.OutboxPath)
                ? Directory.GetFiles(
                    _factory.OutboxPath,
                    "*.txt")
                : Array.Empty<string>();

        Assert.Empty(notifications);
    }
}
