
using System.Net;
using System.Net.Http.Json;
using ClinicSpace.Api.DTOs.Auth;
using ClinicSpace.Api.Models.Entities;
using ClinicSpace.IntegrationTests.Infrastructure;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace ClinicSpace.IntegrationTests.Auth;

public sealed class AuthenticationSecurityTests : IAsyncLifetime
{
    private readonly ClinicSpaceWebApplicationFactory _factory =
        new();

    private const string CsrfHeaderName = "X-CSRF-TOKEN";

    public async Task InitializeAsync()
    {
        await _factory.InitialiseDatabaseAsync();

        await TestDataSeeder.SeedAsync(_factory.Services);
    }

    public async Task DisposeAsync()
    {
        await _factory.DisposeAsync();
    }

    [Fact]
    public async Task Login_RepeatedFailedAttempts_LocksAccount()
    {
        using var client =
            TestAuthClient.CreateAnonymousClient(_factory);

        await TestAuthClient.RefreshCsrfTokenAsync(client);

        // The application permits five failed login attempts.
        for (var attempt = 0; attempt < 5; attempt++)
        {
            using var response = await client.PostAsJsonAsync(
                "/api/auth/login",
                new LoginRequestDto
                {
                    Email = TestData.RequesterEmail,
                    Password = "IncorrectPassword123!"
                });

            Assert.Equal(
                HttpStatusCode.Unauthorized,
                response.StatusCode);
        }

        // Correct credentials must now also be rejected.
        using var lockedResponse = await client.PostAsJsonAsync(
            "/api/auth/login",
            new LoginRequestDto
            {
                Email = TestData.RequesterEmail,
                Password = TestData.Password
            });

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            lockedResponse.StatusCode);

        // Verify the persisted Identity lockout state.
        await using var scope =
            _factory.Services.CreateAsyncScope();

        var userManager = scope.ServiceProvider
            .GetRequiredService<UserManager<ApplicationUser>>();

        var user = await userManager.FindByEmailAsync(
            TestData.RequesterEmail);

        Assert.NotNull(user);

        Assert.True(
            await userManager.IsLockedOutAsync(user));

        var lockoutEnd =
            await userManager.GetLockoutEndDateAsync(user);

        Assert.NotNull(lockoutEnd);

        Assert.True(
            lockoutEnd.Value > DateTimeOffset.UtcNow);

        // Confirm that the failed login did not create a session.
        using var currentUserResponse =
            await client.GetAsync("/api/auth/me");

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            currentUserResponse.StatusCode);
    }

    [Fact]
    public async Task Login_InvalidCsrfToken_ReturnsBadRequest()
    {
        using var client =
            TestAuthClient.CreateAnonymousClient(_factory);

        // Obtain the legitimate antiforgery cookie.
        await TestAuthClient.RefreshCsrfTokenAsync(client);

        // Replace the legitimate request token.
        TestAuthClient.RemoveCsrfToken(client);

        client.DefaultRequestHeaders.Add(
            CsrfHeaderName,
            "invalid-csrf-token");

        using var response = await client.PostAsJsonAsync(
            "/api/auth/login",
            new LoginRequestDto
            {
                Email = TestData.RequesterEmail,
                Password = TestData.Password
            });

        Assert.Equal(
            HttpStatusCode.BadRequest,
            response.StatusCode);

        using var currentUserResponse =
            await client.GetAsync("/api/auth/me");

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            currentUserResponse.StatusCode);
    }

    [Fact]
    public async Task Logout_CsrfTokenFromDifferentSession_IsRejected()
    {
        using var firstClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var secondClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        // Both sessions belong to the same user but have
        // independently issued antiforgery cookies.
        var firstToken =
            await TestAuthClient.RefreshCsrfTokenAsync(
                firstClient);

        TestAuthClient.RemoveCsrfToken(secondClient);

        secondClient.DefaultRequestHeaders.Add(
            CsrfHeaderName,
            firstToken);

        using var response = await secondClient.PostAsync(
            "/api/auth/logout",
            content: null);

        Assert.Equal(
            HttpStatusCode.BadRequest,
            response.StatusCode);

        // The rejected logout must preserve both sessions.
        using var firstSessionResponse =
            await firstClient.GetAsync("/api/auth/me");

        using var secondSessionResponse =
            await secondClient.GetAsync("/api/auth/me");

        Assert.Equal(
            HttpStatusCode.OK,
            firstSessionResponse.StatusCode);

        Assert.Equal(
            HttpStatusCode.OK,
            secondSessionResponse.StatusCode);
    }

    [Fact]
    public async Task Logout_AnonymousCsrfTokenAfterLogin_IsRejected()
    {
        using var client =
            TestAuthClient.CreateAnonymousClient(_factory);

        var anonymousToken =
            await TestAuthClient.RefreshCsrfTokenAsync(client);

        await TestAuthClient.LoginAsync(
            client,
            TestData.RequesterEmail);

        // Replace the authenticated token with the old
        // anonymous token.
        TestAuthClient.RemoveCsrfToken(client);

        client.DefaultRequestHeaders.Add(
            CsrfHeaderName,
            anonymousToken);

        using var response = await client.PostAsync(
            "/api/auth/logout",
            content: null);

        Assert.Equal(
            HttpStatusCode.BadRequest,
            response.StatusCode);

        using var currentUserResponse =
            await client.GetAsync("/api/auth/me");

        Assert.Equal(
            HttpStatusCode.OK,
            currentUserResponse.StatusCode);

        // A fresh authenticated token should restore
        // normal logout behaviour.
        await TestAuthClient.RefreshCsrfTokenAsync(client);

        using var validLogoutResponse =
            await client.PostAsync(
                "/api/auth/logout",
                content: null);

        Assert.Equal(
            HttpStatusCode.NoContent,
            validLogoutResponse.StatusCode);

        using var finalResponse =
            await client.GetAsync("/api/auth/me");

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            finalResponse.StatusCode);
    }
}
