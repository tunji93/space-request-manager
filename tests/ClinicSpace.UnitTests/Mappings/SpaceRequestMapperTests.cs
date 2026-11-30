
using ClinicSpace.Api.Mappings;
using ClinicSpace.Api.Models.Entities;
using ClinicSpace.Api.Models.Enums;

namespace ClinicSpace.UnitTests.Mappings;

public sealed class SpaceRequestMapperTests
{
    [Fact]
    public void ToDetailsDto_MapsRequesterInformation()
    {
        var request = CreateRequest();

        var result = SpaceRequestMapper.ToDetailsDto(request);

        Assert.Equal(request.Id, result.Id);

        Assert.Equal(
            request.Requester.FullName,
            result.RequesterName);

        Assert.Equal(
            request.Requester.Email,
            result.RequesterEmail);
    }

    [Fact]
    public void ToDetailsDto_MissingRequesterEmail_ReturnsEmptyString()
    {
        var request = CreateRequest();

        request.Requester.Email = null;

        var result = SpaceRequestMapper.ToDetailsDto(request);

        Assert.Equal(string.Empty, result.RequesterEmail);
    }

    [Fact]
    public void ToDetailsDto_MapsBudgetInformation()
    {
        var request = CreateRequest();

        var result = SpaceRequestMapper.ToDetailsDto(request);

        Assert.Equal(
            request.CostCode,
            result.CostCode);

        Assert.Equal(
            request.BudgetHolderName,
            result.BudgetHolderName);

        Assert.Equal(
            request.BudgetHolderEmail,
            result.BudgetHolderEmail);
    }

    [Fact]
    public void ToDetailsDto_MapsLocationHierarchy()
    {
        var request = CreateRequest();

        var result = SpaceRequestMapper.ToDetailsDto(request);

        Assert.Equal(1, result.RegionId);
        Assert.Equal("Test Region", result.RegionName);

        Assert.Equal(2, result.SiteId);
        Assert.Equal("Test Site", result.SiteName);

        Assert.Equal(3, result.BuildingId);
        Assert.Equal("Test Building", result.BuildingName);
    }

    [Theory]
    [InlineData(true, true)]
    [InlineData(true, false)]
    [InlineData(false, true)]
    [InlineData(false, false)]
    public void ToDetailsDto_MapsClinicalRequirements(
        bool requiresSink,
        bool requiresClinicalCouch)
    {
        var request = CreateRequest();

        request.RequiresSink = requiresSink;
        request.RequiresClinicalCouch = requiresClinicalCouch;

        var result = SpaceRequestMapper.ToDetailsDto(request);

        Assert.Equal(
            requiresSink,
            result.RequiresSink);

        Assert.Equal(
            requiresClinicalCouch,
            result.RequiresClinicalCouch);

        Assert.Equal(
            request.AdditionalRequirements,
            result.AdditionalRequirements);
    }

    [Fact]
    public void ToDetailsDto_MissingAdditionalRequirements_PreservesNull()
    {
        var request = CreateRequest();

        request.AdditionalRequirements = null;

        var result = SpaceRequestMapper.ToDetailsDto(request);

        Assert.Null(result.AdditionalRequirements);
    }

    [Theory]
    [InlineData(RequestStatus.Submitted, "Submitted")]
    [InlineData(RequestStatus.Accepted, "Accepted")]
    [InlineData(RequestStatus.Rejected, "Rejected")]
    public void ToDetailsDto_MapsStatus(
        RequestStatus status,
        string expectedStatus)
    {
        var request = CreateRequest();

        request.Status = status;

        var result = SpaceRequestMapper.ToDetailsDto(request);

        Assert.Equal(expectedStatus, result.Status);
    }

    [Fact]
    public void ToDetailsDto_MapsBookingAndAuditTimestampsAsUtc()
    {
        var request = CreateRequest();

        var result = SpaceRequestMapper.ToDetailsDto(request);

        AssertUtcTimestamp(
            request.StartDateTime,
            result.StartDateTime);

        AssertUtcTimestamp(
            request.EndDateTime,
            result.EndDateTime);

        AssertUtcTimestamp(
            request.TermsAcceptedAt,
            result.TermsAcceptedAt);

        AssertUtcTimestamp(
            request.CreatedAt,
            result.CreatedAt);

        AssertUtcTimestamp(
            request.UpdatedAt,
            result.UpdatedAt);
    }

    [Fact]
    public void ToDetailsDto_SubmittedRequest_HasNoDecisionInformation()
    {
        var request = CreateRequest();

        var result = SpaceRequestMapper.ToDetailsDto(request);

        Assert.Equal("Submitted", result.Status);

        Assert.Null(result.ProcessedAt);

        Assert.Null(result.ProcessedByName);
    }

    [Theory]
    [InlineData(RequestStatus.Accepted)]
    [InlineData(RequestStatus.Rejected)]
    public void ToDetailsDto_ProcessedRequest_MapsDecisionInformation(
        RequestStatus status)
    {
        var request = CreateRequest();

        request.Status = status;

        request.ProcessedById = "admin-1";

        request.ProcessedBy = new ApplicationUser
        {
            Id = "admin-1",
            FullName = "Test Administrator",
            Email = "admin@example.test"
        };

        request.ProcessedAt = new DateTime(
            2026, 12, 1, 10, 30, 0,
            DateTimeKind.Unspecified);

        request.UpdatedAt = request.ProcessedAt.Value;

        var result = SpaceRequestMapper.ToDetailsDto(request);

        Assert.Equal(status.ToString(), result.Status);

        Assert.Equal(
            "Test Administrator",
            result.ProcessedByName);

        Assert.NotNull(result.ProcessedAt);

        AssertUtcTimestamp(
            request.ProcessedAt.Value,
            result.ProcessedAt.Value);
    }

    [Theory]
    [InlineData(DateTimeKind.Utc)]
    [InlineData(DateTimeKind.Unspecified)]
    public void ToUtcOffset_StoredUtcTimestamp_PreservesClockTime(
        DateTimeKind kind)
    {
        var value = new DateTime(
            2026, 7, 15, 14, 30, 45, kind);

        var result = SpaceRequestMapper.ToUtcOffset(value);

        AssertUtcTimestamp(value, result);
    }

    [Fact]
    public void ToUtcOffset_PreservesSubsecondPrecision()
    {
        var value = new DateTime(
            2026, 7, 15, 14, 30, 45,
            DateTimeKind.Unspecified)
            .AddTicks(1234567);

        var result = SpaceRequestMapper.ToUtcOffset(value);

        Assert.Equal(value.Ticks, result.Ticks);

        Assert.Equal(TimeSpan.Zero, result.Offset);
    }

    private static void AssertUtcTimestamp(
        DateTime expected,
        DateTimeOffset actual)
    {
        Assert.Equal(TimeSpan.Zero, actual.Offset);

        Assert.Equal(expected.Ticks, actual.Ticks);

        Assert.Equal(
            DateTimeKind.Utc,
            actual.UtcDateTime.Kind);
    }

    private static SpaceRequest CreateRequest()
    {
        var region = new Region
        {
            Id = 1,
            Name = "Test Region"
        };

        var site = new Site
        {
            Id = 2,
            Name = "Test Site",
            RegionId = region.Id,
            Region = region
        };

        var building = new Building
        {
            Id = 3,
            Name = "Test Building",
            SiteId = site.Id,
            Site = site
        };

        var requester = new ApplicationUser
        {
            Id = "requester-1",
            FullName = "Test Requester",
            Email = "requester@example.test"
        };

        var createdAt = new DateTime(
            2026, 11, 30, 9, 0, 0,
            DateTimeKind.Unspecified);

        var startDateTime = new DateTime(
            2026, 12, 7, 10, 0, 0,
            DateTimeKind.Unspecified);

        return new SpaceRequest
        {
            Id = 100,

            RequesterId = requester.Id,
            Requester = requester,

            BuildingId = building.Id,
            Building = building,

            CostCode = "CC-TEST-001",

            BudgetHolderName = "Test Budget Holder",

            BudgetHolderEmail =
                "budgetholder@example.test",

            StartDateTime = startDateTime,

            EndDateTime = startDateTime.AddHours(2),

            RequiresSink = true,

            RequiresClinicalCouch = false,

            AdditionalRequirements =
                "Accessible clinical space required.",

            Status = RequestStatus.Submitted,

            TermsAcceptedAt = createdAt,

            CreatedAt = createdAt,

            UpdatedAt = createdAt,

            ProcessedAt = null,

            ProcessedById = null,

            ProcessedBy = null,

            Version = Guid.NewGuid()
        };
    }
}
