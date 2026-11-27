// Empty form, required fields and three demo patients (Low, Moderate, High risk)
import { ALL_MEDICATIONS } from "./formOptions";

const ALL_MEDS_NOT_GIVEN = Object.fromEntries(ALL_MEDICATIONS.map((m) => [m.key, "No"]));

// Blank form: nothing is pre-selected except "Not given" for medications and "Not tested" for labs
export const EMPTY_PATIENT = {
  encounter_id: "", age: "", gender: "", race: "",
  admission_type_id: "", admission_source_id: "", discharge_disposition_id: "", medical_specialty: "",
  time_in_hospital: "", num_lab_procedures: "", num_procedures: "", num_medications: "", number_diagnoses: "",
  number_inpatient: "", number_emergency: "", number_outpatient: "",
  diag_1: "", diag_2: "", diag_3: "", A1Cresult: "None", max_glu_serum: "None",
  ...ALL_MEDS_NOT_GIVEN, change: "No",
};

// Fields that must be filled before predicting (used for the progress indicator)
export const REQUIRED_FIELDS = [
  "age", "gender", "race", "admission_type_id", "admission_source_id",
  "discharge_disposition_id", "medical_specialty", "time_in_hospital",
  "num_lab_procedures", "num_procedures", "num_medications", "number_diagnoses",
  "number_inpatient", "number_emergency", "number_outpatient"
];

// Human-friendly labels for required fields (for validation feedback)
export const FIELD_LABELS = {
  age: "Age",
  gender: "Gender",
  race: "Race",
  admission_type_id: "Admission type",
  admission_source_id: "Admitted from",
  discharge_disposition_id: "Discharged to",
  medical_specialty: "Admitting specialty",
  time_in_hospital: "Length of stay",
  num_lab_procedures: "Lab tests",
  num_procedures: "Procedures",
  num_medications: "Medications count",
  number_diagnoses: "Diagnoses count",
  number_inpatient: "Prior inpatient stays",
  number_emergency: "Prior emergency visits",
  number_outpatient: "Prior outpatient visits",
};

// Real (de-identified) test encounters illustrating Low, Moderate, and High readmission risks
export const EXAMPLE_PATIENTS = {
  "Low-risk": {
    ...EMPTY_PATIENT, encounter_id: "337778618", race: "AfricanAmerican", gender: "Female", age: "[50-60)",
    admission_type_id: 3, discharge_disposition_id: 1, admission_source_id: 1, medical_specialty: "InternalMedicine",
    time_in_hospital: 2, num_lab_procedures: 33, num_procedures: 0, num_medications: 1, number_outpatient: 0,
    number_emergency: 0, number_inpatient: 0, number_diagnoses: 8, diag_1: "786", diag_2: "729", diag_3: "782",
    A1Cresult: ">7", change: "No",
  },
  "Moderate-risk": {
    ...EMPTY_PATIENT, encounter_id: "248910452", race: "Caucasian", gender: "Male", age: "[60-70)",
    admission_type_id: 1, discharge_disposition_id: 1, admission_source_id: 7, medical_specialty: "InternalMedicine",
    time_in_hospital: 4, num_lab_procedures: 48, num_procedures: 1, num_medications: 16, number_outpatient: 1,
    number_emergency: 1, number_inpatient: 1, number_diagnoses: 7, diag_1: "414", diag_2: "250.00", diag_3: "401",
    metformin: "Steady", change: "No",
  },
  "High-risk": {
    ...EMPTY_PATIENT, encounter_id: "134913114", race: "AfricanAmerican", gender: "Female", age: "[40-50)",
    admission_type_id: 1, discharge_disposition_id: 1, admission_source_id: 4, medical_specialty: "Nephrology",
    time_in_hospital: 10, num_lab_procedures: 29, num_procedures: 3, num_medications: 33, number_outpatient: 1,
    number_emergency: 0, number_inpatient: 9, number_diagnoses: 9, diag_1: "486", diag_2: "790", diag_3: "996",
    insulin: "Down", change: "Ch",
  },
};
