// Test helpers: an in-memory API and a function that renders the app at a given address.
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { PollsProvider } from '../context/PollsContext';
import { createLocalApi } from '../api/localApi';

export const FUTURE = '2099-01-01T12:00:00.000Z';
export const PAST = '2020-01-01T12:00:00.000Z';

export function memoryStorage() {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

export function sampleDb() {
  return {
    polls: [
      {
        id: 'open1',
        question: 'Favourite programming language?',
        description: 'Open poll for tests',
        options: [
          { id: 'a', text: 'JavaScript' },
          { id: 'b', text: 'Python' },
        ],
        closesAt: FUTURE,
        createdAt: '2026-12-01T10:00:00.000Z',
      },
      {
        id: 'closed1',
        question: 'Preferred exam format',
        description: '',
        options: [
          { id: 'w', text: 'Written' },
          { id: 'o', text: 'Oral' },
        ],
        closesAt: PAST,
        createdAt: '2019-12-01T10:00:00.000Z',
      },
    ],
    votes: [],
  };
}

/** API that works in memory, with no delay. `fail` makes every call throw. */
export function testApi(db = sampleDb(), { fail = false } = {}) {
  let failing = fail;
  const api = createLocalApi({
    storage: memoryStorage(),
    seedUrl: 'db.json',
    fetchFn: async () => ({ ok: true, json: async () => JSON.parse(JSON.stringify(db)) }),
    latency: 0,
    shouldFail: () => failing,
  });
  api.setFailing = (value) => {
    failing = value;
  };
  return api;
}

export function renderApp(route = '/', api = testApi()) {
  const utils = render(
    <MemoryRouter initialEntries={[route]}>
      <PollsProvider api={api}>
        <App />
      </PollsProvider>
    </MemoryRouter>,
  );
  return { ...utils, api };
}
