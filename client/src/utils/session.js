const KEY = "session";

// What the login sends: { token, name, email, role, platformAdmin }
export const getSession = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch (error) {
    return null;
  }
};
export const saveSession = (session) => localStorage.setItem(KEY, JSON.stringify(session));
export const clearSession = () => localStorage.removeItem(KEY);
