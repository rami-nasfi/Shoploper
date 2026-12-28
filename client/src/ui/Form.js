import React, { useState } from "react";
import { getErrorMessage } from "../utils/api";

// A form that is blocked while it is sending, and shows the answer under it.
// onSubmit can return the text of the success message.
function Form({ onSubmit, children, className = "form" }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const text = await onSubmit();
      if (text) setMessage({ type: "ok", text });
    } catch (error) {
      setMessage({ type: "err", text: getErrorMessage(error) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className={className} aria-busy={busy} onSubmit={handleSubmit}>
      <fieldset disabled={busy}>{children}</fieldset>
      <div aria-live="polite">{message && <p className={`msg ${message.type}`}>{message.text}</p>}</div>
    </form>
  );
}

export default Form;
