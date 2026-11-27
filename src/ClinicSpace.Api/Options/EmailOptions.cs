namespace ClinicSpace.Api.Options;

public sealed class EmailOptions
{
    public const string SectionName = "Email";

    public string OutboxPath { get; set; } = "email-outbox";
}