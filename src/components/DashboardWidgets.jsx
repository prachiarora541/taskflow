import { ChevronDown } from "lucide-react";

export function Stat({ label, value, color }) {
  return (
    <div className="stat">
      <span className={`stat-dot ${color || ""}`} />
      <div>
        <strong>{value}</strong>
        <small>{label}</small>
      </div>
    </div>
  );
}

export function FilterSelect({ value, onChange, options, labels = {} }) {
  return (
    <label className="select-wrap">
      <span>{labels[value] || value}</span>
      <ChevronDown size={14} />
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={`Filter ${labels[value] || value}`}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {labels[option] || option}
          </option>
        ))}
      </select>
    </label>
  );
}
