using System.Text.Json;
using ClinicSpace.Api.Data.Seed.Models;
using ClinicSpace.Api.Models.Constants;
using ClinicSpace.Api.Models.Entities;
using Microsoft.AspNetCore.Identity;

namespace ClinicSpace.Api.Data.Seed;

public sealed class IdentitySeeder
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly RoleManager<IdentityRole> _roleManager;
    private readonly ILogger<IdentitySeeder> _logger;

    public IdentitySeeder(
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager,
        ILogger<IdentitySeeder> logger)
    {
        _userManager = userManager;
        _roleManager = roleManager;
        _logger = logger;
    }

    public async Task SeedAsync(
        string filePath,
        CancellationToken cancellationToken = default)
    {
        if (!File.Exists(filePath))
        {
            throw new FileNotFoundException(
                "User seed file was not found.",
                filePath);
        }

        await using var stream = File.OpenRead(filePath);

        var users = await JsonSerializer
            .DeserializeAsync<List<UserSeedModel>>(
                stream,
                new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                },
                cancellationToken)
            ?? throw new InvalidOperationException(
                "Unable to deserialize user seed data.");

        ValidateUsers(users);

        await SeedRolesAsync();

        int usersAdded = 0;
        int rolesAssigned = 0;

        foreach (var seedUser in users)
        {
            cancellationToken.ThrowIfCancellationRequested();

            var email = seedUser.Email.Trim();

            var user = await _userManager
                .FindByEmailAsync(email);

            if (user is null)
            {
                user = new ApplicationUser
                {
                    FullName = seedUser.FullName.Trim(),
                    UserName = email,
                    Email = email,
                    EmailConfirmed = true
                };

                var result = await _userManager.CreateAsync(
                    user,
                    seedUser.Password);

                EnsureSucceeded(result, "Create seed user");

                usersAdded++;
            }

            if (!await _userManager.IsInRoleAsync(
                user, seedUser.Role))
            {
                var result = await _userManager.AddToRoleAsync(
                    user,
                    seedUser.Role);

                EnsureSucceeded(result, "Assign user role");

                rolesAssigned++;
            }
        }

        _logger.LogInformation(
            "Identity seeding completed. " +
            "Users added: {UsersAdded}, " +
            "Role assignments added: {RolesAssigned}",
            usersAdded,
            rolesAssigned);
    }

    private async Task SeedRolesAsync()
    {
        string[] roles =
        [
            ApplicationRoles.Admin,
            ApplicationRoles.Requester
        ];

        foreach (var role in roles)
        {
            if (!await _roleManager.RoleExistsAsync(role))
            {
                var result = await _roleManager.CreateAsync(
                    new IdentityRole(role));

                EnsureSucceeded(result, "Create application role");

                _logger.LogInformation(
                    "Application role created: {Role}", role);
            }
        }
    }

    private static void ValidateUsers(
        IReadOnlyCollection<UserSeedModel> users)
    {
        if (users.Count == 0)
        {
            throw new InvalidOperationException(
                "User seed data is empty.");
        }

        var emails = new HashSet<string>(
            StringComparer.OrdinalIgnoreCase);

        foreach (var user in users)
        {
            if (string.IsNullOrWhiteSpace(user.FullName) ||
                string.IsNullOrWhiteSpace(user.Email) ||
                string.IsNullOrWhiteSpace(user.Password))
            {
                throw new InvalidOperationException(
                    "User seed record contains missing fields.");
            }

            if (user.FullName.Trim().Length > 150 ||
                user.Email.Trim().Length > 256)
            {
                throw new InvalidOperationException(
                    "User seed record exceeds permitted field length.");
            }

            if (user.Role != ApplicationRoles.Admin &&
                user.Role != ApplicationRoles.Requester)
            {
                throw new InvalidOperationException(
                    "User seed record contains an invalid role.");
            }

            if (!emails.Add(user.Email.Trim()))
            {
                throw new InvalidOperationException(
                    "Duplicate email found in user seed data.");
            }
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
            ", ",
            result.Errors.Select(error => error.Code));

        throw new InvalidOperationException(
            $"{operation} failed: {errors}");
    }
}