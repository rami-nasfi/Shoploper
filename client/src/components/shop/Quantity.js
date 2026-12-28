import React from "react";

function Quantity({ value, onChange, label }) {
  return (
    <div className="input-group shop-quantity" role="group" aria-label={label}>
      <button type="button" className="btn btn-outline-secondary" aria-label="One less" disabled={value <= 1} onClick={() => onChange(value - 1)}>
        −
      </button>
      <span className="form-control text-center" aria-live="polite">
        {value}
      </span>
      <button type="button" className="btn btn-outline-secondary" aria-label="One more" disabled={value >= 999} onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  );
}

export default Quantity;
