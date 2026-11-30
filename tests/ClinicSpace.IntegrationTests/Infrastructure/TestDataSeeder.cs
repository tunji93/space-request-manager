
using ClinicSpace.Api.Data;
using ClinicSpace.Api.Models.Constants;
using ClinicSpace.Api.Models.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace ClinicSpace.IntegrationTests.Infrastructure;

public static class TestDataSeeder
{
    public static async Task SeedAsync(
        IServiceProvider services)
    {
        await using var scope =
            services.CreateAsyncScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var userManager = scope.ServiceProvider
            .GetRequiredService<UserManager<ApplicationUser>>();

        var roleManager = scope.ServiceProvider
            .GetRequiredService<RoleManager<IdentityRole>>();

        await SeedLocationsAsync(dbContext);

        await EnsureRoleAsync(
            roleManager,
            ApplicationRoles.Requester);

        await EnsureRoleAsync(
            roleManager,
            ApplicationRoles.Admin);

        await EnsureUserAsync(
            userManager,
            TestData.RequesterName,
            TestData.RequesterEmail,
            ApplicationRoles.Requester);

        await EnsureUserAsync(
            userManager,
            TestData.SecondRequesterName,
            TestData.SecondRequesterEmail,
            ApplicationRoles.Requester);

        await EnsureUserAsync(
            userManager,
            TestData.AdminName,
            TestData.AdminEmail,
            ApplicationRoles.Admin);
    }

    private static async Task SeedLocationsAsync(
        ApplicationDbContext dbContext)
    {
        if (await dbContext.Regions.AnyAsync())
        {
            return;
        }

        dbContext.Regions.AddRange(
            new Region
            {
                Id = TestData.RegionAId,
                Name = "Test Region A"
            },
            new Region
            {
                Id = TestData.RegionBId,
                Name = "Test Region B"
            });

        dbContext.Sites.AddRange(
            new Site
            {
                Id = TestData.SiteAId,
                Name = "Test Site A",
                RegionId = TestData.RegionAId
            },
            new Site
            {
                Id = TestData.SiteBId,
                Name = "Test Site B",
                RegionId = TestData.RegionBId
            });

        dbContext.Buildings.AddRange(
            new Building
            {
                Id = TestData.BuildingAId,
                Name = "Test Building A",
                SiteId = TestData.SiteAId
            },
            new Building
            {
                Id = TestData.BuildingBId,
                Name = "Test Building B",
                SiteId = TestData.SiteAId
            },
            new Building
            {
                Id = TestData.BuildingCId,
                Name = "Test Building C",
                SiteId = TestData.SiteBId
            });

        await dbContext.SaveChangesAsync();
    }

    private static async Task EnsureRoleAsync(
        RoleManager<IdentityRole> roleManager,
        string role)
    {
        if (await roleManager.RoleExistsAsync(role))
        {
            return;
        }

        var result = await roleManager.CreateAsync(
            new IdentityRole(role));

        EnsureSucceeded(
            result,
            $"Create role {role}");
    }

    private static async Task EnsureUserAsync(
        UserManager<ApplicationUser> userManager,
        string fullName,
        string email,
        string role)
    {
        var user =
            await userManager.FindByEmailAsync(email);

        if (user is null)
        {
            user = new ApplicationUser
            {
                FullName = fullName,
                Email = email,
                UserName = email,
                EmailConfirmed = true
            };

            var createResult =
                await userManager.CreateAsync(
                    user,
                    TestData.Password);

            EnsureSucceeded(
                createResult,
                $"Create user {email}");
        }

        if (!await userManager.IsInRoleAsync(user, role))
        {
            var roleResult =
                await userManager.AddToRoleAsync(
                    user,
                    role);

            EnsureSucceeded(
                roleResult,
                $"Assign role {role} to {email}");
        }
    }

    private static void EnsureSucceeded(
        IdentityResult result,
        string operation)
    {
        if (result.Succeeded)
        {
            return;
        }

        var errors = string.Join(
            "; ",
            result.Errors.Select(error =>
                error.Description));

        throw new InvalidOperationException(
            $"{operation} failed: {errors}");
    }
}
