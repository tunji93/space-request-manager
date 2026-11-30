
using System.Net.Http.Json;
using ClinicSpace.Api.DTOs.Auth;
using Microsoft.AspNetCore.Mvc.Testing;

namespace ClinicSpace.IntegrationTests.Infrastructure;

public static class TestAuthClient
{
    private const string CsrfHeaderName = "X-CSRF-TOKEN";

    public static HttpClient CreateAnonymousClient(
        ClinicSpaceWebApplicationFactory factory)
    {
        return factory.CreateClient(
            new WebApplicationFactoryClientOptions
            {
                BaseAddress = new Uri("https://localhost"),
                AllowAutoRedirect = false,
                HandleCookies = true
            });
    }

    public static async Task<HttpClient>
        CreateAuthenticatedClientAsync(
            ClinicSpaceWebApplicationFactory factory,
            string email,
            string password = TestData.Password)
    {
        var client = CreateAnonymousClient(factory);

        try
        {
            await LoginAsync(client, email, password);

            return client;
        }
        catch
        {
            client.Dispose();

            throw;
        }
    }

    public static async Task<AuthUserDto> LoginAsync(
        HttpClient client,
        string email,
        string password = TestData.Password)
    {
        // Obtain a CSRF token before authentication.
        await RefreshCsrfTokenAsync(client);

        var credentials = new LoginRequestDto
        {
            Email = email,
            Password = password
        };

        using var response = await client.PostAsJsonAsync(
            "/api/auth/login",
            credentials);

        response.EnsureSuccessStatusCode();

        var user = await response.Content
            .ReadFromJsonAsync<AuthUserDto>()
            ?? throw new InvalidOperationException(
                "Login response did not contain user details.");

        // Obtain a fresh token for the authenticated identity.
        await RefreshCsrfTokenAsync(client);

        return user;
    }

    public static async Task<string> RefreshCsrfTokenAsync(
        HttpClient client)
    {
        client.DefaultRequestHeaders.Remove(CsrfHeaderName);

        using var response =
            await client.GetAsync("/api/auth/csrf");

        response.EnsureSuccessStatusCode();

        var result = await response.Content
            .ReadFromJsonAsync<CsrfTokenDto>();

        if (result is null ||
            string.IsNullOrWhiteSpace(result.Token))
        {
            throw new InvalidOperationException(
                "The API did not return a valid CSRF token.");
        }

        client.DefaultRequestHeaders.Add(
            CsrfHeaderName,
            result.Token);

        return result.Token;
    }

    public static async Task LogoutAsync(HttpClient client)
    {
        await RefreshCsrfTokenAsync(client);

        using var response = await client.PostAsync(
            "/api/auth/logout",
            content: null);

        response.EnsureSuccessStatusCode();

        client.DefaultRequestHeaders.Remove(CsrfHeaderName);
    }

    public static void RemoveCsrfToken(HttpClient client)
    {
        client.DefaultRequestHeaders.Remove(CsrfHeaderName);
    }
}
