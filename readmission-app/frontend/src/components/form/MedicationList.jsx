import { useState } from "react";
import SegmentedControl from "./SegmentedControl";
import { MAIN_MEDICATIONS, OTHER_MEDICATIONS, MED_STATUS } from "../../constants/formOptions";

// One row per diabetes drug: Not given / Steady / Dose up / Dose down
export default function MedicationList({ form, onFieldChange }) {
  const changedOthers = OTHER_MEDICATIONS.filter((m) => form[m.key] !== "No").length;
  const [showOthers, setShowOthers] = useState(false);
  const visible = showOthers || changedOthers > 0 ? [...MAIN_MEDICATIONS, ...OTHER_MEDICATIONS] : MAIN_MEDICATIONS;

  return (
    <div className="medications">
      {visible.map((m) => (
        <div key={m.key} className={form[m.key] === "No" ? "med-row" : "med-row is-given"}>
          <span className="med-name">{m.label}</span>
          <SegmentedControl compact name={m.key} value={form[m.key]} onChange={onFieldChange(m.key)}
                            options={MED_STATUS} neutral="No" />
        </div>
      ))}
      {changedOthers === 0 && (
        <button type="button" className="link" onClick={() => setShowOthers((s) => !s)}>
          {showOthers ? "Hide rarely used medications" : `Show ${OTHER_MEDICATIONS.length} rarely used medications`}
        </button>
      )}
    </div>
  );
}