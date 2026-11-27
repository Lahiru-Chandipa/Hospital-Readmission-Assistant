// Horizontal scale showing where this patient's risk sits between the Low / Medium / High cut-offs
const SCALE_MAX = 0.4; // 40% and above is drawn at the right edge

const position = (p) => `${(Math.min(Math.max(p, 0), SCALE_MAX) / SCALE_MAX) * 100}%`;
const pct = (p) => `${(p * 100).toFixed(1)}%`;

export default function RiskScale({ risk, cutoffs, average }) {
  const currentRiskPct = pct(risk);
  const medCutoffPct = pct(cutoffs.medium);
  const highCutoffPct = pct(cutoffs.high);

  return (
    <div className="risk-scale" aria-label={`Risk scale showing current risk at ${currentRiskPct}`}>
      <div className="scale-track-wrapper">
        <div className="scale-track">
          <span
            className="zone zone-low"
            style={{ width: position(cutoffs.medium) }}
            title={`Low Risk Zone (0% to ${medCutoffPct})`}
          />
          <span
            className="zone zone-medium"
            style={{
              left: position(cutoffs.medium),
              width: `calc(${position(cutoffs.high)} - ${position(cutoffs.medium)})`,
            }}
            title={`Medium Risk Zone (${medCutoffPct} to ${highCutoffPct})`}
          />
          <span
            className="zone zone-high"
            style={{ left: position(cutoffs.high), right: 0 }}
            title={`High Risk Zone (> ${highCutoffPct})`}
          />
          {average != null && (
            <span
              className="average-mark"
              style={{ left: position(average) }}
              title={`Baseline Hospital Average (${pct(average)})`}
            />
          )}
          <span
            className="risk-marker"
            style={{ left: position(risk) }}
            title={`Patient Calculated Risk: ${currentRiskPct}`}
          >
            <span className="marker-tooltip">{currentRiskPct}</span>
          </span>
        </div>
      </div>

      <div className="scale-labels">
        <span className="scale-label-start">0%</span>
        <span className="scale-label-med" style={{ left: position(cutoffs.medium) }}>
          {medCutoffPct} <small>(Med)</small>
        </span>
        <span className="scale-label-high" style={{ left: position(cutoffs.high) }}>
          {highCutoffPct} <small>(High)</small>
        </span>
        <span className="scale-label-end">40%+</span>
      </div>

      {average != null && (
        <div className="scale-legend">
          <span className="legend-indicator">│</span>
          <span>
            Hospital baseline diabetic average: <b>{pct(average)}</b>
          </span>
        </div>
      )}
    </div>
  );
}
