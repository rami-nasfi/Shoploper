import React from "react";
import { RIGHTS } from "../utils/options";

function RightsInput({ id, value, onChange }) {
  const toggle = (name) => onChange(value.includes(name) ? value.filter((right) => right !== name) : [...value, name]);

  return (
    <div className="d-flex flex-wrap column-gap-4 row-gap-1">
      {RIGHTS.map(({ name, label }) => (
        <div className="form-check" key={name}>
          <input
            type="checkbox"
            className="form-check-input"
            id={`${id}-${name}`}
            checked={value.includes(name)}
            onChange={() => toggle(name)}
          />
          <label className="form-check-label" htmlFor={`${id}-${name}`}>
            {label}
          </label>
        </div>
      ))}
    </div>
  );
}

export default RightsInput;
