import axios from "axios";

// One axios instance for the whole app: it adds the address of the API and the token
const api = axios.create({ baseURL: process.env.REACT_APP_BACKEND_API });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the session is no longer valid, go back to the login page
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem("token")) {
      localStorage.clear();
      window.location.assign("/");
    }
    return Promise.reject(error);
  }
);

// The message to show to the user
export const getErrorMessage = (error) =>
  error.response?.data?.message || "The server is not responding. It may be starting, please try again in a minute.";

export default api;
