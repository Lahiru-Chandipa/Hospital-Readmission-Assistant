// All calls go to the .NET backend (Vite forwards /api to http://localhost:5080 during development)
import { UNKNOWN } from "../constants/formOptions";
import { anyDoseChange, anyMedicationGiven } from "../utils/medicationRules";

async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body.detail || body.title || `Request failed (${response.status})`);
  }
  return body;
}

const NUMBER_FIELDS = ["admission_type_id", "admission_source_id", "discharge_disposition_id", "time_in_hospital",
  "num_lab_procedures", "num_procedures", "num_medications", "number_diagnoses", "number_outpatient",
  "number_emergency", "number_inpatient"];

// Convert the form state into the JSON the model expects
export function toPayload(form) {
  const payload = { ...form };
  for (const key of ["encounter_id", "race", "medical_specialty", "diag_1", "diag_2", "diag_3"]) {
    const text = String(payload[key] ?? "").trim();
    payload[key] = text === "" || text === UNKNOWN ? null : text;           // unknown / empty -> missing
  }
  for (const key of ["diag_1", "diag_2", "diag_3"]) {
    if (payload[key]) payload[key] = payload[key].toUpperCase();            // v57 -> V57
  }
  for (const key of NUMBER_FIELDS) payload[key] = Number(payload[key]);
  // Same rules as the training data:
  //   diabetesMed = "Yes" exactly when at least one drug is not "No"
  //   change = "Ch" when a dose went up/down; always "No" when no diabetes drug was given
  payload.diabetesMed = anyMedicationGiven(form) ? "Yes" : "No";
  payload.change = anyDoseChange(form) ? "Ch" : anyMedicationGiven(form) ? form.change : "No";
  return payload;
}

export const predict = (form) => request("/predictions", { method: "POST", body: JSON.stringify(toPayload(form)) });
export const getHistory = () => request("/predictions/history");
export const getModelInfo = () => request("/model-info");