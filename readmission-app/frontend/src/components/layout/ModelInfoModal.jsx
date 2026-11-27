import { useEffect } from "react";

export default function ModelInfoModal({ isOpen, onClose, modelInfo }) {
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen || !modelInfo) return null;

  const cv = modelInfo.cv_performance || {};
  const cutoffs = modelInfo.tier_cutoffs || {};

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 id="modal-title" className="modal-title">Model Specifications & Clinical Validation</h2>
            <p className="muted small">Transparent ML documentation for clinical decision support</p>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close dialog">
            ✕
          </button>
        </div>

        <div className="modal-body">
          {/* Key Metric Highlights */}
          <div className="metrics-row">
            <div className="metric-box">
              <span className="metric-label">Model Family</span>
              <span className="metric-value">{modelInfo.model_family || "XGBoost"}</span>
            </div>
            <div className="metric-box">
              <span className="metric-label">CV ROC-AUC</span>
              <span className="metric-value primary-text">
                {typeof cv.ROC_AUC === "number" ? cv.ROC_AUC.toFixed(3) : "0.68+"}
              </span>
            </div>
            <div className="metric-box">
              <span className="metric-label">Training Size</span>
              <span className="metric-value">
                {modelInfo.training_rows ? modelInfo.training_rows.toLocaleString() : "67,000+"}
              </span>
            </div>
            <div className="metric-box">
              <span className="metric-label">Baseline Positives</span>
              <span className="metric-value">
                {modelInfo.training_positive_rate
                  ? `${(modelInfo.training_positive_rate * 100).toFixed(1)}%`
                  : "11.3%"}
              </span>
            </div>
          </div>

          {/* Model Summary Table */}
          <div className="modal-section">
            <h3>Architecture & Calibration</h3>
            <div className="spec-grid">
              <div className="spec-item">
                <span className="spec-key">Model Identifier:</span>
                <span className="spec-val">{modelInfo.model_name || "Readmission-XGBoost"}</span>
              </div>
              <div className="spec-item">
                <span className="spec-key">Feature Pipeline:</span>
                <span className="spec-val">v{modelInfo.feature_version || "1.0.0"}</span>
              </div>
              <div className="spec-item">
                <span className="spec-key">Calibration Method:</span>
                <span className="spec-val">{modelInfo.calibration || "Isotonic / Sigmoid calibrated"}</span>
              </div>
              <div className="spec-item">
                <span className="spec-key">Follow-up Target:</span>
                <span className="spec-val">{modelInfo.follow_up_capacity || "Top 20% highest risk"}</span>
              </div>
            </div>
          </div>

          {/* Risk Tiers & Cut-offs */}
          <div className="modal-section">
            <h3>Decision Tiers & Thresholds</h3>
            <div className="tier-breakdown">
              <div className="tier-item tier-low-bg">
                <strong>Low Risk</strong>
                <span>&lt; {cutoffs.medium ? (cutoffs.medium * 100).toFixed(1) : "9.7"}%</span>
                <p>Standard discharge planning and routine primary care follow-up</p>
              </div>
              <div className="tier-item tier-med-bg">
                <strong>Medium Risk</strong>
                <span>
                  {cutoffs.medium ? (cutoffs.medium * 100).toFixed(1) : "9.7"}% –{" "}
                  {cutoffs.high ? (cutoffs.high * 100).toFixed(1) : "18.3"}%
                </span>
                <p>Outpatient follow-up within 14 days and post-discharge medication check</p>
              </div>
              <div className="tier-item tier-high-bg">
                <strong>High Risk (Flagged)</strong>
                <span>&gt; {cutoffs.high ? (cutoffs.high * 100).toFixed(1) : "18.3"}%</span>
                <p>Prioritized for transitional care management (TCM) and 48-72h outreach</p>
              </div>
            </div>
          </div>

          {/* Intended Use & Disclaimers */}
          <div className="modal-section">
            <h3>Intended Clinical Use</h3>
            <p className="spec-paragraph">
              {modelInfo.intended_use ||
                "This tool assists hospital discharge coordinators and clinical care teams in identifying adult diabetic inpatients at highest risk of 30-day all-cause hospital readmission. It serves as an advisory decision-support instrument and must not replace clinical judgement."}
            </p>
          </div>

          {/* Model Card Markdown snippet if present */}
          {modelInfo.model_card && (
            <div className="modal-section">
              <h3>Model Card Documentation</h3>
              <pre className="model-card-pre">{modelInfo.model_card}</pre>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="primary" onClick={onClose}>
            Close Specifications
          </button>
        </div>
      </div>
    </div>
  );
}
