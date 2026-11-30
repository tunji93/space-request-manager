
using ClinicSpace.Api.DTOs.Requests;

namespace ClinicSpace.IntegrationTests.Infrastructure;

public static class TestRequestData
{
    public static CreateSpaceRequestDto CreateValidRequest()
    {
        var startDateTime =
            DateTimeOffset.UtcNow.AddDays(7);

        return new CreateSpaceRequestDto
        {
            CostCode = "CC-TEST-001",

            BudgetHolderName = "Test Budget Holder",

            BudgetHolderEmail =
                "budgetholder@example.test",

            RegionId = TestData.RegionAId,

            SiteId = TestData.SiteAId,

            BuildingId = TestData.BuildingAId,

            StartDateTime = startDateTime,

            EndDateTime = startDateTime.AddHours(2),

            RequiresSink = true,

            RequiresClinicalCouch = false,

            AdditionalRequirements =
                "Test clinical space requirements.",

            TermsAccepted = true
        };
    }
}
