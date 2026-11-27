using System.Text;
using ClinicSpace.Api.Models.Notifications;
using ClinicSpace.Api.Options;
using ClinicSpace.Api.Services.Interfaces;
using Microsoft.Extensions.Options;

namespace ClinicSpace.Api.Services;

public sealed class FileEmailService : IEmailService
{
    private readonly string _outboxPath;
    private readonly ILogger<FileEmailService> _logger;

    public FileEmailService(
        IOptions<EmailOptions> options,
        IWebHostEnvironment environment,
        ILogger<FileEmailService> logger)
    {
        _outboxPath = Path.GetFullPath(
            options.Value.OutboxPath,
            environment.ContentRootPath);

        _logger = logger;
    }

    public async Task SendAsync(
        EmailMessage message,
        CancellationToken cancellationToken = default)
    {
        Directory.CreateDirectory(_outboxPath);

        var now = DateTimeOffset.UtcNow;

        var fileName =
            $"{now:yyyyMMdd-HHmmssfff}-{Guid.NewGuid():N}.txt";

        var filePath = Path.Combine(_outboxPath, fileName);

        var content = new StringBuilder();

        content.AppendLine("SIMULATED EMAIL NOTIFICATION");
        content.AppendLine("============================");
        content.AppendLine($"To: {message.To}");
        content.AppendLine($"Subject: {message.Subject}");
        content.AppendLine($"Generated At: {now:O}");
        content.AppendLine();
        content.AppendLine(message.Body);

        await File.WriteAllTextAsync(
            filePath,
            content.ToString(),
            cancellationToken);

        _logger.LogInformation(
            "Simulated email notification generated: {FileName}",
            fileName);
    }
}