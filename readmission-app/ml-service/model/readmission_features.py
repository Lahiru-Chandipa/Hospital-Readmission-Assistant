"""
readmission_features.py
Feature engineering + preprocessing for the 30-day readmission model.

This ONE file is used by BOTH the Colab notebook and the deployed prediction API,
so the model always receives features computed in exactly the same way.

Rules:
  * engineer_features() is deterministic and works row by row: it uses only the
    values of the same encounter, never other rows, other patients or the target.
  * Anything that LEARNS from data (median, scaling, rare-category grouping) is in
    build_preprocessor() and is fitted on training data only.
"""
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import FunctionTransformer, OneHotEncoder, StandardScaler

FEATURE_VERSION = "1.0.0"

# ------------------------------------------------------------------
# 1. Raw input columns the model needs (the API / React form sends these)
# ------------------------------------------------------------------
MEDICATIONS = ["metformin", "repaglinide", "nateglinide", "chlorpropamide", "glimepiride",
               "acetohexamide", "glipizide", "glyburide", "tolbutamide", "pioglitazone",
               "rosiglitazone", "acarbose", "miglitol", "troglitazone", "tolazamide", "examide",
               "citoglipton", "insulin", "glyburide-metformin", "glipizide-metformin",
               "glimepiride-pioglitazone", "metformin-rosiglitazone", "metformin-pioglitazone"]

NUMERIC_RAW = ["time_in_hospital", "num_lab_procedures", "num_procedures", "num_medications",
               "number_outpatient", "number_emergency", "number_inpatient", "number_diagnoses"]

RAW_INPUT_COLUMNS = (["race", "gender", "age", "admission_type_id", "discharge_disposition_id",
                      "admission_source_id", "medical_specialty"] + NUMERIC_RAW +
                     ["diag_1", "diag_2", "diag_3", "max_glu_serum", "A1Cresult"] +
                     MEDICATIONS + ["change", "diabetesMed"])

# ------------------------------------------------------------------
# 2. Fixed (rule-based) mappings - written by hand, NOT learned from data
# ------------------------------------------------------------------
AGE_MIDPOINT = {f"[{i}-{i + 10})": i + 5 for i in range(0, 100, 10)}

ADMISSION_TYPE_GROUP = {1: "Emergency", 2: "Urgent", 3: "Elective", 7: "Emergency",
                        4: "Other", 5: "Unknown", 6: "Unknown", 8: "Unknown"}

ADMISSION_SOURCE_GROUP = {1: "Referral", 2: "Referral", 3: "Referral", 7: "Emergency room",
                          4: "Transfer", 5: "Transfer", 6: "Transfer", 10: "Transfer", 18: "Transfer",
                          19: "Transfer", 22: "Transfer", 25: "Transfer", 26: "Transfer",
                          8: "Other", 11: "Other", 12: "Other", 13: "Other", 14: "Other",
                          23: "Other", 24: "Other",
                          9: "Unknown", 15: "Unknown", 17: "Unknown", 20: "Unknown", 21: "Unknown"}

DISCHARGE_GROUP = {1: "Home", 6: "Home with health service", 8: "Home with health service",
                   3: "Nursing facility", 4: "Nursing facility", 15: "Nursing facility", 24: "Nursing facility",
                   5: "Rehab / long-term / other inpatient", 22: "Rehab / long-term / other inpatient",
                   23: "Rehab / long-term / other inpatient", 27: "Rehab / long-term / other inpatient",
                   28: "Rehab / long-term / other inpatient", 29: "Rehab / long-term / other inpatient",
                   30: "Rehab / long-term / other inpatient",
                   2: "Short-term hospital", 7: "Left against medical advice",
                   9: "Other", 10: "Other", 12: "Other", 16: "Other", 17: "Other",
                   18: "Unknown", 25: "Unknown", 26: "Unknown"}
EXCLUDED_DISCHARGE_IDS = {11, 13, 14, 19, 20, 21}      # died / hospice -> outside the model's cohort

KEPT_MEDICATIONS = ["insulin", "metformin", "glipizide", "glyburide", "pioglitazone",
                    "rosiglitazone", "glimepiride", "repaglinide"]   # prescribed in >1% of encounters

ALLOWED_VALUES = {
    "race": {"Caucasian", "AfricanAmerican", "Hispanic", "Asian", "Other"},   # missing allowed
    "gender": {"Female", "Male"},
    "age": set(AGE_MIDPOINT),
    "max_glu_serum": {"None", "Norm", ">200", ">300"},
    "A1Cresult": {"None", "Norm", ">7", ">8"},
    "change": {"Ch", "No"},
    "diabetesMed": {"Yes", "No"},
    **{m: {"No", "Steady", "Up", "Down"} for m in MEDICATIONS},
}


def icd9_group(codes: pd.Series) -> pd.Series:
    """Map ICD-9 codes to clinical chapters (Strack et al., 2014).
    Codes are read as NUMBERS, so '8' and '008' are treated the same.
    V and E codes are not numeric -> 'Other'. Missing -> 'Missing'."""
    num = pd.to_numeric(codes, errors="coerce")
    out = pd.Series("Other", index=codes.index, dtype=object)
    rules = [
        ("Circulatory",     ((num >= 390) & (num < 460)) | (np.floor(num) == 785)),
        ("Respiratory",     ((num >= 460) & (num < 520)) | (np.floor(num) == 786)),
        ("Digestive",       ((num >= 520) & (num < 580)) | (np.floor(num) == 787)),
        ("Diabetes",        np.floor(num) == 250),
        ("Injury",          (num >= 800) & (num < 1000)),
        ("Musculoskeletal", (num >= 710) & (num < 740)),
        ("Genitourinary",   ((num >= 580) & (num < 630)) | (np.floor(num) == 788)),
        ("Neoplasms",       (num >= 140) & (num < 240)),
    ]
    for name, mask in rules:
        out[mask.fillna(False).to_numpy()] = name
    out[codes.isna().to_numpy()] = "Missing"
    return out


# ------------------------------------------------------------------
# 3. Feature lists produced by engineer_features()
# ------------------------------------------------------------------
LOG_FEATURES = ["number_outpatient", "number_emergency", "number_inpatient", "total_prior_visits"]
NUMERIC_FEATURES = ["time_in_hospital", "num_lab_procedures", "num_procedures", "num_medications",
                    "number_diagnoses", "age_years", "n_diabetes_meds", "n_med_dose_changes"] + LOG_FEATURES
BINARY_FEATURES = ["is_male", "med_changed", "on_diabetes_med", "glucose_tested"]
CATEGORICAL_FEATURES = ["race", "admission_type", "admission_source", "discharge_group", "medical_specialty",
                        "diag_1_group", "diag_2_group", "diag_3_group", "A1Cresult", "max_glu_serum"] + KEPT_MEDICATIONS
FEATURE_COLUMNS = NUMERIC_FEATURES + BINARY_FEATURES + CATEGORICAL_FEATURES


def validate_raw_input(df: pd.DataFrame) -> None:
    """Raise ValueError if records are missing columns, out of range or outside the model's cohort."""
    problems = []
    missing_cols = [c for c in RAW_INPUT_COLUMNS if c not in df.columns]
    if missing_cols:
        raise ValueError(f"Missing input columns: {missing_cols}")
    for col, allowed in ALLOWED_VALUES.items():
        values = df[col].dropna() if col == "race" else df[col]
        bad = sorted(set(values.astype(str)) - allowed)
        if bad:
            problems.append(f"{col}: invalid values {bad[:5]}")
    for col, mapping in [("admission_type_id", ADMISSION_TYPE_GROUP),
                         ("admission_source_id", ADMISSION_SOURCE_GROUP),
                         ("discharge_disposition_id", DISCHARGE_GROUP)]:
        codes = pd.to_numeric(df[col], errors="coerce")
        if codes.isna().any():
            problems.append(f"{col}: missing or non-numeric code")
        bad = sorted(set(codes.dropna().astype(int)) - set(mapping) - (EXCLUDED_DISCHARGE_IDS if col.startswith("discharge") else set()))
        if bad:
            problems.append(f"{col}: unknown codes {bad[:5]}")
    excluded = pd.to_numeric(df["discharge_disposition_id"], errors="coerce").isin(EXCLUDED_DISCHARGE_IDS)
    if excluded.any():
        problems.append(f"{int(excluded.sum())} record(s) discharged as expired/hospice - outside the model's scope")
    num = df[NUMERIC_RAW].apply(pd.to_numeric, errors="coerce")
    if num.isna().any().any():
        problems.append(f"non-numeric or missing values in {num.columns[num.isna().any()].tolist()}")
    if (num < 0).any().any():
        problems.append("negative counts")
    if ((num["time_in_hospital"] < 1) | (num["time_in_hospital"] > 14)).any():
        problems.append("time_in_hospital must be 1-14")
    if problems:
        raise ValueError("Invalid input: " + "; ".join(problems))


def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    """Turn raw encounter columns into model features. Row-by-row and deterministic."""
    missing_cols = [c for c in RAW_INPUT_COLUMNS if c not in df.columns]
    if missing_cols:
        raise ValueError(f"Missing input columns: {missing_cols}")
    X = pd.DataFrame(index=df.index)

    # numeric counts (as float so missing values can be imputed by the pipeline)
    for col in NUMERIC_RAW:
        X[col] = pd.to_numeric(df[col], errors="coerce").astype(float)
    X["age_years"] = df["age"].map(AGE_MIDPOINT).astype(float)
    X["total_prior_visits"] = X["number_outpatient"] + X["number_emergency"] + X["number_inpatient"]

    meds = df[MEDICATIONS].fillna("No").astype(str)
    X["n_diabetes_meds"] = (meds != "No").sum(axis=1).astype(float)
    X["n_med_dose_changes"] = meds.isin(["Up", "Down"]).sum(axis=1).astype(float)

    # binary flags
    X["is_male"] = (df["gender"] == "Male").astype(float)
    X["med_changed"] = (df["change"] == "Ch").astype(float)
    X["on_diabetes_med"] = (df["diabetesMed"] == "Yes").astype(float)
    X["glucose_tested"] = ((df["A1Cresult"].fillna("None") != "None") |
                           (df["max_glu_serum"].fillna("None") != "None")).astype(float)

    # categorical features (strings)
    X["race"] = df["race"].fillna("Unknown").astype(object)
    X["admission_type"] = pd.to_numeric(df["admission_type_id"], errors="coerce").map(ADMISSION_TYPE_GROUP).fillna("Unknown")
    X["admission_source"] = pd.to_numeric(df["admission_source_id"], errors="coerce").map(ADMISSION_SOURCE_GROUP).fillna("Unknown")
    X["discharge_group"] = pd.to_numeric(df["discharge_disposition_id"], errors="coerce").map(DISCHARGE_GROUP).fillna("Unknown")
    X["medical_specialty"] = df["medical_specialty"].fillna("Missing").astype(object)
    for i in (1, 2, 3):
        X[f"diag_{i}_group"] = icd9_group(df[f"diag_{i}"])
    X["A1Cresult"] = df["A1Cresult"].fillna("None").astype(object)
    X["max_glu_serum"] = df["max_glu_serum"].fillna("None").astype(object)
    for m in KEPT_MEDICATIONS:
        X[m] = meds[m].astype(object)

    return X[FEATURE_COLUMNS]


# ------------------------------------------------------------------
# 4. Preprocessing (LEARNED steps - fitted on training data only)
# ------------------------------------------------------------------
MIN_CATEGORY_COUNT = 100     # categories seen < 100 times in training -> grouped as 'infrequent'


def _categorical_pipeline():
    return Pipeline([
        ("impute", SimpleImputer(strategy="constant", fill_value="Missing")),
        ("onehot", OneHotEncoder(handle_unknown="infrequent_if_exist", min_frequency=MIN_CATEGORY_COUNT,
                                 sparse_output=False)),
    ])


def build_preprocessor(kind: str) -> Pipeline:
    """Full preprocessing: raw columns -> engineered features -> numeric matrix.
    kind='linear' : log1p on skewed visit counts + standard scaling (Logistic Regression)
    kind='tree'   : no transform / scaling needed (Decision Tree, Random Forest, XGBoost)"""
    if kind == "linear":
        other_numeric = [c for c in NUMERIC_FEATURES if c not in LOG_FEATURES]
        columns = ColumnTransformer([
            ("log_counts", Pipeline([("impute", SimpleImputer(strategy="median")),
                                     ("log1p", FunctionTransformer(np.log1p, feature_names_out="one-to-one")),
                                     ("scale", StandardScaler())]), LOG_FEATURES),
            ("numeric", Pipeline([("impute", SimpleImputer(strategy="median")),
                                  ("scale", StandardScaler())]), other_numeric),
            ("binary", "passthrough", BINARY_FEATURES),
            ("categorical", _categorical_pipeline(), CATEGORICAL_FEATURES),
        ], verbose_feature_names_out=False)
    elif kind == "tree":
        columns = ColumnTransformer([
            ("numeric", SimpleImputer(strategy="median"), NUMERIC_FEATURES),
            ("binary", "passthrough", BINARY_FEATURES),
            ("categorical", _categorical_pipeline(), CATEGORICAL_FEATURES),
        ], verbose_feature_names_out=False)
    else:
        raise ValueError("kind must be 'linear' or 'tree'")
    return Pipeline([
        ("features", FunctionTransformer(engineer_features)),
        ("preprocess", columns),
    ])
