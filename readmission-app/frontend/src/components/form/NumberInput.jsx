// Whole-number input; the browser blocks empty or out-of-range values before submitting
export default function NumberInput({ value, onChange, limits, placeholder, unit }) {
  const [min, max] = limits;
  return (
    <div className="number-input">
      <input type="number" inputMode="numeric" value={value} min={min} max={max} step="1" required
             placeholder={placeholder ?? `${min}-${max}`} onChange={(e) => onChange(e.target.value)} />
      {unit && <span className="unit">{unit}</span>}
    </div>
  );
}