// CUSTOM HOOKS.
// useMemo: the work is done again only when the input data changes.

import { useMemo } from 'react';
import { getResults, isOpen } from './logic';

// Filter (all / open / closed) and search the polls.
export function useFilteredPolls(polls, filter, search) {
  return useMemo(() => {
    const text = search.trim().toLowerCase();
    return polls
      .filter((p) => (filter === 'open' ? isOpen(p) : filter === 'closed' ? !isOpen(p) : true))
      .filter((p) => p.question.toLowerCase().includes(text));
  }, [polls, filter, search]);
}

// Votes and percentages of one poll.
export function usePollResults(poll, votes) {
  return useMemo(() => (poll ? getResults(poll, votes) : null), [poll, votes]);
}
