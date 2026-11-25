// Keeps the admin login token in the browser. Never crashes if storage is blocked.
const KEY = "luxe-admin-token";

export const getToken = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

export const setToken = (token) => {
  try {
    localStorage.setItem(KEY, token);
  } catch {
    // Storage blocked (private mode): the admin must log in again after a refresh
  }
};

export const clearToken = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // nothing to do
  }
};
