import Field from "./Field";
import FormSection from "./FormSection";
import SelectInput from "./SelectInput";
import NumberInput from "./NumberInput";
import TextInput from "./TextInput";
import SegmentedControl from "./SegmentedControl";
import MedicationList from "./MedicationList";
import {
  AGE_BANDS, GENDERS, RACES, ADMISSION_TYPES, ADMISSION_SOURCES, DISCHARGE_DISPOSITIONS, SPECIALTIES,
  LAB_A1C, LAB_GLUCOSE, MED_CHANGE, COMMON_DIAGNOSES, NUMBER_LIMITS, ALL_MEDICATIONS
} from "../../constants/formOptions";
import { anyDoseChange, anyMedicationGiven } from "../../utils/medicationRules";

export const FORM_ID = "patient-form";

// Common primary diagnoses with 1-click fill pills
const POPULAR_DIAGNOSES = [
  { code: "428", label: "Heart Failure" },
  { code: "414", label: "CAD / Atherosclerosis" },
  { code: "486", label: "Pneumonia" },
  { code: "250.8", label: "Diabetes w/ Complication" },
  { code: "491", label: "COPD" },
  { code: "584", label: "Acute Kidney Failure" },
];

export default function PatientForm({ form, onFieldChange: set, onSubmit }) {
  const doseChanged = anyDoseChange(form);
  const medsGiven = anyMedicationGiven(form);
  // Same rules as the training data: a dose change always means "Ch"; no medication always means "No"
  const changeValue = doseChanged ? "Ch" : medsGiven ? form.change : "No";

  // Calculate count of active prescribed diabetes medications
  const activeMedsCount = ALL_MEDICATIONS.filter((m) => form[m.key] && form[m.key] !== "No").length;

  const scrollToSection = (id) => (e) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const number = (key, label, extra = {}) => (
    <Field label={label} hint={extra.hint}>
      <NumberInput value={form[key]} onChange={set(key)} limits={NUMBER_LIMITS[key]} unit={extra.unit} />
    </Field>
  );

  return (
    <form id={FORM_ID} className="form-grid" onSubmit={onSubmit}>
      {/* Quick Jump Navigation Pill Bar */}
      <div className="section-nav-wrapper">
        <nav className="section-nav" aria-label="Form sections navigation">
          <a href="#sec-patient" onClick={scrollToSection("sec-patient")} className="nav-pill">
            <span className="nav-num">1</span> Demographics
          </a>
          <a href="#sec-admission" onClick={scrollToSection("sec-admission")} className="nav-pill">
            <span className="nav-num">2</span> Admission & Discharge
          </a>
          <a href="#sec-stay" onClick={scrollToSection("sec-stay")} className="nav-pill">
            <span className="nav-num">3</span> Hospital Stay
          </a>
          <a href="#sec-prior" onClick={scrollToSection("sec-prior")} className="nav-pill">
            <span className="nav-num">4</span> Prior Visits
          </a>
          <a href="#sec-diagnoses" onClick={scrollToSection("sec-diagnoses")} className="nav-pill">
            <span className="nav-num">5</span> Diagnoses & Labs
          </a>
          <a href="#sec-medications" onClick={scrollToSection("sec-medications")} className="nav-pill">
            <span className="nav-num">6</span> Medications
          </a>
        </nav>
      </div>

      {/* Step 1: Patient Demographics */}
      <FormSection
        id="sec-patient"
        step="1"
        title="Patient Demographics"
        icon={
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        }
      >
        <Field label="Age">
          <SelectInput value={form.age} onChange={set("age")} options={AGE_BANDS} />
        </Field>
        <Field label="Gender" group>
          <SegmentedControl name="gender" value={form.gender} onChange={set("gender")} options={GENDERS} required />
        </Field>
        <Field label="Race">
          <SelectInput value={form.race} onChange={set("race")} options={RACES} />
        </Field>
        <Field label="Encounter reference" optional hint="Internal hospital ID — not sent to the predictive model">
          <TextInput value={form.encounter_id} onChange={set("encounter_id")} placeholder="e.g. 134913114" />
        </Field>
      </FormSection>

      {/* Step 2: Admission and Discharge */}
      <FormSection
        id="sec-admission"
        step="2"
        title="Admission & Discharge Details"
        icon={
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 21h18M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16M9 9h6M9 13h6M9 17h6" />
          </svg>
        }
      >
        <Field label="Admission type">
          <SelectInput value={form.admission_type_id} onChange={set("admission_type_id")} options={ADMISSION_TYPES} />
        </Field>
        <Field label="Admitted from">
          <SelectInput value={form.admission_source_id} onChange={set("admission_source_id")} options={ADMISSION_SOURCES} />
        </Field>
        <Field label="Discharged to" hint="Hospice and expired patients are outside the prediction scope">
          <SelectInput value={form.discharge_disposition_id} onChange={set("discharge_disposition_id")} options={DISCHARGE_DISPOSITIONS} />
        </Field>
        <Field label="Admitting specialty">
          <SelectInput value={form.medical_specialty} onChange={set("medical_specialty")} options={SPECIALTIES} />
        </Field>
      </FormSection>

      {/* Step 3: Current Stay Metrics */}
      <FormSection
        id="sec-stay"
        step="3"
        title="Current Hospital Stay"
        columns={3}
        icon={
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        }
      >
        {number("time_in_hospital", "Length of stay", { unit: "days" })}
        {number("num_lab_procedures", "Lab tests performed")}
        {number("num_procedures", "Non-lab procedures", { hint: "Surgeries, imaging, biopsies" })}
        {number("num_medications", "Medications administered", { hint: "Distinct non-diabetic & diabetic drugs" })}
        {number("number_diagnoses", "Total diagnoses recorded")}
      </FormSection>

      {/* Step 4: Visits in Prior Year */}
      <FormSection
        id="sec-prior"
        step="4"
        title="Visits in Past 12 Months"
        columns={3}
        description="Prior inpatient stays are consistently the strongest historical predictor of readmission."
        icon={
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        }
      >
        {number("number_inpatient", "Prior inpatient stays")}
        {number("number_emergency", "Prior ER visits")}
        {number("number_outpatient", "Prior outpatient visits")}
      </FormSection>

      {/* Step 5: Diagnoses and Laboratory Findings */}
      <FormSection
        id="sec-diagnoses"
        step="5"
        title="Diagnoses & Laboratory Findings"
        wide
        columns={3}
        description="Standard ICD-9 diagnostic codes and glycemic blood assays recorded during this hospital encounter."
        icon={
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3" />
            <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4" />
            <circle cx="20" cy="10" r="2" />
          </svg>
        }
      >
        <Field label="Primary diagnosis" optional hint="Most significant condition treated during this encounter">
          <TextInput value={form.diag_1} onChange={set("diag_1")} placeholder="e.g. 428 or 250.8"
                     suggestions={COMMON_DIAGNOSES} listId="icd9-codes" />
          <div className="quick-chip-row">
            <span className="chip-label">Quick select:</span>
            {POPULAR_DIAGNOSES.map((d) => (
              <button
                key={d.code}
                type="button"
                className={`diagnosis-chip${form.diag_1 === d.code ? " is-selected" : ""}`}
                onClick={() => set("diag_1")(d.code)}
                title={d.label}
              >
                {d.code} · {d.label}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Secondary diagnosis" optional hint="Comorbid condition">
          <TextInput value={form.diag_2} onChange={set("diag_2")} placeholder="e.g. 250.83"
                     suggestions={COMMON_DIAGNOSES} listId="icd9-codes-2" />
        </Field>

        <Field label="Additional diagnosis" optional hint="Tertiary or contributing factor">
          <TextInput value={form.diag_3} onChange={set("diag_3")} placeholder="e.g. V57"
                     suggestions={COMMON_DIAGNOSES} listId="icd9-codes-3" />
        </Field>

        <Field label="HbA1c assay result" group hint="Glycated hemoglobin test result">
          <SegmentedControl name="A1Cresult" value={form.A1Cresult} onChange={set("A1Cresult")} options={LAB_A1C}
                            neutral="None" />
        </Field>

        <Field label="Max glucose serum (mg/dL)" group hint="Peak blood sugar test result">
          <SegmentedControl name="max_glu_serum" value={form.max_glu_serum} onChange={set("max_glu_serum")}
                            options={LAB_GLUCOSE} neutral="None" />
        </Field>
      </FormSection>

      {/* Step 6: Diabetes Medication */}
      <FormSection
        id="sec-medications"
        step="6"
        title="Diabetes Medications & Regimen Status"
        wide
        columns={1}
        description="Prescription status of each antidiabetic medication at discharge. Select dosage trajectory if altered."
        icon={
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
            <path d="m8.5 8.5 7 7" />
          </svg>
        }
      >
        <MedicationList form={form} onFieldChange={set} />

        <div className="med-summary">
          <Field
            label="Diabetes medication changed during hospital stay?"
            group
            hint={
              doseChanged
                ? "Automatically tagged as 'Yes' because an individual medication dose was increased or decreased."
                : !medsGiven
                ? "No antidiabetic drug was prescribed for this encounter."
                : "Manual confirmation of change"
            }
          >
            <SegmentedControl
              name="change"
              value={changeValue}
              onChange={set("change")}
              options={MED_CHANGE}
              disabled={doseChanged || !medsGiven}
              neutral="No"
            />
          </Field>

          <div className="med-stat-badge">
            <span className="med-stat-num">{activeMedsCount}</span>
            <div className="med-stat-desc">
              <strong>Active Diabetes Drugs</strong>
              <span>Status: {medsGiven ? "On antidiabetic therapy" : "No diabetes meds given"}</span>
            </div>
          </div>
        </div>
      </FormSection>
    </form>
  );
}
