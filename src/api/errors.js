/** Thrown when the special rule rejects a vote (already voted / poll closed). */
export class VoteRejectedError extends Error {
  constructor(message) {
    super(message);
    this.name = 'VoteRejectedError';
  }
}

/** Thrown when a record does not exist. */
export class NotFoundError extends Error {
  constructor(message = 'Not found.') {
    super(message);
    this.name = 'NotFoundError';
  }
}

// "Simulate API error" switch in the footer (for showing the error state
// during the defense). It is kept in sessionStorage, so it resets when the tab closes.
const SIMULATE_KEY = 'polls-app-simulate-error';

export function isErrorSimulated() {
  try {
    return window.sessionStorage.getItem(SIMULATE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setErrorSimulated(on) {
  try {
    if (on) window.sessionStorage.setItem(SIMULATE_KEY, '1');
    else window.sessionStorage.removeItem(SIMULATE_KEY);
  } catch {
    // storage not available: ignore
  }
}

export function newId(prefix) {
  const random =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}
