// SHARED STATE (Context).
// All pages need the same polls and votes, so they are kept here, in one place.

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { loadData, saveData } from './api';
import { checkVote } from './logic';

const PollsContext = createContext(null);

export function PollsProvider({ children }) {
  const [data, setData] = useState({ polls: [], votes: [] });
  const [status, setStatus] = useState('loading'); // 'loading' | 'error' | 'ready'
  const [error, setError] = useState('');

  // useCallback: the same function every render, so useEffect runs only once
  const load = useCallback(async () => {
    setStatus('loading');
    try {
      setData(await loadData());
      setStatus('ready');
    } catch (e) {
      setError(e.message);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // every change goes through here: update React state + save to localStorage
  function commit(newData) {
    setData(newData);
    saveData(newData);
  }

  // ---- CRUD for polls ----
  function addPoll(poll) {
    const newPoll = { ...poll, id: `p${Date.now()}`, createdAt: new Date().toISOString() };
    commit({ ...data, polls: [...data.polls, newPoll] });
    return newPoll;
  }

  function editPoll(id, changes) {
    commit({ ...data, polls: data.polls.map((p) => (p.id === id ? { ...p, ...changes } : p)) });
  }

  function deletePoll(id) {
    commit({
      polls: data.polls.filter((p) => p.id !== id),
      votes: data.votes.filter((v) => v.pollId !== id), // its votes are deleted too
    });
  }

  // ---- voting (with the special rule) ----
  function vote(poll, optionId, studentId) {
    const check = checkVote(poll, data.votes, studentId);
    if (!check.ok) return check;
    const newVote = { id: `v${Date.now()}`, pollId: poll.id, optionId, studentId };
    commit({ ...data, votes: [...data.votes, newVote] });
    return { ok: true };
  }

  const value = {
    polls: data.polls,
    votes: data.votes,
    status,
    error,
    reload: load,
    addPoll,
    editPoll,
    deletePoll,
    vote,
  };

  return <PollsContext.Provider value={value}>{children}</PollsContext.Provider>;
}

// a small helper so pages can write: const { polls } = usePolls();
export function usePolls() {
  return useContext(PollsContext);
}
