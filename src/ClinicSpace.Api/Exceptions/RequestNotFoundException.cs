namespace ClinicSpace.Api.Exceptions;

public sealed class RequestNotFoundException : Exception
{
    public RequestNotFoundException(int requestId)
        : base($"Request {requestId} could not be found.")
    {
    }
}