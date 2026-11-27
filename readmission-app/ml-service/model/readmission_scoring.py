"""
readmission_scoring.py
Turns the model's raw output into what the app shows: calibrated risk %, risk tier, follow-up flag.
Used by BOTH the notebook (Phases 11-12) and the deployed API (Phase 15) -> identical results.
All numbers it needs (calibration, cut-offs) come from model_metadata.json.
"""
import numpy as np
import pandas as pd
import readmission_features as rf


def logit(p):
    p = np.clip(np.asarray(p, dtype=float), 1e-6, 1 - 1e-6)
    return np.log(p / (1 - p))


def apply_calibration(p_raw, calibration):
    """Platt scaling: p = 1 / (1 + exp(-(slope * logit(p_raw) + intercept))). 'none' returns p_raw."""
    p_raw = np.asarray(p_raw, dtype=float)
    if calibration["method"] == "none":
        return p_raw
    z = calibration["slope"] * logit(p_raw) + calibration["intercept"]
    return 1.0 / (1.0 + np.exp(-z))


def assign_tier(risk, cutoffs):
    """High: risk >= cutoffs['high'] (the follow-up group); Medium: >= cutoffs['medium']; else Low."""
    risk = np.asarray(risk, dtype=float)
    return np.where(risk >= cutoffs["high"], "High", np.where(risk >= cutoffs["medium"], "Medium", "Low"))


def score(model, X_raw: pd.DataFrame, metadata: dict, validate: bool = True) -> pd.DataFrame:
    """Raw encounter rows -> risk probability, tier and follow-up flag."""
    if validate:
        rf.validate_raw_input(X_raw)
    p_raw = model.predict_proba(X_raw[rf.RAW_INPUT_COLUMNS])[:, 1]
    risk = apply_calibration(p_raw, metadata["calibration"])
    tier = assign_tier(risk, metadata["tier_cutoffs"])
    return pd.DataFrame({"risk_probability": risk, "risk_tier": tier,
                         "follow_up_flag": tier == "High"}, index=X_raw.index)
