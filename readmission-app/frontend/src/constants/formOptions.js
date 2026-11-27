// Dropdown / button options. `value` is EXACTLY the code used in the training data; `label` is what users see.

export const UNKNOWN = "unknown";   // sent to the model as "missing"

export const AGE_BANDS = ["[0-10)", "[10-20)", "[20-30)", "[30-40)", "[40-50)", "[50-60)", "[60-70)", "[70-80)",
  "[80-90)", "[90-100)"].map((band) => {
  const [low, high] = band.slice(1, -1).split("-").map(Number);
  return { value: band, label: `${low}-${high - 1} years` };
});

export const GENDERS = [{ value: "Female", label: "Female" }, { value: "Male", label: "Male" }];

export const RACES = [
  { value: "Caucasian", label: "Caucasian" },
  { value: "AfricanAmerican", label: "African American" },
  { value: "Hispanic", label: "Hispanic" },
  { value: "Asian", label: "Asian" },
  { value: "Other", label: "Other" },
  { value: UNKNOWN, label: "Unknown / not recorded" },
];

export const ADMISSION_TYPES = [
  { value: 1, label: "Emergency" }, { value: 2, label: "Urgent" }, { value: 3, label: "Elective" },
  { value: 7, label: "Trauma center" }, { value: 4, label: "Newborn" },
  { value: 5, label: "Not available" }, { value: 6, label: "Not recorded (NULL)" }, { value: 8, label: "Not mapped" },
];

export const ADMISSION_SOURCES = [
  { value: 7, label: "Emergency room" }, { value: 1, label: "Physician referral" },
  { value: 2, label: "Clinic referral" }, { value: 3, label: "HMO referral" },
  { value: 4, label: "Transfer from a hospital" }, { value: 5, label: "Transfer from a skilled nursing facility" },
  { value: 6, label: "Transfer from another health care facility" }, { value: 8, label: "Court / law enforcement" },
  { value: 9, label: "Not available" }, { value: 17, label: "Not recorded (NULL)" }, { value: 20, label: "Not mapped" },
];

// Expired (11, 19, 20, 21) and hospice (13, 14) are outside the model's scope and are not offered.
export const DISCHARGE_DISPOSITIONS = [
  { value: 1, label: "Home" }, { value: 6, label: "Home with home health service" },
  { value: 8, label: "Home under care of home IV provider" }, { value: 3, label: "Skilled nursing facility" },
  { value: 4, label: "Intermediate care facility" }, { value: 5, label: "Another inpatient care institution" },
  { value: 22, label: "Rehab facility / unit" }, { value: 23, label: "Long-term care hospital" },
  { value: 24, label: "Nursing facility (Medicaid only)" }, { value: 2, label: "Another short-term hospital" },
  { value: 28, label: "Psychiatric hospital / unit" }, { value: 7, label: "Left against medical advice" },
  { value: 18, label: "Not recorded (NULL)" }, { value: 25, label: "Not mapped" },
];

export const SPECIALTIES = [
  ["InternalMedicine", "Internal medicine"], ["Emergency/Trauma", "Emergency / trauma"],
  ["Family/GeneralPractice", "Family / general practice"], ["Cardiology", "Cardiology"],
  ["Surgery-General", "General surgery"], ["Nephrology", "Nephrology"], ["Orthopedics", "Orthopedics"],
  ["Orthopedics-Reconstructive", "Orthopedics (reconstructive)"], ["Radiologist", "Radiology"],
  ["Pulmonology", "Pulmonology"], ["Psychiatry", "Psychiatry"], ["Urology", "Urology"],
  ["ObstetricsandGynecology", "Obstetrics and gynecology"],
  ["Surgery-Cardiovascular/Thoracic", "Cardiovascular / thoracic surgery"],
  ["Gastroenterology", "Gastroenterology"], ["Surgery-Vascular", "Vascular surgery"],
  ["Surgery-Neuro", "Neurosurgery"], ["PhysicalMedicineandRehabilitation", "Physical medicine and rehabilitation"],
  ["Oncology", "Oncology"], ["Pediatrics", "Pediatrics"],
].map(([value, label]) => ({ value, label })).concat([{ value: UNKNOWN, label: "Unknown / not recorded" }]);

export const LAB_A1C = [
  { value: "None", label: "Not tested" }, { value: "Norm", label: "Normal" },
  { value: ">7", label: "> 7%" }, { value: ">8", label: "> 8%" },
];
export const LAB_GLUCOSE = [
  { value: "None", label: "Not tested" }, { value: "Norm", label: "Normal" },
  { value: ">200", label: "> 200" }, { value: ">300", label: "> 300" },
];
export const MED_CHANGE = [{ value: "No", label: "No" }, { value: "Ch", label: "Yes" }];
export const MED_STATUS = [
  { value: "No", label: "Not given" }, { value: "Steady", label: "Steady" },
  { value: "Up", label: "Dose up" }, { value: "Down", label: "Dose down" },
];

const med = (key, label) => ({ key, label });
export const MAIN_MEDICATIONS = [
  med("insulin", "Insulin"), med("metformin", "Metformin"), med("glipizide", "Glipizide"),
  med("glyburide", "Glyburide"), med("pioglitazone", "Pioglitazone"), med("rosiglitazone", "Rosiglitazone"),
  med("glimepiride", "Glimepiride"), med("repaglinide", "Repaglinide"),
];
export const OTHER_MEDICATIONS = [
  med("nateglinide", "Nateglinide"), med("chlorpropamide", "Chlorpropamide"), med("acetohexamide", "Acetohexamide"),
  med("tolbutamide", "Tolbutamide"), med("acarbose", "Acarbose"), med("miglitol", "Miglitol"),
  med("troglitazone", "Troglitazone"), med("tolazamide", "Tolazamide"), med("examide", "Examide"),
  med("citoglipton", "Citoglipton"), med("glyburide-metformin", "Glyburide-metformin"),
  med("glipizide-metformin", "Glipizide-metformin"), med("glimepiride-pioglitazone", "Glimepiride-pioglitazone"),
  med("metformin-rosiglitazone", "Metformin-rosiglitazone"), med("metformin-pioglitazone", "Metformin-pioglitazone"),
];
export const ALL_MEDICATIONS = [...MAIN_MEDICATIONS, ...OTHER_MEDICATIONS];

// Most frequent primary diagnoses in the dataset (suggestions only; any valid ICD-9 code is accepted)
export const COMMON_DIAGNOSES = [
  ["428", "Heart failure"], ["414", "Coronary atherosclerosis"], ["786", "Chest pain / respiratory symptoms"],
  ["410", "Acute myocardial infarction"], ["486", "Pneumonia"], ["427", "Cardiac dysrhythmia"],
  ["491", "Chronic bronchitis / COPD"], ["715", "Osteoarthritis"], ["682", "Cellulitis"],
  ["434", "Cerebral artery occlusion (stroke)"], ["780", "General symptoms"], ["996", "Complication of device / implant"],
  ["276", "Fluid / electrolyte disorder"], ["38", "Septicaemia"], ["250.8", "Diabetes with other complications"],
  ["250.6", "Diabetes with neurological complications"], ["599", "Urinary tract disorder"],
  ["584", "Acute kidney failure"], ["V57", "Rehabilitation care"], ["518", "Lung disease (other)"],
].map(([code, label]) => ({ code, label }));

// Allowed ranges = smallest and largest values seen in the training data
export const NUMBER_LIMITS = {
  time_in_hospital: [1, 14], num_lab_procedures: [1, 132], num_procedures: [0, 6], num_medications: [1, 81],
  number_diagnoses: [1, 16], number_inpatient: [0, 21], number_emergency: [0, 76], number_outpatient: [0, 42],
};