import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "../utils/api";

// Asks the server for the prices and the total, each time the products, the zone or the code change.
// "ready" is false while the total on the screen is an old one.
function useQuote(shopName, { items, zoneID, code }) {
  const [quote, setQuote] = useState(null);
  const [answered, setAnswered] = useState("");
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const request = JSON.stringify({ items, zoneID, code });
  const isEmpty = items.length === 0;

  useEffect(() => {
    if (isEmpty) return;
    let current = true;
    api
      .post(`/shop/${shopName}/cart`, JSON.parse(request))
      .then(({ data }) => {
        if (!current) return;
        setQuote(data);
        setAnswered(request);
        setError("");
      })
      .catch((err) => current && setError(getErrorMessage(err)));
    return () => {
      current = false;
    };
  }, [shopName, request, isEmpty, refresh]);

  const reload = useCallback(() => setRefresh((old) => old + 1), []);
  return { quote, ready: answered === request, error, reload };
}

export default useQuote;
