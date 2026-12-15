// API mode 2: a real REST server (json-server, file db.json).
// Start it with "npm run server" and the app with "npm run dev:server".
// json-server gives these endpoints:
//   GET/POST /polls, GET/PATCH/DELETE /polls/:id
//   GET/POST /votes, GET /votes?pollId=..&participantId=.., DELETE /votes/:id

import { checkVote } from '../logic/rules';
import { NotFoundError, VoteRejectedError, isErrorSimulated, newId } from './errors';

export function createRestApi(baseUrl, { fetchFn = (...args) => fetch(...args), shouldFail = isErrorSimulated } = {}) {
  async function http(path, options = {}) {
    if (shouldFail()) {
      throw new Error('The server did not answer (simulated API error).');
    }
    let response;
    try {
      response = await fetchFn(`${baseUrl}${path}`, {
        headers: { 'Content-Type': 'application/json' },
        ...options,
      });
    } catch {
      throw new Error(`Cannot reach the API at ${baseUrl}. Is "npm run server" running?`);
    }
    if (response.status === 404) throw new NotFoundError('Not found.');
    if (!response.ok) throw new Error(`Server error (HTTP ${response.status}).`);
    return response.status === 204 ? null : response.json();
  }

  const send = (method, path, body) => http(path, { method, body: JSON.stringify(body) });

  return {
    mode: 'rest',

    listPolls: () => http('/polls'),

    getPoll: (id) => http(`/polls/${encodeURIComponent(id)}`),

    createPoll: (data) =>
      send('POST', '/polls', { ...data, id: newId('p'), createdAt: new Date().toISOString() }),

    updatePoll: (id, data) => send('PATCH', `/polls/${encodeURIComponent(id)}`, data),

    deletePoll: async (id) => {
      const votes = await http(`/votes?pollId=${encodeURIComponent(id)}`);
      for (const vote of votes) {
        // json-server may already have removed them with the poll; ignore "not found"
        await http(`/votes/${encodeURIComponent(vote.id)}`, { method: 'DELETE' }).catch(() => {});
      }
      await http(`/polls/${encodeURIComponent(id)}`, { method: 'DELETE' });
      return { id };
    },

    listVotes: () => http('/votes'),

    castVote: async ({ pollId, optionId, participantId }) => {
      // Read the newest data from the server, then apply the special rule.
      const poll = await http(`/polls/${encodeURIComponent(pollId)}`);
      const existing = await http(
        `/votes?pollId=${encodeURIComponent(pollId)}&participantId=${encodeURIComponent(participantId)}`,
      );
      const check = checkVote({ poll, votes: existing, participantId, optionId });
      if (!check.ok) throw new VoteRejectedError(check.reason);
      return send('POST', '/votes', {
        id: newId('v'),
        pollId,
        optionId,
        participantId,
        createdAt: new Date().toISOString(),
      });
    },
  };
}
