import { useState, useMemo } from "react";
import TierBadge from "./TierBadge";

export default function HistoryTable({ history, onReloadPatient, hasPatientInSession }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [tierFilter, setTierFilter] = useState("ALL");

  const filteredHistory = useMemo(() => {
    return history.filter((h) => {
      const matchSearch = searchTerm.trim() === "" ||
        (h.encounter_id && h.encounter_id.toLowerCase().includes(searchTerm.toLowerCase().trim()));
      const matchTier = tierFilter === "ALL" || h.risk_tier.toUpperCase() === tierFilter;
      return matchSearch && matchTier;
    });
  }, [history, searchTerm, tierFilter]);

  function exportCSV() {
    if (history.length === 0) return;
    const headers = ["ID", "Timestamp", "Encounter ID", "Risk Probability", "Risk Tier", "Follow-up Flag"];
    const rows = history.map((h) => [
      h.id,
      new Date(h.created_at).toISOString(),
      h.encounter_id || "N/A",
      (h.risk_probability * 100).toFixed(2) + "%",
      h.risk_tier,
      h.follow_up_flag ? "YES" : "NO",
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `readmission_predictions_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <section className="card history">
      <div className="history-header">
        <div>
          <h2>Prediction Audit Log & History</h2>
          <p className="muted small">Recent patient assessments executed during this session</p>
        </div>

        {history.length > 0 && (
          <div className="history-actions">
            <button
              type="button"
              className="action-pill-btn"
              onClick={exportCSV}
              title="Export all predictions to CSV format"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Export CSV
            </button>
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="history-toolbar">
          {/* Search by Encounter ID */}
          <div className="history-search">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="search-icon">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search encounter reference..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            {searchTerm && (
              <button type="button" className="clear-search-btn" onClick={() => setSearchTerm("")}>
                ✕
              </button>
            )}
          </div>

          {/* Filter by Tier */}
          <div className="tier-filter-tabs">
            {["ALL", "HIGH", "MEDIUM", "LOW"].map((tab) => (
              <button
                key={tab}
                type="button"
                className={`tier-tab ${tierFilter === tab ? "active" : ""}`}
                onClick={() => setTierFilter(tab)}
              >
                {tab === "ALL" ? "All" : tab.charAt(0) + tab.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>
      )}

      {history.length === 0 ? (
        <div className="history-empty">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <p className="muted">No predictions calculated yet. Submitting a patient encounter will log records here.</p>
        </div>
      ) : filteredHistory.length === 0 ? (
        <p className="muted history-no-match">No historical records match your filter criteria.</p>
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Encounter ID</th>
                <th>Risk %</th>
                <th>Risk Tier</th>
                <th>Follow-Up Flag</th>
                {onReloadPatient && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredHistory.slice(0, 15).map((h) => {
                const canReload = hasPatientInSession && hasPatientInSession(h.encounter_id || h.id);
                return (
                  <tr key={h.id}>
                    <td>
                      <span className="timestamp-date">{new Date(h.created_at).toLocaleDateString()}</span>{" "}
                      <span className="timestamp-time">{new Date(h.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
                    </td>
                    <td>
                      <span className="encounter-cell">{h.encounter_id || <span className="muted">None</span>}</span>
                    </td>
                    <td>
                      <b className="risk-cell">{(h.risk_probability * 100).toFixed(1)}%</b>
                    </td>
                    <td>
                      <TierBadge tier={h.risk_tier} />
                    </td>
                    <td>
                      {h.follow_up_flag ? (
                        <span className="followup-tag yes">Priority Follow-up</span>
                      ) : (
                        <span className="followup-tag no">Standard</span>
                      )}
                    </td>
                    {onReloadPatient && (
                      <td>
                        {canReload ? (
                          <button
                            type="button"
                            className="reload-btn"
                            onClick={() => onReloadPatient(h.encounter_id || h.id)}
                            title="Load this patient encounter's data back into the form"
                          >
                            Reload
                          </button>
                        ) : (
                          <span className="muted small">—</span>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
