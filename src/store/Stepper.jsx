export default function Stepper({ q, name, onChange }) {
  return (
    <div className="step">
      <button aria-label={`Remove one ${name}`} onClick={() => onChange(-1)}>−</button>
      <span>{q}</span>
      <button aria-label={`Add one ${name}`} onClick={() => onChange(1)}>+</button>
    </div>
  );
}
