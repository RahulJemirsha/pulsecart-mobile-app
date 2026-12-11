const STORAGE_PREFIX = "pulsecart:";

function storageKey(key) {
  if (typeof key !== "string" || key.trim() === "") {
    throw new TypeError("A non-empty storage key is required.");
  }
  return `${STORAGE_PREFIX}${key}`;
}

export function save(key, value) {
  window.localStorage.setItem(storageKey(key), JSON.stringify(value));
}

export function load(key, fallback = null) {
  const value = window.localStorage.getItem(storageKey(key));
  return value === null ? fallback : JSON.parse(value);
}

export function remove(key) {
  window.localStorage.removeItem(storageKey(key));
}

export const storageService = { save, load, remove };
