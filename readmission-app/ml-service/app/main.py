"""
Readmission Risk - ML prediction service (FastAPI)

Loads the frozen model bundle exported by the notebook (Phase 11) and serves predictions.
It uses the SAME readmission_features.py and readmission_scoring.py files as the notebook,
so every prediction is identical to the notebook's.

Endpoints
  GET  /health        -> service and model status
  GET  /model-info    -> model version, thresholds, test performance, model card
  POST /predict       -> one patient encounter -> risk %, tier, follow-up flag, top reasons
"""
import json
import re
import sys
from pathlib import Path
from typing import List, Optional

import joblib
import numpy as np
import pandas as pd
import sklearn
import xgboost
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict, Field

# ------------------------------------------------------------------
# 1. Load the model bundle (folder ../model next to this app folder)
# ------------------------------------------------------------------
MODEL_DIR = Path(__file__).resolve().parent.parent / "model"
sys.path.insert(0, str(MODEL_DIR))            # makes readmission_features / readmission_scoring importable
import readmission_features as rf             # noqa: E402  (must come after sys.path change)
import readmission_scoring as rs              # noqa: E402

with open(MODEL_DIR / "model_metadata.json") as f:
    METADATA = json.load(f)

# The model must run with the SAME library versions it was trained with (guarantees identical output)
for lib, installed in {"scikit-learn": sklearn.__version__, "xgboost": xgboost.__version__}.items():
    expected = METADATA["library_versions"][lib]
    if installed != expected:
        raise RuntimeError(f"{lib} {installed} installed but the model was trained with {expected}. "
                           f"Install the versions in requirements.txt.")

MODEL = joblib.load(MODEL_DIR / "readmission_model.joblib")
PREP = MODEL.named_steps["prep"].named_steps["preprocess"]
BOOSTER = MODEL.named_steps["model"].get_booster() if METADATA["model_family"] == "XGBoost" else None
MODEL_COLUMNS = list(PREP.get_feature_names_out())
COLUMN_TO_FEATURE = {c: next(f for f in sorted(rf.FEATURE_COLUMNS, key=len, reverse=True)
                             if c == f or c.startswith(f + "_")) for c in MODEL_COLUMNS}
MODEL_CARD = (MODEL_DIR / "MODEL_CARD.md").read_text() if (MODEL_DIR / "MODEL_CARD.md").exists() else ""

FEATURE_LABELS = {
    "number_inpatient": "Inpatient stays in previous year", "number_emergency": "Emergency visits in previous year",
    "number_outpatient": "Outpatient visits in previous year", "total_prior_visits": "Total visits in previous year",
    "discharge_group": "Discharge destination", "diag_1_group": "Primary diagnosis group",
    "diag_2_group": "Secondary diagnosis group", "diag_3_group": "Additional diagnosis group",
    "time_in_hospital": "Length of stay (days)", "age_years": "Age (years, band midpoint)",
    "number_diagnoses": "Number of diagnoses", "num_medications": "Number of medications",
    "num_lab_procedures": "Number of lab tests", "num_procedures": "Number of procedures",
    "n_diabetes_meds": "Number of diabetes drugs", "n_med_dose_changes": "Diabetes drugs with dose change",
    "medical_specialty": "Admitting specialty", "admission_type": "Admission type",
    "admission_source": "Admission source", "A1Cresult": "HbA1c result", "max_glu_serum": "Glucose serum result",
    "insulin": "Insulin", "metformin": "Metformin", "race": "Race", "is_male": "Male",
    "med_changed": "Diabetes medication changed", "on_diabetes_med": "On diabetes medication",
    "glucose_tested": "Any glucose test done",
}

# Value ranges seen in the training data. Trees cannot extrapolate: a value above the maximum is scored
# exactly like the maximum, so the API warns the user instead of silently pretending to know.
TRAINING_RANGES = {
    "time_in_hospital": (1, 14), "num_lab_procedures": (1, 132), "num_procedures": (0, 6),
    "num_medications": (1, 81), "number_outpatient": (0, 42), "number_emergency": (0, 76),
    "number_inpatient": (0, 21), "number_diagnoses": (1, 16),
}
ICD9_PATTERN = re.compile(r"^(V\d{2}(\.\d{1,2})?|E\d{3}(\.\d)?|\d{1,3}(\.\d{1,2})?)$")   # e.g. 428, 250.83, V57, E888

# ------------------------------------------------------------------
# 2. Request / response schemas (field names = raw dataset column names)
# ------------------------------------------------------------------
MED = Field(default="No", description="No / Steady / Up / Down")


class PatientInput(BaseModel):
    model_config = ConfigDict(populate_by_name=True, extra="forbid")

    encounter_id: Optional[str] = Field(default=None, description="Optional reference, NOT used by the model")
    race: Optional[str] = None
    gender: str
    age: str = Field(description="e.g. [70-80)")
    admission_type_id: int
    discharge_disposition_id: int
    admission_source_id: int
    medical_specialty: Optional[str] = None
    time_in_hospital: int
    num_lab_procedures: int
    num_procedures: int
    num_medications: int
    number_outpatient: int
    number_emergency: int
    number_inpatient: int
    number_diagnoses: int
    diag_1: Optional[str] = None
    diag_2: Optional[str] = None
    diag_3: Optional[str] = None
    max_glu_serum: str = "None"
    A1Cresult: str = "None"
    metformin: str = MED
    repaglinide: str = MED
    nateglinide: str = MED
    chlorpropamide: str = MED
    glimepiride: str = MED
    acetohexamide: str = MED
    glipizide: str = MED
    glyburide: str = MED
    tolbutamide: str = MED
    pioglitazone: str = MED
    rosiglitazone: str = MED
    acarbose: str = MED
    miglitol: str = MED
    troglitazone: str = MED
    tolazamide: str = MED
    examide: str = MED
    citoglipton: str = MED
    insulin: str = MED
    glyburide_metformin: str = Field(default="No", alias="glyburide-metformin")
    glipizide_metformin: str = Field(default="No", alias="glipizide-metformin")
    glimepiride_pioglitazone: str = Field(default="No", alias="glimepiride-pioglitazone")
    metformin_rosiglitazone: str = Field(default="No", alias="metformin-rosiglitazone")
    metformin_pioglitazone: str = Field(default="No", alias="metformin-pioglitazone")
    change: str = "No"
    diabetesMed: str = "No"


class Factor(BaseModel):
    feature: str
    label: str
    value: str
    effect: str
    contribution: float


class PredictionResult(BaseModel):
    encounter_id: Optional[str]
    risk_probability: float
    risk_percent: float
    risk_tier: str
    follow_up_flag: bool
    follow_up_threshold: float
    top_factors: List[Factor]
    warnings: List[str]
    model_name: str
    feature_version: str
    disclaimer: str


# ------------------------------------------------------------------
# 3. Prediction logic
# ------------------------------------------------------------------
def check_input(p: PatientInput) -> List[str]:
    """Reject malformed diagnosis codes; return warnings for values outside the training range."""
    for col in ["diag_1", "diag_2", "diag_3"]:
        code = getattr(p, col)
        if code is not None and code.strip() != "":
            code = code.strip().upper()
            if not ICD9_PATTERN.match(code):
                raise HTTPException(status_code=422, detail=f"{col}: '{code}' is not a valid ICD-9 code (e.g. 428, 250.83, V57)")
            setattr(p, col, code)
    warnings = []
    for col, (low, high) in TRAINING_RANGES.items():
        value = getattr(p, col)
        if value < low or value > high:
            warnings.append(f"{col} = {value} is outside the training range {low}-{high}; "
                            f"the model scores it like the nearest value seen in training.")
    return warnings


def to_frame(p: PatientInput) -> pd.DataFrame:
    row = p.model_dump(by_alias=True, exclude={"encounter_id"})
    df = pd.DataFrame([row])[rf.RAW_INPUT_COLUMNS]
    for col in ["race", "medical_specialty", "diag_1", "diag_2", "diag_3"]:
        df[col] = df[col].astype(object).where(df[col].notna() & (df[col].astype(str).str.strip() != ""), np.nan)
    return df


def top_factors(df: pd.DataFrame, k: int = 5) -> List[Factor]:
    if BOOSTER is None:
        return []
    feats = rf.engineer_features(df)
    matrix = PREP.transform(feats)
    contrib = BOOSTER.predict(xgboost.DMatrix(matrix, feature_names=MODEL_COLUMNS), pred_contribs=True)[0, :-1]
    per_feature = pd.Series(contrib, index=MODEL_COLUMNS).groupby(COLUMN_TO_FEATURE).sum()
    out = []
    for f in per_feature.abs().sort_values(ascending=False).index[:k]:
        v = feats.iloc[0][f]
        out.append(Factor(feature=f, label=FEATURE_LABELS.get(f, f),
                          value=str(int(v)) if isinstance(v, (float, np.floating)) and float(v).is_integer() else str(v),
                          effect="raises risk" if per_feature[f] > 0 else "lowers risk",
                          contribution=round(float(per_feature[f]), 4)))
    return out


app = FastAPI(title="Readmission Risk ML Service", version=METADATA["feature_version"])


@app.get("/health")
def health():
    return {"status": "ok", "model": METADATA["model_name"], "scikit_learn": sklearn.__version__,
            "xgboost": xgboost.__version__}


@app.get("/model-info")
def model_info():
    keys = ["model_name", "model_family", "feature_version", "tier_cutoffs", "calibration", "follow_up_capacity",
            "cv_performance", "training_rows", "training_positive_rate", "created", "intended_use"]
    return {**{k: METADATA[k] for k in keys}, "model_card": MODEL_CARD}


@app.post("/predict", response_model=PredictionResult)
def predict(patient: PatientInput):
    warnings = check_input(patient)
    df = to_frame(patient)
    try:
        scored = rs.score(MODEL, df, METADATA)               # validates input, predicts, applies tiers
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    risk = float(scored["risk_probability"].iloc[0])
    return PredictionResult(
        encounter_id=patient.encounter_id,
        risk_probability=risk,
        risk_percent=round(risk * 100, 1),
        risk_tier=str(scored["risk_tier"].iloc[0]),
        follow_up_flag=bool(scored["follow_up_flag"].iloc[0]),
        follow_up_threshold=METADATA["tier_cutoffs"]["high"],
        top_factors=top_factors(df),
        warnings=warnings,
        model_name=METADATA["model_name"],
        feature_version=METADATA["feature_version"],
        disclaimer="Decision support only. A clinician must make the final decision.",
    )