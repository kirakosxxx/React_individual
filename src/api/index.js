// Chooses which API the app uses.
// If VITE_API_URL is set (npm run dev:server), the REST server is used.
// Otherwise data comes from public/db.json and is saved in localStorage.

import { createLocalApi } from './localApi';
import { createRestApi } from './restApi';

export function createDefaultApi() {
  const url = import.meta.env.VITE_API_URL;
  return url ? createRestApi(url.replace(/\/$/, '')) : createLocalApi();
}

export { VoteRejectedError, NotFoundError, isErrorSimulated, setErrorSimulated } from './errors';
