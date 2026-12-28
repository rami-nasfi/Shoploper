import React from "react";

const Stepper = ({ value, onChange, label }) => (
  <div className="stepper" role="group" aria-label={label}>
    <button type="button" aria-label="Less" disabled={value <= 1} onClick={() => onChange(value - 1)}>
      −
    </button>
    <output>{value}</output>
    <button type="button" aria-label="More" disabled={value >= 999} onClick={() => onChange(value + 1)}>
      +
    </button>
  </div>
);

export default Stepper;
