using System.Text.Json.Serialization;

namespace ReadmissionApi.Models;

public class TopFactor
{
    [JsonPropertyName("feature")] public string Feature { get; set; } = "";
    [JsonPropertyName("label")] public string Label { get; set; } = "";
    [JsonPropertyName("value")] public string Value { get; set; } = "";
    [JsonPropertyName("effect")] public string Effect { get; set; } = "";
    [JsonPropertyName("contribution")] public double Contribution { get; set; }
}

// Returned by the Python ML service and passed on unchanged to the React app
public class PredictionResult
{
    [JsonPropertyName("encounter_id")] public string? EncounterId { get; set; }
    [JsonPropertyName("risk_probability")] public double RiskProbability { get; set; }
    [JsonPropertyName("risk_percent")] public double RiskPercent { get; set; }
    [JsonPropertyName("risk_tier")] public string RiskTier { get; set; } = "";
    [JsonPropertyName("follow_up_flag")] public bool FollowUpFlag { get; set; }
    [JsonPropertyName("follow_up_threshold")] public double FollowUpThreshold { get; set; }
    [JsonPropertyName("top_factors")] public List<TopFactor> TopFactors { get; set; } = new();
    [JsonPropertyName("warnings")] public List<string> Warnings { get; set; } = new();
    [JsonPropertyName("model_name")] public string ModelName { get; set; } = "";
    [JsonPropertyName("feature_version")] public string FeatureVersion { get; set; } = "";
    [JsonPropertyName("disclaimer")] public string Disclaimer { get; set; } = "";
}

// What the backend keeps in its history (no clinical details are stored)
public class PredictionRecord
{
    [JsonPropertyName("id")] public int Id { get; set; }
    [JsonPropertyName("encounter_id")] public string? EncounterId { get; set; }
    [JsonPropertyName("risk_probability")] public double RiskProbability { get; set; }
    [JsonPropertyName("risk_tier")] public string RiskTier { get; set; } = "";
    [JsonPropertyName("follow_up_flag")] public bool FollowUpFlag { get; set; }
    [JsonPropertyName("created_at")] public DateTime CreatedAt { get; set; }
}