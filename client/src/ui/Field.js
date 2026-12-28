import React, { useId } from "react";

// A label, an input and a help text. "as" can be "select" or "textarea".
function Field({ label, hint, as: Input = "input", onChange, children, ...props }) {
  const id = useId();
  return (
    <label className="field">
      <span id={`${id}-label`}>{label}</span>
      {/* Screen readers say the label as the name, and the help text after it */}
      <Input {...props} aria-labelledby={`${id}-label`} aria-describedby={hint ? `${id}-hint` : undefined} onChange={onChange && ((e) => onChange(e.target.value))}>
        {children}
      </Input>
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </label>
  );
}

export default Field;
