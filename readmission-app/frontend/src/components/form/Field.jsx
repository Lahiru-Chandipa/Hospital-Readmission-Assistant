// A labelled form field. Use group for button groups (they have their own inner labels).
export default function Field({ label, hint, optional, group, wide, children }) {
  const className = `field${wide ? " field-wide" : ""}`;
  const heading = (
    <span className="field-label">
      {label}{optional && <span className="field-optional"> (optional)</span>}
    </span>
  );
  const body = (
    <>
      {heading}
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </>
  );
  return group
    ? <div className={className} role="group" aria-label={label}>{body}</div>
    : <label className={className}>{body}</label>;
}