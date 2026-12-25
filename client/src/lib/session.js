import { useSyncExternalStore } from "react";

// The signed-in user and token, kept in localStorage.
const listeners = new Set();
const notify = () => listeners.forEach((listener) => listener());

const subscribe = (listener) => {
  listeners.add(listener);
  window.addEventListener("storage", listener); // changes made in other tabs
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};

export const getToken = () => localStorage.getItem("token");

export const saveSession = (token, user) => {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
  notify();
};

export const updateSessionUser = (changes) => {
  const user = parseUser(localStorage.getItem("user"));
  localStorage.setItem("user", JSON.stringify({ ...user, ...changes }));
  notify();
};

export const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  notify();
};

const parseUser = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

// Components using this update on sign in, sign out and profile changes.
export const useSession = () => {
  const token = useSyncExternalStore(subscribe, getToken);
  const userText = useSyncExternalStore(subscribe, () => localStorage.getItem("user"));
  return { isSignedIn: Boolean(token), user: token ? parseUser(userText) : null };
};
