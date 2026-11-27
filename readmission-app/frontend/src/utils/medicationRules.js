// Rules that hold in every record of the training data, so the form applies them automatically
import { ALL_MEDICATIONS } from "../constants/formOptions";

// diabetesMed = "Yes" exactly when at least one diabetes drug is not "No"
export const anyMedicationGiven = (form) => ALL_MEDICATIONS.some((m) => form[m.key] !== "No");

// A dose going up or down always counts as a medication change ("Ch")
export const anyDoseChange = (form) => ALL_MEDICATIONS.some((m) => form[m.key] === "Up" || form[m.key] === "Down");