using Microsoft.AspNetCore.Mvc;
using ReadmissionApi.Models;
using ReadmissionApi.Services;

namespace ReadmissionApi.Controllers;

[ApiController]
[Route("api")]
public class PredictionsController : ControllerBase
{
    private readonly MlServiceClient _ml;
    private readonly PredictionStore _store;
    private readonly ILogger<PredictionsController> _logger;

    public PredictionsController(MlServiceClient ml, PredictionStore store, ILogger<PredictionsController> logger)
    {
        _ml = ml;
        _store = store;
        _logger = logger;
    }

    // POST /api/predictions  -> risk %, tier, follow-up flag and top reasons for one encounter
    [HttpPost("predictions")]
    public async Task<ActionResult<PredictionResult>> Predict([FromBody] PatientInput input, CancellationToken ct)
    {
        try
        {
            var result = await _ml.PredictAsync(input, ct);
            _store.Add(result);
            _logger.LogInformation("Prediction {Tier} {Risk:P1} for encounter {Encounter}",
                result.RiskTier, result.RiskProbability, result.EncounterId ?? "-");
            return Ok(result);
        }
        catch (MlServiceException ex)
        {
            _logger.LogWarning("Prediction failed: {Message}", ex.Message);
            return StatusCode(ex.StatusCode, new { detail = ex.Message });
        }
    }

    // GET /api/predictions/history?take=20
    [HttpGet("predictions/history")]
    public ActionResult<IEnumerable<PredictionRecord>> History([FromQuery] int take = 20)
    {
        return Ok(_store.Recent(Math.Clamp(take, 1, 200)));
    }

    // GET /api/model-info  -> model name, thresholds, cross-validated performance, model card
    [HttpGet("model-info")]
    public async Task<IActionResult> ModelInfo(CancellationToken ct)
    {
        try
        {
            return Ok(await _ml.GetJsonAsync("model-info", ct));
        }
        catch (MlServiceException ex)
        {
            return StatusCode(ex.StatusCode, new { detail = ex.Message });
        }
    }

    // GET /api/health  -> is the backend up, and can it reach the ML service?
    [HttpGet("health")]
    public async Task<IActionResult> Health(CancellationToken ct)
    {
        try
        {
            var ml = await _ml.GetJsonAsync("health", ct);
            return Ok(new { api = "ok", ml_service = ml });
        }
        catch (MlServiceException ex)
        {
            return StatusCode(503, new { api = "ok", ml_service = "unavailable", detail = ex.Message });
        }
    }
}