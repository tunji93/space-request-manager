
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using ClinicSpace.Api.Data;
using ClinicSpace.IntegrationTests.Infrastructure;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace ClinicSpace.IntegrationTests.Requests;

public sealed class BookingValidationTests : IAsyncLifetime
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
    [InlineData("costCode", "")]
    [InlineData("costCode", "   ")]
    [InlineData("budgetHolderName", "")]
    [InlineData("budgetHolderEmail", "invalid-email")]
    [InlineData("regionId", 0)]
    [InlineData("siteId", 0)]
    [InlineData("buildingId", 0)]
    [InlineData("requiresSink", null)]
    [InlineData("requiresClinicalCouch", null)]
    [InlineData("termsAccepted", null)]
    [InlineData("termsAccepted", false)]
    [InlineData("startDateTime", null)]
    [InlineData("endDateTime", null)]
    public async Task CreateRequest_InvalidField_ReturnsBadRequest(
        string field,
        object? invalidValue)
    {
        var payload = CreateValidPayload();

        payload[field] = invalidValue;

        await AssertRejectedAsync(payload, field);
    }

    [Theory]
    [InlineData("costCode", 51)]
    [InlineData("budgetHolderName", 151)]
    [InlineData("additionalRequirements", 2001)]
    public async Task CreateRequest_FieldExceedsMaximumLength_IsRejected(
        string field,
        int length)
    {
        var payload = CreateValidPayload();

        payload[field] = new string('A', length);

        await AssertRejectedAsync(payload, field);
    }

    [Fact]
    public async Task CreateRequest_StartDateInPast_IsRejected()
    {
        var payload = CreateValidPayload();

        payload["startDateTime"] =
            DateTimeOffset.UtcNow.AddDays(-1);

        await AssertRejectedAsync(
            payload,
            "startDateTime");
    }

    [Fact]
    public async Task CreateRequest_EndEqualsStart_IsRejected()
    {
        var payload = CreateValidPayload();

        payload["endDateTime"] =
            payload["startDateTime"];

        await AssertRejectedAsync(
            payload,
            "endDateTime");
    }

    [Fact]
    public async Task CreateRequest_EndBeforeStart_IsRejected()
    {
        var payload = CreateValidPayload();

        var startDateTime =
            DateTimeOffset.UtcNow.AddDays(7);

        payload["startDateTime"] = startDateTime;

        payload["endDateTime"] =
            startDateTime.AddHours(-1);

        await AssertRejectedAsync(
            payload,
            "endDateTime");
    }

    [Theory]
    [InlineData(
        TestData.RegionBId,
        TestData.SiteAId,
        TestData.BuildingAId)]
    [InlineData(
        TestData.RegionAId,
        TestData.SiteBId,
        TestData.BuildingAId)]
    [InlineData(
        TestData.RegionAId,
        TestData.SiteAId,
        TestData.BuildingCId)]
    [InlineData(
        99999,
        TestData.SiteAId,
        TestData.BuildingAId)]
    [InlineData(
        TestData.RegionAId,
        99999,
        TestData.BuildingAId)]
    [InlineData(
        TestData.RegionAId,
        TestData.SiteAId,
        99999)]
    public async Task CreateRequest_InvalidLocationHierarchy_IsRejected(
        int regionId,
        int siteId,
        int buildingId)
    {
        var payload = CreateValidPayload();

        payload["regionId"] = regionId;

        payload["siteId"] = siteId;

        payload["buildingId"] = buildingId;

        await AssertRejectedAsync(payload);
    }

    private static Dictionary<string, object?> CreateValidPayload()
    {
        var request =
            TestRequestData.CreateValidRequest();

        return new Dictionary<string, object?>
        {
            ["costCode"] = request.CostCode,

            ["budgetHolderName"] =
                request.BudgetHolderName,

            ["budgetHolderEmail"] =
                request.BudgetHolderEmail,

            ["regionId"] = request.RegionId,

            ["siteId"] = request.SiteId,

            ["buildingId"] = request.BuildingId,

            ["startDateTime"] = request.StartDateTime,

            ["endDateTime"] = request.EndDateTime,

            ["requiresSink"] = request.RequiresSink,

            ["requiresClinicalCouch"] =
                request.RequiresClinicalCouch,

            ["additionalRequirements"] =
                request.AdditionalRequirements,

            ["termsAccepted"] = request.TermsAccepted
        };
    }

    private async Task AssertRejectedAsync(
        Dictionary<string, object?> payload,
        string? expectedErrorField = null)
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var response = await client.PostAsJsonAsync(
            "/api/requests",
            payload);

        Assert.Equal(
            HttpStatusCode.BadRequest,
            response.StatusCode);

        var responseBody =
            await response.Content.ReadAsStringAsync();

        using var document =
            JsonDocument.Parse(responseBody);

        Assert.True(
            document.RootElement.TryGetProperty(
                "errors",
                out var errors));

        Assert.Equal(
            JsonValueKind.Object,
            errors.ValueKind);

        Assert.NotEmpty(
            errors.EnumerateObject().ToArray());

        if (expectedErrorField is not null)
        {
            Assert.Contains(
                errors.EnumerateObject().ToArray(),
                error => string.Equals(
                    error.Name,
                    expectedErrorField,
                    StringComparison.OrdinalIgnoreCase));
        }

        // Invalid requests must not modify the database.
        await using var scope =
            _factory.Services.CreateAsyncScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        Assert.Equal(
            0,
            await dbContext.SpaceRequests.CountAsync());

        // Invalid requests must not generate notifications.
        var notificationFiles =
            Directory.Exists(_factory.OutboxPath)
                ? Directory.GetFiles(
                    _factory.OutboxPath,
                    "*.txt")
                : Array.Empty<string>();

        Assert.Empty(notificationFiles);
    }
}
