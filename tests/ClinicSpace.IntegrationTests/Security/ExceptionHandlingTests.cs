using System.Net;
using System.Net.Http.Json;
using ClinicSpace.Api.DTOs.Locations;
using ClinicSpace.Api.Services.Interfaces;
using ClinicSpace.IntegrationTests.Infrastructure;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Xunit;

namespace ClinicSpace.IntegrationTests.Security;

public sealed class ExceptionHandlingTests : IAsyncLifetime
{
    private const string SensitiveExceptionMessage =
        "Simulated internal database failure.";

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
    [InlineData("/api/locations/regions")]
    [InlineData("/api/locations/regions/1/sites")]
    [InlineData("/api/locations/sites/1/buildings")]
    public async Task UnexpectedException_ReturnsSanitisedProblemDetails(
        string endpoint)
    {
        // Arrange
        await using var failingFactory =
            _factory.WithWebHostBuilder(builder =>
            {
                builder.ConfigureTestServices(services =>
                {
                    services.RemoveAll<ILocationService>();

                    services.AddScoped<
                        ILocationService,
                        FailingLocationService>();
                });
            });

        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                failingFactory,
                TestData.RequesterEmail);

        client.DefaultRequestHeaders.Accept.ParseAdd(
            "application/json");

        // Act
        using var response =
            await client.GetAsync(endpoint);

        // Assert
        Assert.Equal(
            HttpStatusCode.InternalServerError,
            response.StatusCode);

        Assert.Equal(
            "application/problem+json",
            response.Content.Headers.ContentType?.MediaType);

        var body = await response.Content.ReadAsStringAsync();

        var problem = await response.Content
            .ReadFromJsonAsync<ProblemDetails>();

        Assert.NotNull(problem);

        Assert.Equal(500, problem.Status);

        Assert.False(
            string.IsNullOrWhiteSpace(problem.Title));

        Assert.Null(problem.Detail);

        Assert.DoesNotContain(
            SensitiveExceptionMessage,
            body);

        Assert.DoesNotContain(
            nameof(InvalidOperationException),
            body);

        Assert.DoesNotContain(
            nameof(FailingLocationService),
            body);

        Assert.DoesNotContain(
            "stackTrace",
            body,
            StringComparison.OrdinalIgnoreCase);

        Assert.DoesNotContain(
            "ClinicSpace.Api.Services",
            body);
    }

    private sealed class FailingLocationService
        : ILocationService
    {
        public Task<IReadOnlyList<LocationOptionDto>>
            GetRegionsAsync(
                CancellationToken cancellationToken = default)
        {
            throw new InvalidOperationException(
                SensitiveExceptionMessage);
        }

        public Task<IReadOnlyList<LocationOptionDto>?>
            GetSitesAsync(
                int regionId,
                CancellationToken cancellationToken = default)
        {
            throw new InvalidOperationException(
                SensitiveExceptionMessage);
        }

        public Task<IReadOnlyList<LocationOptionDto>?>
            GetBuildingsAsync(
                int siteId,
                CancellationToken cancellationToken = default)
        {
            throw new InvalidOperationException(
                SensitiveExceptionMessage);
        }
    }
}
