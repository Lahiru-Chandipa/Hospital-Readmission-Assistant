// The 5 features that moved this prediction the most (SHAP contributions from the model)
export default function TopReasons({ factors }) {
  if (!factors || factors.length === 0) {
    return <p className="muted small">No significant feature deviations detected.</p>;
  }

  const largest = Math.max(...factors.map((f) => Math.abs(f.contribution)), 0.01);

  return (
    <ul className="reasons" aria-label="Feature contributions to prediction">
      {factors.map((f) => {
        const up = f.contribution > 0;
        const widthPct = Math.min(Math.round((Math.abs(f.contribution) / largest) * 100), 100);

        return (
          <li key={f.feature} className="reason-item">
            <div className="reason-text">
              <span className="reason-label-group">
                <span className="reason-name">{f.label}</span>
                <span className="reason-val">({f.value})</span>
              </span>
              <span className={`effect-badge ${up ? "effect-up" : "effect-down"}`}>
                <span className="effect-arrow">{up ? "▲" : "▼"}</span>
                {up ? "Raises risk" : "Lowers risk"}
              </span>
            </div>
            <div className="reason-track" title={`Relative SHAP impact: ${f.contribution.toFixed(3)}`}>
              <span
                className={`reason-bar ${up ? "bar-up" : "bar-down"}`}
                style={{ width: `${Math.max(widthPct, 6)}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
