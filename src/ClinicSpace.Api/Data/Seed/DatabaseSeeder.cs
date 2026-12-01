using Microsoft.EntityFrameworkCore;

namespace ClinicSpace.Api.Data.Seed;

public sealed class DatabaseSeeder
{
    private readonly ApplicationDbContext _context;
    private readonly LocationSeeder _locationSeeder;
    private readonly IdentitySeeder _identitySeeder;
    private readonly IWebHostEnvironment _environment;
    private readonly IConfiguration _configuration;
    private readonly ILogger<DatabaseSeeder> _logger;

    public DatabaseSeeder(
        ApplicationDbContext context,
        LocationSeeder locationSeeder,
        IdentitySeeder identitySeeder,
        IWebHostEnvironment environment,
        IConfiguration configuration,
        ILogger<DatabaseSeeder> logger)
    {
        _context = context;
        _locationSeeder = locationSeeder;
        _identitySeeder = identitySeeder;
        _environment = environment;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task SeedAsync(
        CancellationToken cancellationToken = default)
    {
        _logger.LogInformation(
            "Starting database initialisation.");

        var locationsPath = Path.Combine(
            _environment.ContentRootPath,
            "Data",
            "Seed",
            "Files",
            "locations.json");

        var configuredUsersPath =
            _configuration["SeedData:UsersFilePath"]
            ?? "../../private-data/users.json";

        var usersPath = Path.GetFullPath(
            configuredUsersPath,
            _environment.ContentRootPath);

        var demoUsersPath = Path.GetFullPath(
            "Data/Seed/Files/users.json",
            _environment.ContentRootPath);

        if (!_environment.IsDevelopment() &&
            string.Equals(
                usersPath,
                demoUsersPath,
                StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException(
                "Bundled demonstration accounts may only " +
                "be seeded in the Development environment.");
        }

        if (!File.Exists(locationsPath))
        {
            throw new FileNotFoundException(
                "Location seed file was not found.",
                locationsPath);
        }

        if (!File.Exists(usersPath))
        {
            throw new FileNotFoundException(
                "User seed file was not found. " +
                "Please follow the database setup instructions.",
                usersPath);
        }

        await _context.Database.MigrateAsync(
            cancellationToken);

        await _locationSeeder.SeedAsync(
            locationsPath,
            cancellationToken);

        await _identitySeeder.SeedAsync(
            usersPath,
            cancellationToken);

        _logger.LogInformation(
            "Database initialisation completed successfully.");
    }
}