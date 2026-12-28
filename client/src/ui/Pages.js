import React from "react";

function Pages({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <nav className="row" aria-label="Pages">
      <button type="button" className="btn quiet" disabled={page === 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <span className="hint">
        Page {page} of {totalPages}
      </span>
      <button type="button" className="btn quiet" disabled={page === totalPages} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </nav>
  );
}

export default Pages;
