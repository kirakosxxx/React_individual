// API: getting and saving the data.
//
// 1. The first time, the starting data is downloaded with fetch() from public/db.json.
// 2. Then the data is kept in the browser's localStorage,
//    so changes are still there after the page is refreshed.

const STORAGE_KEY = 'polls-db';

export async function loadData() {
  // a short pause so the "Loading…" message can be seen (no pause in tests)
  if (import.meta.env.MODE !== 'test') {
    await new Promise((resolve) => setTimeout(resolve, 400));
  }

  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    return JSON.parse(saved);
  }

  const response = await fetch(`${import.meta.env.BASE_URL}db.json`);
  if (!response.ok) {
    throw new Error(`Could not load data (error ${response.status}).`);
  }
  const data = await response.json();
  saveData(data);
  return data;
}

export function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
