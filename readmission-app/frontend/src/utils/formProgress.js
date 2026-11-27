import { REQUIRED_FIELDS, FIELD_LABELS } from "../constants/patientTemplates";

// How many required fields are filled in
export function countCompleted(form) {
  return REQUIRED_FIELDS.filter((key) => String(form[key] ?? "").trim() !== "").length;
}

// Full progress information including missing field names
export function getFormProgress(form) {
  const missing = REQUIRED_FIELDS.filter((key) => String(form[key] ?? "").trim() === "");
  const completed = REQUIRED_FIELDS.length - missing.length;
  const total = REQUIRED_FIELDS.length;
  const percentage = Math.round((completed / total) * 100);
  const isComplete = missing.length === 0;
  const missingLabels = missing.map((key) => FIELD_LABELS[key] || key);

  return {
    completed,
    total,
    percentage,
    isComplete,
    missing,
    missingLabels,
  };
}
