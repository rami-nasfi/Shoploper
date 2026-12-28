import { useCallback, useEffect, useRef, useState } from "react";
import api, { getErrorMessage } from "../utils/api";

// Loads something from the API: const { data, error, reload } = useLoad("/offer", { storeID })
// Without a url it loads nothing. The old data stays on the screen while the new one is loading.
function useLoad(url, params) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const lastRequest = useRef(0);
  // An object is new at each render, its text is not
  const query = JSON.stringify(params || {});

  const reload = useCallback(async () => {
    if (!url) return;
    const request = ++lastRequest.current;
    try {
      const response = await api.get(url, { params: JSON.parse(query) });
      // Ignore a slow answer if something else was asked in the meantime
      if (request !== lastRequest.current) return;
      setData(response.data);
      setError("");
    } catch (err) {
      if (request === lastRequest.current) setError(getErrorMessage(err));
    }
  }, [url, query]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, setData, error, reload };
}

export default useLoad;
