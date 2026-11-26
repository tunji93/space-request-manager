namespace ClinicSpace.Api.Exceptions;

public sealed class BusinessValidationException : Exception
{
    public IReadOnlyDictionary<string, string[]> Errors { get; }

    public BusinessValidationException(
        IReadOnlyDictionary<string, string[]> errors)
        : base("One or more business validation errors occurred.")
    {
        Errors = errors;
    }
}