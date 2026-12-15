// SHARED STATE. The list page, details page, results page and form page
// all need the same polls and votes, so they live here in one Context
// instead of being loaded again on every page.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const PollsContext = createContext(null);

export function PollsProvider({ api, children }) {
  const [polls, setPolls] = useState([]);
  const [votes, setVotes] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'error' | 'ready'
  const [error, setError] = useState('');

  // useCallback: the same function object between renders, so useEffect below
  // runs only when the api changes, and "Try again" buttons can reuse it.
  const load = useCallback(async () => {
    setStatus('loading');
    setError('');
    try {
      const [pollList, voteList] = await Promise.all([api.listPolls(), api.listVotes()]);
      setPolls(pollList);
      setVotes(voteList);
      setStatus('ready');
    } catch (e) {
      setError(e.message || 'Something went wrong.');
      setStatus('error');
    }
  }, [api]);

  useEffect(() => {
    load();
  }, [load]);

  const createPoll = useCallback(
    async (data) => {
      const poll = await api.createPoll(data);
      setPolls((list) => [...list, poll]);
      return poll;
    },
    [api],
  );

  const updatePoll = useCallback(
    async (id, data) => {
      const poll = await api.updatePoll(id, data);
      setPolls((list) => list.map((p) => (p.id === id ? poll : p)));
      return poll;
    },
    [api],
  );

  const deletePoll = useCallback(
    async (id) => {
      await api.deletePoll(id);
      setPolls((list) => list.filter((p) => p.id !== id));
      setVotes((list) => list.filter((v) => v.pollId !== id));
    },
    [api],
  );

  const castVote = useCallback(
    async (vote) => {
      const saved = await api.castVote(vote);
      setVotes((list) => [...list, saved]);
      return saved;
    },
    [api],
  );

  // useMemo: components that read the context re-render only when something really changed.
  const value = useMemo(
    () => ({
      polls,
      votes,
      status,
      error,
      apiMode: api.mode,
      reload: load,
      createPoll,
      updatePoll,
      deletePoll,
      castVote,
    }),
    [polls, votes, status, error, api.mode, load, createPoll, updatePoll, deletePoll, castVote],
  );

  return <PollsContext.Provider value={value}>{children}</PollsContext.Provider>;
}

export function usePolls() {
  const context = useContext(PollsContext);
  if (!context) throw new Error('usePolls must be used inside <PollsProvider>.');
  return context;
}
