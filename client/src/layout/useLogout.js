import { useNavigate } from "react-router-dom";
import { clearSession } from "../utils/session";

const useLogout = () => {
  const navigate = useNavigate();
  return () => {
    clearSession();
    navigate("/login");
  };
};

export default useLogout;
