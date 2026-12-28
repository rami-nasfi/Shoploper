import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useStoreID } from "../App";
import api, { getErrorMessage } from "../utils/api";

const StoreContext = createContext();

// The stores of the user, and what he can do in the one that is open.
// This only hides buttons and pages: the server checks the rights again.
export const StoreProvider = ({ children }) => {
  const { storeID } = useContext(useStoreID);
  const [stores, setStores] = useState([]);

  const reload = useCallback(async () => {
    if (!storeID) return setStores([]);
    try {
      const { data } = await api.get("/store");
      setStores(data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }, [storeID]);

  useEffect(() => {
    reload();
  }, [reload]);

  const store = stores.find(({ _id }) => _id === storeID);
  const can = (right) => (right === "owner" ? Boolean(store?.isOwner) : Boolean(store?.rights.includes(right)));

  return <StoreContext.Provider value={{ stores, store, currency: store?.currency, can, reload }}>{children}</StoreContext.Provider>;
};

export const useStore = () => useContext(StoreContext);
