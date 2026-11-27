import { useState } from "react";
import TierBadge from "./TierBadge";
import RiskScale from "./RiskScale";
import TopReasons from "./TopReasons";

export default function ResultPanel({ loading, error, result, stale, modelInfo }) {
  const [copied, setCopied] = useState(false);

  if (loading) {
    return (
      <section className="card result-panel result-loading" aria-live="polite">
        <div className="spinner-large" />
        <div>
          <h3>Analyzing patient encounter...</h3>
          <p className="muted small">Calculating SHAP feature contributions and calibrated readmission probability</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="card result-panel result-error" role="alert">
        <div className="error-icon" aria-hidden="true">⚠️</div>
        <div>
          <h2>Unable to calculate readmission risk</h2>
          <p className="error-detail">{error}</p>
          <p className="muted small">Please verify that backend and ML services are operational and try again.</p>
        </div>
      </section>
    );
  }

  if (!result) {
    return (
      <section className="card result-panel result-empty">
        <div className="empty-content">
          <div className="empty-icon" aria-hidden="true">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
          </div>
          <div>
            <h2>30-Day Hospital Readmission Risk Estimator</h2>
            <p className="muted">
              Complete the encounter details below or load a scenario from the action bar, then press{" "}
              <b>Predict risk</b>. The calibrated probability score, risk tier, and individual SHAP factor
              contributions will be rendered here.
            </p>
            <div className="tier-legend-row">
              <span className="legend-title">Decision Tiers:</span>
              <span className="legend-tag low"><TierBadge tier="Low" /> &lt;9.7%</span>
              <span className="legend-tag medium"><TierBadge tier="Medium" /> 9.7% – 18.3%</span>
              <span className="legend-tag high"><TierBadge tier="High" /> &gt;18.3% (Follow-up priority)</span>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const average = modelInfo?.training_positive_rate || 0.113;
  const ratio = average ? result.risk_probability / average : null;
  const cutoffs = modelInfo?.tier_cutoffs ?? { medium: 0.0965, high: result.follow_up_threshold };
  const tierKey = result.risk_tier.toLowerCase();

  // Generate standardized clinical summary text for EHR copy/paste
  function handleCopySummary() {
    const factorsSummary = result.top_factors
      ?.map((f) => `  • ${f.label} (${f.value}): ${f.contribution > 0 ? "Raises" : "Lowers"} risk`)
      .join("\n") || "None specified";

    const summaryText = `--- READMISSION RISK ASSESSMENT (DECISION SUPPORT) ---
Encounter ID: ${result.encounter_id || "Unspecified"}
Date/Time: ${new Date().toLocaleString()}
Model: ${result.model_name || "XGBoost"} (v${result.feature_version || "1.0"})
Predicted 30-Day Readmission Risk: ${result.risk_percent.toFixed(1)}% [${result.risk_tier.toUpperCase()} TIER]
Risk vs. Population Average: ${ratio ? ratio.toFixed(1) + "×" : "N/A"} (Baseline: ${(average * 100).toFixed(1)}%)
Transitional Care Follow-Up Priority: ${result.follow_up_flag ? "YES (Priority Outreach)" : "NO (Standard Follow-Up)"}

Top Contributing Factors:
${factorsSummary}

Care Recommendation:
${
  result.follow_up_flag
    ? "Patient qualifies for Transitional Care Management (TCM). Schedule 48-72h nurse outreach call, complete inpatient medication reconciliation, and coordinate clinic visit within 7 days."
    : tierKey === "medium"
    ? "Coordinate routine outpatient follow-up within 14 days and confirm post-discharge medication adherence."
    : "Standard discharge planning with routine 30-day primary care follow-up."
}
Disclaimer: ${result.disclaimer}
------------------------------------------------------`;

    navigator.clipboard.writeText(summaryText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  }

  function handlePrint() {
    window.print();
  }

  return (
    <section className={`card result-panel tier-border-${tierKey}`} aria-live="polite">
      {stale && (
        <div className="stale-alert">
          <span className="stale-icon">ℹ</span>
          <span>
            The form fields have been modified since this calculation was performed. Press <b>Predict risk</b> to
            refresh the score.
          </span>
        </div>
      )}

      {/* Top Banner with Actions */}
      <div className="result-header-row">
        <div className="encounter-tag">
          <span className="encounter-label">Encounter Assessment:</span>
          <strong>{result.encounter_id || "Anonymous Patient"}</strong>
          <span className="timestamp">· {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
        </div>

        <div className="result-action-btns">
          <button
            type="button"
            className="action-pill-btn"
            onClick={handleCopySummary}
            title="Copy structured assessment note for EHR discharge documentation"
          >
            {copied ? (
              <>
                <span className="check-green">✓</span> Copied to Clipboard
              </>
            ) : (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                Copy EHR Note
              </>
            )}
          </button>
          <button
            type="button"
            className="action-pill-btn"
            onClick={handlePrint}
            title="Print or export clean clinical assessment sheet"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            Print Sheet
          </button>
        </div>
      </div>

      <div className="result-grid">
        {/* Left Column: Visual Probability & Scale */}
        <div className="result-score-col">
          <div className="score-main-display">
            <div className="score-number-group">
              <span className="risk-value">{result.risk_percent.toFixed(1)}%</span>
              <div className="risk-sub">
                <TierBadge tier={result.risk_tier} suffix=" Risk" />
                {ratio && (
                  <span className="multiplier-badge" title="Risk relative to baseline diabetic inpatient population">
                    <b>{ratio.toFixed(1)}×</b> population average
                  </span>
                )}
              </div>
            </div>
            <p className="score-caption">
              Calibrated statistical likelihood of emergency readmission within 30 days of hospital discharge.
            </p>
          </div>

          <RiskScale risk={result.risk_probability} cutoffs={cutoffs} average={average} />

          {/* Clinical Action Card */}
          <div className={`clinical-care-card care-card-${tierKey}`}>
            <div className="care-card-header">
              <span className="care-icon">{result.follow_up_flag ? "🚨" : tierKey === "medium" ? "📋" : "✅"}</span>
              <strong>
                {result.follow_up_flag
                  ? "Transitional Care Priority Follow-Up"
                  : tierKey === "medium"
                  ? "Moderate Care Coordination Advised"
                  : "Standard Discharge Protocol"}
              </strong>
            </div>

            <ul className="care-check-list">
              {result.follow_up_flag ? (
                <>
                  <li><strong>Transitional Care Management (TCM):</strong> Assign dedicated care coordinator.</li>
                  <li><strong>Early Outreach Call:</strong> Clinical check-in within 48 to 72 hours of discharge.</li>
                  <li><strong>Inpatient Med Reconciliation:</strong> Reconcile insulin and oral hypoglycemics.</li>
                  <li><strong>Rapid Outpatient Appointment:</strong> Schedule provider visit within 7 days.</li>
                </>
              ) : tierKey === "medium" ? (
                <>
                  <li><strong>Outpatient Follow-up:</strong> Clinic appointment recommended within 14 days.</li>
                  <li><strong>Pharmacy Verification:</strong> Confirm discharge prescription pick-up.</li>
                  <li><strong>Diabetic Education:</strong> Review hypoglycemia warning signs with caregiver.</li>
                </>
              ) : (
                <>
                  <li><strong>Routine Care:</strong> Standard primary care physician visit in 30 days.</li>
                  <li><strong>Medication Instructions:</strong> Review self-administration directions.</li>
                </>
              )}
            </ul>
          </div>
        </div>

        {/* Right Column: Explainable AI Factors */}
        <div className="result-reasons-col">
          <div className="reasons-header">
            <h3>Explainable AI: Key Risk Drivers</h3>
            <span className="reasons-badge">SHAP Analysis</span>
          </div>
          <p className="muted small">
            Specific patient features with the highest mathematical impact pushing this prediction higher (▲) or lower (▼):
          </p>
          <TopReasons factors={result.top_factors} />
        </div>
      </div>

      {result.warnings?.length > 0 && (
        <div className="warnings-box">
          <div className="warnings-title">Input Alerts / Out-of-Distribution Notes:</div>
          <ul className="warnings-list">
            {result.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      <footer className="result-footer">
        <p className="disclaimer-text">
          <b>Clinical Disclaimer:</b> {result.disclaimer || "For clinical decision support only. Does not replace professional clinical judgement."}{" "}
          Evaluated by <b>{result.model_name}</b> (Pipeline v{result.feature_version}).
        </p>
      </footer>
    </section>
  );
}
