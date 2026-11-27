namespace ClinicSpace.Api.Exceptions;

public sealed class RequestConflictException : Exception
{
    public RequestConflictException(string message)
        : base(message)
    {
    }

    public RequestConflictException(
        string message,
        Exception innerException)
        : base(message, innerException)
    {
    }
}