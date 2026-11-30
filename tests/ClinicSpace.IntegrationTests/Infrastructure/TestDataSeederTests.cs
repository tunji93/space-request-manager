
using ClinicSpace.Api.Data;
using ClinicSpace.Api.Models.Constants;
using ClinicSpace.Api.Models.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace ClinicSpace.IntegrationTests.Infrastructure;

public sealed class TestDataSeederTests
{
    [Fact]
    public async Task SeedAsync_CreatesExpectedRecords()
    {
        // Arrange
        await using var factory =
            new ClinicSpaceWebApplicationFactory();

        await factory.InitialiseDatabaseAsync();

        // Act
        await TestDataSeeder.SeedAsync(factory.Services);

        // Assert
        await using var scope =
            factory.Services.CreateAsyncScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        Assert.Equal(3, await dbContext.Users.CountAsync());
        Assert.Equal(2, await dbContext.Roles.CountAsync());
        Assert.Equal(3, await dbContext.UserRoles.CountAsync());

        Assert.Equal(2, await dbContext.Regions.CountAsync());
        Assert.Equal(2, await dbContext.Sites.CountAsync());
        Assert.Equal(3, await dbContext.Buildings.CountAsync());

        Assert.Empty(await dbContext.SpaceRequests.ToListAsync());
    }

    [Theory]
    [InlineData(
        TestData.RequesterEmail,
        ApplicationRoles.Requester)]
    [InlineData(
        TestData.SecondRequesterEmail,
        ApplicationRoles.Requester)]
    [InlineData(
        TestData.AdminEmail,
        ApplicationRoles.Admin)]
    public async Task SeedAsync_AssignsCorrectUserRole(
        string email,
        string expectedRole)
    {
        await using var factory =
            new ClinicSpaceWebApplicationFactory();

        await factory.InitialiseDatabaseAsync();

        await TestDataSeeder.SeedAsync(factory.Services);

        await using var scope =
            factory.Services.CreateAsyncScope();

        var userManager = scope.ServiceProvider
            .GetRequiredService<UserManager<ApplicationUser>>();

        var user = await userManager.FindByEmailAsync(email);

        Assert.NotNull(user);

        var roles = await userManager.GetRolesAsync(user);

        Assert.Single(roles);
        Assert.Contains(expectedRole, roles);
    }

    [Theory]
    [InlineData(TestData.RequesterEmail)]
    [InlineData(TestData.SecondRequesterEmail)]
    [InlineData(TestData.AdminEmail)]
    public async Task SeedAsync_CreatesValidHashedPasswords(
        string email)
    {
        await using var factory =
            new ClinicSpaceWebApplicationFactory();

        await factory.InitialiseDatabaseAsync();

        await TestDataSeeder.SeedAsync(factory.Services);

        await using var scope =
            factory.Services.CreateAsyncScope();

        var userManager = scope.ServiceProvider
            .GetRequiredService<UserManager<ApplicationUser>>();

        var user = await userManager.FindByEmailAsync(email);

        Assert.NotNull(user);

        Assert.False(
            string.IsNullOrWhiteSpace(user.PasswordHash));

        Assert.NotEqual(
            TestData.Password,
            user.PasswordHash);

        Assert.True(
            await userManager.CheckPasswordAsync(
                user,
                TestData.Password));

        Assert.False(
            await userManager.CheckPasswordAsync(
                user,
                "IncorrectPassword123!"));
    }

    [Fact]
    public async Task SeedAsync_CreatesValidLocationHierarchy()
    {
        await using var factory =
            new ClinicSpaceWebApplicationFactory();

        await factory.InitialiseDatabaseAsync();

        await TestDataSeeder.SeedAsync(factory.Services);

        await using var scope =
            factory.Services.CreateAsyncScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var buildings = await dbContext.Buildings
            .Include(building => building.Site)
            .ThenInclude(site => site.Region)
            .OrderBy(building => building.Id)
            .ToListAsync();

        Assert.Collection(
            buildings,
            building =>
            {
                Assert.Equal(
                    TestData.BuildingAId, building.Id);

                Assert.Equal(
                    TestData.SiteAId, building.SiteId);

                Assert.Equal(
                    TestData.RegionAId, building.Site.RegionId);
            },
            building =>
            {
                Assert.Equal(
                    TestData.BuildingBId, building.Id);

                Assert.Equal(
                    TestData.SiteAId, building.SiteId);

                Assert.Equal(
                    TestData.RegionAId, building.Site.RegionId);
            },
            building =>
            {
                Assert.Equal(
                    TestData.BuildingCId, building.Id);

                Assert.Equal(
                    TestData.SiteBId, building.SiteId);

                Assert.Equal(
                    TestData.RegionBId, building.Site.RegionId);
            });
    }

    [Fact]
    public async Task SeedAsync_CalledTwice_DoesNotDuplicateRecords()
    {
        await using var factory =
            new ClinicSpaceWebApplicationFactory();

        await factory.InitialiseDatabaseAsync();

        // Execute the seeder twice.
        await TestDataSeeder.SeedAsync(factory.Services);
        await TestDataSeeder.SeedAsync(factory.Services);

        await using var scope =
            factory.Services.CreateAsyncScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        Assert.Equal(3, await dbContext.Users.CountAsync());
        Assert.Equal(2, await dbContext.Roles.CountAsync());
        Assert.Equal(3, await dbContext.UserRoles.CountAsync());

        Assert.Equal(2, await dbContext.Regions.CountAsync());
        Assert.Equal(2, await dbContext.Sites.CountAsync());
        Assert.Equal(3, await dbContext.Buildings.CountAsync());
    }
}
