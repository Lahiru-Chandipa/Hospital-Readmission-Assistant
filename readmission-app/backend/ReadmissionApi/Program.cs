using Microsoft.AspNetCore.Mvc;
using ReadmissionApi.Services;

var builder = WebApplication.CreateBuilder(args);

// Controllers + one readable error message when the request fails validation
// (e.g. "TimeInHospital: The field TimeInHospital must be between 1 and 14.")
builder.Services.AddControllers().ConfigureApiBehaviorOptions(options =>
{
    options.InvalidModelStateResponseFactory = context =>
    {
        var messages = context.ModelState
            .Where(entry => entry.Value is { Errors.Count: > 0 })
            .Select(entry => $"{entry.Key.TrimStart('$', '.')}: {entry.Value!.Errors[0].ErrorMessage}");
        return new BadRequestObjectResult(new { detail = string.Join("; ", messages) });
    };
});

// Typed HttpClient for the Python ML service (address comes from appsettings.json)
builder.Services.AddHttpClient<MlServiceClient>(client =>
{
    client.BaseAddress = new Uri(builder.Configuration["MlService:BaseUrl"] ?? "http://localhost:8000/");
    client.Timeout = TimeSpan.FromSeconds(30);
});
builder.Services.AddSingleton<PredictionStore>();

// Allow the React app to call this API from the browser
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
                     ?? new[] { "http://localhost:5173" };
builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy => policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod());
});

var app = builder.Build();

app.UseCors("Frontend");
app.MapControllers();

app.Run();