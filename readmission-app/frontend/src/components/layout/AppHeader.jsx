import { useState } from "react";
import ModelInfoModal from "./ModelInfoModal";

// Title bar with model credentials, dark mode toggle, and service status
export default function AppHeader({ modelInfo, online, theme, onToggleTheme }) {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <header className="app-header">
        <div className="app-header-inner">
          <div className="brand">
            <div className="logo" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
              </svg>
            </div>
            <div>
              <div className="brand-title-row">
                <h1>Readmission Risk Assistant</h1>
                <span className="clinical-pill">Clinical Decision Support</span>
              </div>
              <p>30-day readmission prediction for diabetic inpatients at discharge</p>
            </div>
          </div>

          <div className="header-actions">
            {/* Model Info Pill (Clickable) */}
            {online && modelInfo && (
              <button
                type="button"
                className="status-btn"
                onClick={() => setShowModal(true)}
                title="View model specifications and validation metrics"
              >
                <span className="dot dot-pulse" />
                <span className="status-text">
                  <b>{modelInfo.model_family}</b> · CV ROC-AUC{" "}
                  {modelInfo.cv_performance?.ROC_AUC?.toFixed(3) || "0.685"}
                </span>
                <span className="info-icon" aria-hidden="true">ℹ</span>
              </button>
            )}

            {!online && (
              <div className="status status-off">
                <span className="dot" />
                <span>Prediction service offline</span>
              </div>
            )}

            {/* Dark / Light Mode Switch */}
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={onToggleTheme}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              aria-label="Toggle visual theme"
            >
              {theme === "dark" ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      <ModelInfoModal isOpen={showModal} onClose={() => setShowModal(false)} modelInfo={modelInfo} />
    </>
  );
}
