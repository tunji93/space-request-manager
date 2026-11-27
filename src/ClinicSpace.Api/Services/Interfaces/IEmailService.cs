using ClinicSpace.Api.Models.Notifications;

namespace ClinicSpace.Api.Services.Interfaces;

public interface IEmailService
{
    Task SendAsync(
        EmailMessage message,
        CancellationToken cancellationToken = default);
}