// API mode 1 (default, also used on GitHub Pages):
// the first time, starting data is downloaded with fetch() from public/db.json.
// After that every change is saved in the browser's localStorage,
// so it is still there after the page is refreshed.
// Every call waits a little (latency) so the loading state is visible, like a real server.

import { checkVote } from '../logic/rules';
import { NotFoundError, VoteRejectedError, isErrorSimulated, newId } from './errors';

export const DB_KEY = 'polls-app-db-v1';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const copy = (value) => JSON.parse(JSON.stringify(value));

export function createLocalApi({
  storage = window.localStorage,
  seedUrl = `${import.meta.env.BASE_URL}db.json`,
  fetchFn = (...args) => fetch(...args),
  latency = 350,
  shouldFail = isErrorSimulated,
} = {}) {
  async function readDb() {
    const saved = storage.getItem(DB_KEY);
    if (saved) return JSON.parse(saved);

    const response = await fetchFn(seedUrl);
    if (!response.ok) {
      throw new Error(`Could not load starting data (HTTP ${response.status}).`);
    }
    const db = await response.json();
    storage.setItem(DB_KEY, JSON.stringify(db));
    return db;
  }

  function writeDb(db) {
    storage.setItem(DB_KEY, JSON.stringify(db));
  }

  // Every API function goes through here: wait, maybe fail, then work on the data.
  async function request(work) {
    await wait(latency);
    if (shouldFail()) {
      throw new Error('The server did not answer (simulated API error).');
    }
    const db = await readDb();
    const result = work(db);
    return copy(result);
  }

  return {
    mode: 'local',

    listPolls: () => request((db) => db.polls),

    getPoll: (id) =>
      request((db) => {
        const poll = db.polls.find((p) => p.id === id);
        if (!poll) throw new NotFoundError('Poll not found.');
        return poll;
      }),

    createPoll: (data) =>
      request((db) => {
        const poll = { ...data, id: newId('p'), createdAt: new Date().toISOString() };
        db.polls.push(poll);
        writeDb(db);
        return poll;
      }),

    updatePoll: (id, data) =>
      request((db) => {
        const index = db.polls.findIndex((p) => p.id === id);
        if (index === -1) throw new NotFoundError('Poll not found.');
        db.polls[index] = { ...db.polls[index], ...data, id };
        writeDb(db);
        return db.polls[index];
      }),

    deletePoll: (id) =>
      request((db) => {
        db.polls = db.polls.filter((p) => p.id !== id);
        db.votes = db.votes.filter((v) => v.pollId !== id); // votes of a deleted poll are removed too
        writeDb(db);
        return { id };
      }),

    listVotes: () => request((db) => db.votes),

    castVote: ({ pollId, optionId, participantId }) =>
      request((db) => {
        const poll = db.polls.find((p) => p.id === pollId);
        const check = checkVote({ poll, votes: db.votes, participantId, optionId });
        if (!check.ok) throw new VoteRejectedError(check.reason);
        const vote = {
          id: newId('v'),
          pollId,
          optionId,
          participantId,
          createdAt: new Date().toISOString(),
        };
        db.votes.push(vote);
        writeDb(db);
        return vote;
      }),
  };
}
