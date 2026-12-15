import { useMemo } from 'react';
import { computeResults } from '../logic/results';

/**
 * Custom hook: votes and percentages of one poll.
 * useMemo: the counting runs again only when the poll or the votes change,
 * not on every render (for example while typing in a form).
 */
export function usePollResults(poll, votes) {
  return useMemo(() => (poll ? computeResults(poll, votes) : null), [poll, votes]);
}
