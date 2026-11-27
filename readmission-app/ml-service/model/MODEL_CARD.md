# Model Card - 30-Day Readmission Risk (Diabetes 130-US Hospitals)

## Intended use
- **Users:** discharge-planning / care-coordination teams.
- **Purpose:** rank diabetic inpatients at discharge so that limited follow-up capacity (top 20%)
  goes to those at highest risk of 30-day readmission.
- **Decision support only.** Clinicians make every decision; the score never withholds care.

## Out of scope
Patients who died or were discharged to hospice; children (very few in data); non-diabetic patients;
insurance, pricing or admission decisions; any use without local re-validation.

## Model
XGBoost (scikit-learn pipeline, xgboost 3.4.1), 34 features from
45 raw fields. Trained on 79,309 encounters; patient-grouped 5-fold CV for selection.

## Performance (held-out test set, 20,031 encounters from unseen patients)
- ROC-AUC 0.665 (95% CI 0.651-0.679); PR-AUC 0.227 (no-skill 0.116)
- Top-20% flag: precision 22.3%, recall 40.1%, lift 1.93x
- Risk tiers (observed readmission): Low 6.9% | Medium 11.7% | High 22.3%
- Calibration: mean predicted 11.5% vs observed 11.6%

## Fairness (test set, groups >= 1,000)
Gender Female: recall 0.41, flagged 22%; Gender Male: recall 0.39, flagged 19%; Race Caucasian: recall 0.40, flagged 21%; Race AfricanAmerican: recall 0.42, flagged 23%; Age band 50-69: recall 0.39, flagged 19%; Age band 70-79: recall 0.41, flagged 22%; Age band 80+: recall 0.35, flagged 24%; Age band <50: recall 0.47, flagged 20%
Weakest group: age 80+ (ROC-AUC 0.59).

## Main drivers (SHAP)
number_inpatient, discharge_group, total_prior_visits, diag_1_group, time_in_hospital, age_years

## Limitations
- Collected 1999-2008 in US hospitals; care practice and populations have changed
- Readmissions to OTHER hospitals are not recorded (outcome may be under-counted)
- No admission dates: a time-based (temporal) validation was impossible
- Key drivers missing: social support, medication adherence, follow-up care, lab trends
- weight (97%) and payer (40%) missing; medical_specialty missing for ~49%
- Moderate discrimination: test ROC-AUC 0.665, PR-AUC 0.227; ~4 in 5 flagged patients are not readmitted
- Internal validation only (same hospitals and years); no external validation
- SHAP and profiles show associations learned by the model, not causes
- Follow-up capacity of 20% is an assumption; the hospital must set the real value
- Small racial groups (Asian, Hispanic, Other) too small for reliable fairness estimates

## Monitoring before and after deployment
Re-validate on local recent data; track calibration, flag rate and recall by age/gender/race monthly;
retrain if performance or input distributions drift.
