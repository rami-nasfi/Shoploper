import React from "react";

// Shown until the data is there
function Loading({ error }) {
  return error ? (
    <p className="msg err" role="alert">
      {error}
    </p>
  ) : (
    <p className="hint" role="status">
      Loading... The first visit can take about a minute.
    </p>
  );
}

export default Loading;
