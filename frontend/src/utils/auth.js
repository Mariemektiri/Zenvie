import { useMemo, useSyncExternalStore } from "react";

// The logged-in user is kept in localStorage. Components read it with
// useCurrentUser(), which re-renders them when the user logs in or out.
const KEY = "currentUser";
const EVENT = "zenvie:auth-change";

const parse = (raw) => {
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const getCurrentUser = () => parse(localStorage.getItem(KEY));

export const setCurrentUser = (user) => {
  if (user) localStorage.setItem(KEY, JSON.stringify(user));
  else localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
};

const subscribe = (callback) => {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback); // other tabs
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
};

export const useCurrentUser = () => {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY));
  return useMemo(() => parse(raw), [raw]);
};
