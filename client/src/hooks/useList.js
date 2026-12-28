import { useEffect, useState } from "react";
import useLoad from "./useLoad";

// A list page by page, with a search and a status filter.
// resource is the route of the API ("product"), key is the name of the list in the answer ("products").
function useList(resource, key, storeID) {
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, reload } = useLoad(`/${resource}`, { storeID, page, filter: search, status });

  // Wait a little while the user types, instead of one request for each letter
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(filter);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [filter]);

  // Happens when the last item of the last page is deleted
  const totalPages = data?.totalPages || 1;
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const changeStatus = (value) => {
    setPage(1);
    setStatus(value);
  };

  return { items: data?.[key], total: data?.total, error, filter, setFilter, status, changeStatus, page, setPage, totalPages, reload };
}

export default useList;
