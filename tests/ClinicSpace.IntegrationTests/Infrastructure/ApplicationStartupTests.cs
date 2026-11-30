
using System.Net;
using System.Net.Http.Json;
using ClinicSpace.Api.Data;
using ClinicSpace.Api.Options;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Xunit;

namespace ClinicSpace.IntegrationTests.Infrastructure;

public sealed class ApplicationStartupTests
{
    [Fact]
    public async Task Application_UsesTestingEnvironment()
    {
        await using var factory =
            new ClinicSpaceWebApplicationFactory();

        var environment = factory.Services
            .GetRequiredService<IWebHostEnvironment>();

        Assert.Equal(
            "Testing",
            environment.EnvironmentName);
    }

    [Fact]
    public async Task Database_UsesIsolatedTestPath()
    {
        await using var factory =
            new ClinicSpaceWebApplicationFactory();

        await using var scope =
            factory.Services.CreateAsyncScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var databasePath = dbContext.Database
            .GetDbConnection()
            .DataSource;

        Assert.Equal(factory.DatabasePath, databasePath);

        Assert.True(
            Path.IsPathFullyQualified(databasePath));
    }

    [Fact]
    public async Task Database_MigrationsApplySuccessfully()
    {
        await using var factory =
            new ClinicSpaceWebApplicationFactory();

        await factory.InitialiseDatabaseAsync();

        await using var scope =
            factory.Services.CreateAsyncScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        var pendingMigrations = await dbContext.Database
            .GetPendingMigrationsAsync();

        var appliedMigrations = await dbContext.Database
            .GetAppliedMigrationsAsync();

        Assert.True(File.Exists(factory.DatabasePath));

        Assert.True(
            await dbContext.Database.CanConnectAsync());

        Assert.Empty(pendingMigrations);

        Assert.NotEmpty(appliedMigrations);
    }

    [Fact]
    public async Task Database_DoesNotContainDevelopmentData()
    {
        await using var factory =
            new ClinicSpaceWebApplicationFactory();

        await factory.InitialiseDatabaseAsync();

        await using var scope =
            factory.Services.CreateAsyncScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        Assert.Equal(
            0,
            await dbContext.Users.CountAsync());

        Assert.Equal(
            0,
            await dbContext.Regions.CountAsync());

        Assert.Equal(
            0,
            await dbContext.Sites.CountAsync());

        Assert.Equal(
            0,
            await dbContext.Buildings.CountAsync());

        Assert.Equal(
            0,
            await dbContext.SpaceRequests.CountAsync());
    }

    [Fact]
    public async Task Notifications_UseIsolatedOutbox()
    {
        await using var factory =
            new ClinicSpaceWebApplicationFactory();

        var emailOptions = factory.Services
            .GetRequiredService<IOptions<EmailOptions>>()
            .Value;

        Assert.Equal(
            factory.OutboxPath,
            emailOptions.OutboxPath);

        Assert.True(
            Path.IsPathFullyQualified(
                emailOptions.OutboxPath));
    }

    [Fact]
    public async Task HealthEndpoint_ReturnsHealthyResponse()
    {
        await using var factory =
            new ClinicSpaceWebApplicationFactory();

        using var client = factory.CreateClient(
            new WebApplicationFactoryClientOptions
            {
                BaseAddress = new Uri("https://localhost"),
                AllowAutoRedirect = false
            });

        using var response =
            await client.GetAsync("/api/health");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var result = await response.Content
            .ReadFromJsonAsync<HealthResponse>();

        Assert.NotNull(result);

        Assert.Equal("healthy", result.Status);

        Assert.Equal(
            "ClinicSpace.Api",
            result.Service);
    }

    [Fact]
    public async Task Factory_DisposalRemovesTemporaryDatabase()
    {
        var factory =
            new ClinicSpaceWebApplicationFactory();

        var databasePath = factory.DatabasePath;

        try
        {
            await factory.InitialiseDatabaseAsync();

            Assert.True(File.Exists(databasePath));
        }
        finally
        {
            await factory.DisposeAsync();
        }

        Assert.False(File.Exists(databasePath));

        Assert.False(
            Directory.Exists(
                Path.GetDirectoryName(databasePath)!));
    }

    private sealed record HealthResponse(
        string Status,
        string Service);
}
