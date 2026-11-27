// Dropdown with a "Select..." placeholder so nothing is chosen until the user picks a value
export default function SelectInput({ value, onChange, options, placeholder = "Select...", required = true }) {
  return (
    <select value={value} required={required} onChange={(e) => onChange(e.target.value)}
            className={value === "" ? "is-empty" : ""}>
      <option value="" disabled>{placeholder}</option>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}