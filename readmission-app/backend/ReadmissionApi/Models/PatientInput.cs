using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace ReadmissionApi.Models;

// One patient encounter at discharge. JSON names are EXACTLY the dataset column names the model expects.
public class PatientInput
{
    [JsonPropertyName("encounter_id")] public string? EncounterId { get; set; }

    [JsonPropertyName("race")] public string? Race { get; set; }
    [Required, JsonPropertyName("gender")] public string? Gender { get; set; }
    [Required, JsonPropertyName("age")] public string? Age { get; set; }

    [Required, JsonPropertyName("admission_type_id")] public int? AdmissionTypeId { get; set; }
    [Required, JsonPropertyName("discharge_disposition_id")] public int? DischargeDispositionId { get; set; }
    [Required, JsonPropertyName("admission_source_id")] public int? AdmissionSourceId { get; set; }
    [JsonPropertyName("medical_specialty")] public string? MedicalSpecialty { get; set; }

    [Required, Range(1, 14), JsonPropertyName("time_in_hospital")] public int? TimeInHospital { get; set; }
    [Required, Range(0, 500), JsonPropertyName("num_lab_procedures")] public int? NumLabProcedures { get; set; }
    [Required, Range(0, 100), JsonPropertyName("num_procedures")] public int? NumProcedures { get; set; }
    [Required, Range(0, 500), JsonPropertyName("num_medications")] public int? NumMedications { get; set; }
    [Required, Range(0, 500), JsonPropertyName("number_outpatient")] public int? NumberOutpatient { get; set; }
    [Required, Range(0, 500), JsonPropertyName("number_emergency")] public int? NumberEmergency { get; set; }
    [Required, Range(0, 500), JsonPropertyName("number_inpatient")] public int? NumberInpatient { get; set; }
    [Required, Range(1, 16), JsonPropertyName("number_diagnoses")] public int? NumberDiagnoses { get; set; }

    [JsonPropertyName("diag_1")] public string? Diag1 { get; set; }
    [JsonPropertyName("diag_2")] public string? Diag2 { get; set; }
    [JsonPropertyName("diag_3")] public string? Diag3 { get; set; }

    [JsonPropertyName("max_glu_serum")] public string MaxGluSerum { get; set; } = "None";
    [JsonPropertyName("A1Cresult")] public string A1CResult { get; set; } = "None";

    [JsonPropertyName("metformin")] public string Metformin { get; set; } = "No";
    [JsonPropertyName("repaglinide")] public string Repaglinide { get; set; } = "No";
    [JsonPropertyName("nateglinide")] public string Nateglinide { get; set; } = "No";
    [JsonPropertyName("chlorpropamide")] public string Chlorpropamide { get; set; } = "No";
    [JsonPropertyName("glimepiride")] public string Glimepiride { get; set; } = "No";
    [JsonPropertyName("acetohexamide")] public string Acetohexamide { get; set; } = "No";
    [JsonPropertyName("glipizide")] public string Glipizide { get; set; } = "No";
    [JsonPropertyName("glyburide")] public string Glyburide { get; set; } = "No";
    [JsonPropertyName("tolbutamide")] public string Tolbutamide { get; set; } = "No";
    [JsonPropertyName("pioglitazone")] public string Pioglitazone { get; set; } = "No";
    [JsonPropertyName("rosiglitazone")] public string Rosiglitazone { get; set; } = "No";
    [JsonPropertyName("acarbose")] public string Acarbose { get; set; } = "No";
    [JsonPropertyName("miglitol")] public string Miglitol { get; set; } = "No";
    [JsonPropertyName("troglitazone")] public string Troglitazone { get; set; } = "No";
    [JsonPropertyName("tolazamide")] public string Tolazamide { get; set; } = "No";
    [JsonPropertyName("examide")] public string Examide { get; set; } = "No";
    [JsonPropertyName("citoglipton")] public string Citoglipton { get; set; } = "No";
    [JsonPropertyName("insulin")] public string Insulin { get; set; } = "No";
    [JsonPropertyName("glyburide-metformin")] public string GlyburideMetformin { get; set; } = "No";
    [JsonPropertyName("glipizide-metformin")] public string GlipizideMetformin { get; set; } = "No";
    [JsonPropertyName("glimepiride-pioglitazone")] public string GlimepiridePioglitazone { get; set; } = "No";
    [JsonPropertyName("metformin-rosiglitazone")] public string MetforminRosiglitazone { get; set; } = "No";
    [JsonPropertyName("metformin-pioglitazone")] public string MetforminPioglitazone { get; set; } = "No";

    [JsonPropertyName("change")] public string Change { get; set; } = "No";
    [JsonPropertyName("diabetesMed")] public string DiabetesMed { get; set; } = "No";
}