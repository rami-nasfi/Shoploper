import React, { useRef, useState } from "react";
import { toast } from "react-toastify";
import { getErrorMessage } from "../utils/api";

// A button that calls the server once, and asks first if "confirm" has a text
function ActionButton({ onClick, confirm, className = "btn quiet", children, ...props }) {
  const [busy, setBusy] = useState(false);
  const dialog = useRef(null);

  const run = async () => {
    dialog.current?.close();
    setBusy(true);
    try {
      await onClick();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" className={className} disabled={busy} onClick={confirm ? () => dialog.current.showModal() : run} {...props}>
        {children}
      </button>
      {confirm && (
        <dialog ref={dialog} aria-label="Please confirm">
          <h2>Are you sure?</h2>
          <p>{confirm}</p>
          <div className="row">
            <button type="button" className="btn danger" onClick={run}>
              Yes, continue
            </button>
            <button type="button" className="btn quiet" onClick={() => dialog.current.close()}>
              Go back
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}

export default ActionButton;
