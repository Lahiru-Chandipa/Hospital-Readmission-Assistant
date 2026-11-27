// Row of buttons for short option lists (one click instead of opening a dropdown).
// Built on real radio inputs, so keyboard navigation and "required" validation work.
// `neutral` = the "nothing to report" value (e.g. Not given), shown in grey instead of blue.
export default function SegmentedControl({ name, value, onChange, options, required, disabled, compact, neutral }) {
  return (
    <div className={`segmented${compact ? " segmented-compact" : ""}${disabled ? " is-disabled" : ""}`}>
      {options.map((o) => {
        const checked = String(value) === String(o.value);
        const state = checked ? (String(o.value) === String(neutral) ? " is-neutral" : " is-active") : "";
        return (
          <label key={o.value} className={`segment${state}`}>
            <input type="radio" name={name} value={o.value} checked={checked} required={required}
                   disabled={disabled} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        );
      })}
    </div>
  );
}