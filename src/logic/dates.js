// Helpers for <input type="datetime-local">, which works with LOCAL time
// in the format "YYYY-MM-DDTHH:mm".

const pad = (n) => String(n).padStart(2, '0');

/** ISO string from the database -> value for datetime-local input. */
export function toInputValue(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Value from datetime-local input -> ISO string for the database. */
export function fromInputValue(value) {
  return new Date(value).toISOString();
}

export function formatDateTime(iso) {
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Default closing time for a new poll: one week from now. */
export function defaultClosingValue(now = Date.now()) {
  return toInputValue(new Date(now + 7 * 24 * 60 * 60 * 1000).toISOString());
}
