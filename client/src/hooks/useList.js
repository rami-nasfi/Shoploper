import { useCallback, useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../utils/api";
import { useStoreID } from "../App";

// Loads a list page by page, with a search and a status filter.
// resource is the route of the API ("product"), key is the name of the list in the answer ("products").
function useList(resource, key) {
  const { storeID } = useContext(useStoreID);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = useCallback(async () => {
    if (!storeID) return;
    try {
      const { data } = await api.get(`/${resource}`, { params: { storeID, page, filter, status } });
      setItems(data[key]);
      setTotalPages(data.totalPages);
      // Happens when the last item of the last page is deleted
      if (page > data.totalPages) setPage(data.totalPages);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [resource, key, storeID, page, filter, status]);

  // Wait a little while the user types, instead of one request for each letter
  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [load]);

  const remove = async (id) => {
    try {
      await api.delete(`/${resource}/${id}`);
      toast.success("Deleted successfully!");
      load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const changeFilter = (value) => {
    setPage(1);
    setFilter(value);
  };
  const changeStatus = (value) => {
    setPage(1);
    setStatus(value);
  };

  return { items, loading, filter, changeFilter, status, changeStatus, page, setPage, totalPages, load, remove };
}

export default useList;
