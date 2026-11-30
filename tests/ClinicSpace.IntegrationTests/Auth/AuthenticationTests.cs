
using System.Net;
using System.Net.Http.Json;
using ClinicSpace.Api.DTOs.Auth;
using ClinicSpace.Api.Models.Constants;
using ClinicSpace.IntegrationTests.Infrastructure;
using Xunit;

namespace ClinicSpace.IntegrationTests.Auth;

public sealed class AuthenticationTests : IAsyncLifetime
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

    [Fact]
    public async Task GetCurrentUser_Anonymous_ReturnsUnauthorized()
    {
        using var client =
            TestAuthClient.CreateAnonymousClient(_factory);

        using var response =
            await client.GetAsync("/api/auth/me");

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            response.StatusCode);
    }

    [Theory]
    [InlineData(
        TestData.RequesterEmail,
        TestData.RequesterName,
        ApplicationRoles.Requester)]
    [InlineData(
        TestData.AdminEmail,
        TestData.AdminName,
        ApplicationRoles.Admin)]
    public async Task Login_ValidCredentials_ReturnsAuthenticatedUser(
        string email,
        string expectedName,
        string expectedRole)
    {
        using var client =
            TestAuthClient.CreateAnonymousClient(_factory);

        var user = await TestAuthClient.LoginAsync(
            client,
            email);

        Assert.False(string.IsNullOrWhiteSpace(user.Id));
        Assert.Equal(email, user.Email);
        Assert.Equal(expectedName, user.FullName);

        Assert.Single(user.Roles);
        Assert.Contains(expectedRole, user.Roles);

        using var response =
            await client.GetAsync("/api/auth/me");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);

        var currentUser = await response.Content
            .ReadFromJsonAsync<AuthUserDto>();

        Assert.NotNull(currentUser);
        Assert.Equal(user.Id, currentUser.Id);
        Assert.Equal(email, currentUser.Email);
        Assert.Contains(expectedRole, currentUser.Roles);
    }

    [Theory]
    [InlineData(
        TestData.RequesterEmail,
        "IncorrectPassword123!")]
    [InlineData(
        "unknown@example.test",
        TestData.Password)]
    public async Task Login_InvalidCredentials_ReturnsUnauthorized(
        string email,
        string password)
    {
        using var client =
            TestAuthClient.CreateAnonymousClient(_factory);

        await TestAuthClient.RefreshCsrfTokenAsync(client);

        using var response = await client.PostAsJsonAsync(
            "/api/auth/login",
            new LoginRequestDto
            {
                Email = email,
                Password = password
            });

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            response.StatusCode);

        using var currentUserResponse =
            await client.GetAsync("/api/auth/me");

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            currentUserResponse.StatusCode);
    }

    [Fact]
    public async Task Login_MissingCsrfToken_ReturnsBadRequest()
    {
        using var client =
            TestAuthClient.CreateAnonymousClient(_factory);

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
    public async Task Logout_AuthenticatedUser_EndsSession()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var logoutResponse = await client.PostAsync(
            "/api/auth/logout",
            content: null);

        Assert.Equal(
            HttpStatusCode.NoContent,
            logoutResponse.StatusCode);

        using var response =
            await client.GetAsync("/api/auth/me");

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            response.StatusCode);
    }

    [Fact]
    public async Task Logout_MissingCsrfToken_PreservesSession()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        TestAuthClient.RemoveCsrfToken(client);

        using var logoutResponse = await client.PostAsync(
            "/api/auth/logout",
            content: null);

        Assert.Equal(
            HttpStatusCode.BadRequest,
            logoutResponse.StatusCode);

        using var response =
            await client.GetAsync("/api/auth/me");

        Assert.Equal(
            HttpStatusCode.OK,
            response.StatusCode);
    }

    [Fact]
    public async Task Requester_AccessingAdminEndpoint_ReturnsForbidden()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var response =
            await client.GetAsync("/api/admin/requests");

        Assert.Equal(
            HttpStatusCode.Forbidden,
            response.StatusCode);
    }

    [Fact]
    public async Task Administrator_AccessingRequesterEndpoint_ReturnsForbidden()
    {
        using var client =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        using var response =
            await client.GetAsync("/api/requests/me");

        Assert.Equal(
            HttpStatusCode.Forbidden,
            response.StatusCode);
    }

    [Theory]
    [InlineData("/api/requests/me")]
    [InlineData("/api/admin/requests")]
    [InlineData("/api/locations/regions")]
    public async Task ProtectedEndpoint_Anonymous_ReturnsUnauthorized(
        string endpoint)
    {
        using var client =
            TestAuthClient.CreateAnonymousClient(_factory);

        using var response =
            await client.GetAsync(endpoint);

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            response.StatusCode);
    }

    [Fact]
    public async Task SeparateClients_MaintainIndependentSessions()
    {
        using var requesterClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.RequesterEmail);

        using var adminClient =
            await TestAuthClient.CreateAuthenticatedClientAsync(
                _factory,
                TestData.AdminEmail);

        var requester = await requesterClient
            .GetFromJsonAsync<AuthUserDto>("/api/auth/me");

        var admin = await adminClient
            .GetFromJsonAsync<AuthUserDto>("/api/auth/me");

        Assert.NotNull(requester);
        Assert.NotNull(admin);

        Assert.NotEqual(requester.Id, admin.Id);

        Assert.Equal(
            TestData.RequesterEmail,
            requester.Email);

        Assert.Equal(
            TestData.AdminEmail,
            admin.Email);

        await TestAuthClient.LogoutAsync(requesterClient);

        using var requesterResponse =
            await requesterClient.GetAsync("/api/auth/me");

        using var adminResponse =
            await adminClient.GetAsync("/api/auth/me");

        Assert.Equal(
            HttpStatusCode.Unauthorized,
            requesterResponse.StatusCode);

        Assert.Equal(
            HttpStatusCode.OK,
            adminResponse.StatusCode);
    }
}
