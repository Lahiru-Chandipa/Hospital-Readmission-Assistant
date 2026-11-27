using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using ReadmissionApi.Models;

namespace ReadmissionApi.Services;

public class MlServiceException : Exception
{
    public int StatusCode { get; }

    public MlServiceException(int statusCode, string message) : base(message)
    {
        StatusCode = statusCode;
    }
}

// Talks to the Python FastAPI service that holds the trained model
public class MlServiceClient
{
    private readonly HttpClient _http;

    public MlServiceClient(HttpClient http)
    {
        _http = http;
    }

    public async Task<PredictionResult> PredictAsync(PatientInput input, CancellationToken ct)
    {
        HttpResponseMessage response;
        try
        {
            response = await _http.PostAsJsonAsync("predict", input, ct);
        }
        catch (HttpRequestException ex)
        {
            throw new MlServiceException(503, $"ML service is not reachable: {ex.Message}");
        }
        catch (TaskCanceledException) when (!ct.IsCancellationRequested)
        {
            throw new MlServiceException(504, "ML service did not answer in time");
        }

        if (response.StatusCode == HttpStatusCode.UnprocessableEntity)
        {
            // The model's own validator rejected the input (e.g. invalid code or out-of-scope patient)
            throw new MlServiceException(400, await ReadDetailAsync(response, ct));
        }
        if (!response.IsSuccessStatusCode)
        {
            throw new MlServiceException(502, $"ML service error {(int)response.StatusCode}: {await ReadDetailAsync(response, ct)}");
        }

        var result = await response.Content.ReadFromJsonAsync<PredictionResult>(cancellationToken: ct);
        return result ?? throw new MlServiceException(502, "Empty response from ML service");
    }

    public async Task<JsonElement> GetJsonAsync(string path, CancellationToken ct)
    {
        try
        {
            return await _http.GetFromJsonAsync<JsonElement>(path, ct);
        }
        catch (HttpRequestException ex)
        {
            throw new MlServiceException(503, $"ML service is not reachable: {ex.Message}");
        }
        catch (TaskCanceledException) when (!ct.IsCancellationRequested)
        {
            throw new MlServiceException(504, "ML service did not answer in time");
        }
    }

    private static async Task<string> ReadDetailAsync(HttpResponseMessage response, CancellationToken ct)
    {
        var text = await response.Content.ReadAsStringAsync(ct);
        try
        {
            using var doc = JsonDocument.Parse(text);
            if (doc.RootElement.ValueKind == JsonValueKind.Object &&
                doc.RootElement.TryGetProperty("detail", out var detail))
            {
                return detail.ValueKind == JsonValueKind.String ? detail.GetString() ?? text : detail.ToString();
            }
        }
        catch (JsonException)
        {
            // not JSON - fall through and return the raw text
        }
        return text;
    }
}