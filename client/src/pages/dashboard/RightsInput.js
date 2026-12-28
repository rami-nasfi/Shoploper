import React from "react";
import { RIGHTS, ROLES } from "../../utils/options";

function RightsInput({ value, onChange }) {
  const toggle = (name) => onChange(value.includes(name) ? value.filter((right) => right !== name) : [...value, name]);

  return (
    <div className="rights" role="group" aria-label="What this person can do">
      <p>Choose a ready-made role, or tick the boxes yourself.</p>
      <div className="row">
        {ROLES.map(({ label, rights }) => (
          <button key={label} type="button" className="btn quiet" onClick={() => onChange(rights)}>
            {label}
          </button>
        ))}
      </div>
      {RIGHTS.map(({ name, label, text }) => (
        <label className="check" key={name}>
          <input type="checkbox" checked={value.includes(name)} onChange={() => toggle(name)} />
          <span>
            <strong>{label}</strong>
            <small>{text}</small>
          </span>
        </label>
      ))}
    </div>
  );
}

export default RightsInput;
