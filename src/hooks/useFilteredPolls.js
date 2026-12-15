import { useMemo } from 'react';
import { isPollOpen } from '../logic/rules';
import { countVotes } from '../logic/results';

/**
 * Custom hook: search, filter (all / open / closed) and sort the polls.
 * Returns the visible list and the counters shown above it.
 */
export function useFilteredPolls(polls, votes, { query, status, sort }, now) {
  return useMemo(() => {
    const text = query.trim().toLowerCase();

    const withInfo = polls.map((poll) => ({
      poll,
      open: isPollOpen(poll, now),
      voteCount: countVotes(poll.id, votes),
    }));

    const openCount = withInfo.filter((p) => p.open).length;

    const visible = withInfo
      .filter((p) => (status === 'open' ? p.open : status === 'closed' ? !p.open : true))
      .filter((p) => !text || p.poll.question.toLowerCase().includes(text));

    const sorters = {
      newest: (a, b) => new Date(b.poll.createdAt) - new Date(a.poll.createdAt),
      closing: (a, b) => new Date(a.poll.closesAt) - new Date(b.poll.closesAt),
      votes: (a, b) => b.voteCount - a.voteCount,
    };
    visible.sort(sorters[sort] || sorters.newest);

    return {
      visible,
      total: polls.length,
      openCount,
      closedCount: polls.length - openCount,
    };
  }, [polls, votes, query, status, sort, now]);
}
