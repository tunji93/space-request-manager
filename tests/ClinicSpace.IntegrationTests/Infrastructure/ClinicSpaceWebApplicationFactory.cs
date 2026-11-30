
using ClinicSpace.Api.Data;
using ClinicSpace.Api.Options;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace ClinicSpace.IntegrationTests.Infrastructure;

public sealed class ClinicSpaceWebApplicationFactory
    : WebApplicationFactory<Program>
{
    private readonly string _testDirectory = Path.Combine(
        Path.GetTempPath(),
        "ClinicSpace.IntegrationTests",
        Guid.NewGuid().ToString("N"));

    public string DatabasePath =>
        Path.Combine(_testDirectory, "clinicspace-test.db");

    public string OutboxPath =>
        Path.Combine(_testDirectory, "email-outbox");

    protected override void ConfigureWebHost(
        IWebHostBuilder builder)
    {
        Directory.CreateDirectory(_testDirectory);

        builder.UseEnvironment("Testing");

        builder.ConfigureServices(services =>
        {
            // Remove the application's database configuration.
            services.RemoveAll<ApplicationDbContext>();

            services.RemoveAll<
                DbContextOptions<ApplicationDbContext>>();

            services.RemoveAll<
                IDbContextOptionsConfiguration<ApplicationDbContext>>();

            // Configure a dedicated SQLite test database.
            var connectionString =
                new SqliteConnectionStringBuilder
                {
                    DataSource = DatabasePath,
                    ForeignKeys = true,
                    Pooling = false
                }.ToString();

            services.AddDbContext<ApplicationDbContext>(
                options => options.UseSqlite(connectionString));

            // Isolate simulated email notifications.
            services.PostConfigure<EmailOptions>(options =>
            {
                options.OutboxPath = OutboxPath;
            });
        });
    }

    public async Task InitialiseDatabaseAsync()
    {
        await using var scope = Services.CreateAsyncScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();

        await dbContext.Database.MigrateAsync();
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);

        if (disposing)
        {
            DeleteTestDirectory();
        }
    }

    public override async ValueTask DisposeAsync()
    {
        await base.DisposeAsync();

        DeleteTestDirectory();
    }

    private void DeleteTestDirectory()
    {
        if (Directory.Exists(_testDirectory))
        {
            Directory.Delete(
                _testDirectory,
                recursive: true);
        }
    }
}
