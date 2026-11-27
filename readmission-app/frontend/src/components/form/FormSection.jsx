// A numbered card that groups related fields with an icon and anchor ID
export default function FormSection({ id, step, title, icon, description, wide, columns = 2, children }) {
  return (
    <section id={id} className={`card form-section${wide ? " section-wide" : ""}`}>
      <header className="section-head">
        <div className="step-wrapper">
          <span className="step" aria-hidden="true">{step}</span>
          {icon && <span className="step-icon" aria-hidden="true">{icon}</span>}
        </div>
        <div>
          <h2>{title}</h2>
          {description && <p className="muted small">{description}</p>}
        </div>
      </header>
      <div className={`fields cols-${columns}`}>{children}</div>
    </section>
  );
}
