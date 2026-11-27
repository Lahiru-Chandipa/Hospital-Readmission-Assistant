import { FORM_ID } from "./PatientForm";
import { getFormProgress } from "../../utils/formProgress";

// Fixed bar at the bottom: real-time completion tracker, presets, reset, and predict trigger
export default function FormActionBar({ form, loading, examples, onLoadExample, onClear }) {
  const progress = getFormProgress(form);

  return (
    <div className="action-bar" role="region" aria-label="Form completion and submission controls">
      <div className="action-bar-inner">
        {/* Completion Progress Tracker */}
        <div className="progress-container">
          <div className="progress-header">
            <span className="progress-title">Completion Status</span>
            <span className={`progress-counter ${progress.isComplete ? "counter-ready" : ""}`}>
              {progress.isComplete ? (
                <>
                  <span className="check-icon">✓</span> All {progress.total} required fields filled
                </>
              ) : (
                `${progress.completed} of ${progress.total} fields (${progress.percentage}%)`
              )}
            </span>
          </div>
          <div className="progress-track" aria-hidden="true">
            <div
              className={`progress-fill ${progress.isComplete ? "fill-complete" : ""}`}
              style={{ width: `${progress.percentage}%` }}
            />
          </div>
        </div>

        {/* Action Controls & Presets */}
        <div className="action-controls">
          <div className="example-group" aria-label="Demo scenarios">
            <span className="preset-label">Load scenario:</span>
            {Object.keys(examples).map((name) => {
              const tierClass = name.toLowerCase().includes("high")
                ? "preset-high"
                : name.toLowerCase().includes("mod")
                ? "preset-med"
                : "preset-low";
              return (
                <button
                  key={name}
                  type="button"
                  className={`preset-btn ${tierClass}`}
                  onClick={() => onLoadExample(examples[name])}
                  title={`Load pre-filled ${name} patient encounter`}
                >
                  {name}
                </button>
              );
            })}
          </div>

          <div className="button-group">
            <button
              type="button"
              className="ghost"
              onClick={onClear}
              title="Reset all form inputs to blank defaults"
            >
              Clear form
            </button>
            <button
              type="submit"
              form={FORM_ID}
              className="primary predict-btn"
              disabled={loading}
              title="Calculate 30-day readmission risk using ML model"
            >
              {loading ? (
                <>
                  <span className="btn-spinner" aria-hidden="true" />
                  Calculating...
                </>
              ) : (
                <>
                  <span>Predict risk</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
