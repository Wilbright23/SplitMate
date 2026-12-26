// Safe Local Storage helpers so the app never crashes if storage is full or blocked.

export const STORAGE_KEYS = {
  STATE: 'splitmate_state_v1',
};

export function loadFromStorage(key, fallback = undefined) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn('Could not load data from localStorage:', err);
    return fallback;
  }
}

export function saveToStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn('Could not save data to localStorage:', err);
    return false;
  }
}

export function removeFromStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch (err) {
    console.warn('Could not remove data from localStorage:', err);
  }
}
