import { useEffect, useState } from 'react';

/**
 * Custom hook: the current time, updated every `intervalMs`.
 * Thanks to it a poll changes from "Open" to "Closed" on screen
 * when its closing time passes, without reloading the page.
 */
export function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer); // stop the timer when the component disappears
  }, [intervalMs]);

  return now;
}
