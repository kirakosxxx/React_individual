# React_individual — Topic 21: Polls and voting system

**21. Հարցումների և քվեարկության համակարգ**

A React app where you can create polls, vote with a student ID and see the results
(number of votes and percentage for every option).

**Live app:** https://kirakosxxx.github.io/React_individual/ (after GitHub Pages is turned on, see below)

## Features

| Requirement | Where it is done |
|---|---|
| 3+ pages with React Router, one details page | Poll list `/`, poll details and voting `/polls/:id`, results `/polls/:id/results`, plus create `/polls/new` and edit `/polls/:id/edit` |
| Data from an API, loading / error / empty states | `src/api/` (fetch of `db.json` or a json-server REST API); `src/components/StateViews.jsx` |
| CRUD that stays after refresh | Create, view, edit and delete polls; votes are added. Saved in `localStorage` (or in `db.json` when json-server is used) |
| Form validation with messages next to the field | `src/logic/validation.js`, `PollForm.jsx`, `VoteForm.jsx` |
| Filter and calculation | Search by question, filter **All / Open / Closed**, sort; votes and % per option (`src/logic/results.js`) |
| Special rule | One student ID = one vote per poll, only before the closing time (`src/logic/rules.js`) |
| Context for shared state | `src/context/PollsContext.jsx` |
| Custom hooks, useMemo, useCallback, useRef | `src/hooks/` (`useLocalStorage`, `useNow`, `usePollResults`, `useFilteredPolls`, `useDocumentTitle`) |
| Small screens and keyboard | Responsive CSS, labels on every field, visible focus, "Skip to content" link |
| Tests | `src/test/` (Vitest + Testing Library), 23 tests |

The check from the task: with **3** votes for one option and **1** for the other, the results page
shows **75%** and **25%**. A second vote from the same student is rejected and the result stays the same.
(The sample poll "Preferred format for the final exam" shows exactly this.)

## Run it

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install        # install packages
npm run dev        # start the app at http://localhost:5173
```

### Option: with a real REST API (json-server)

Open two terminals:

```bash
npm run server       # terminal 1: REST API at http://localhost:3001 (file db.json)
npm run dev:server   # terminal 2: the app, using that API
```

On Windows PowerShell use `$env:VITE_API_URL="http://localhost:3001"; npm run dev` for terminal 2.

## API and data storage

The app talks to the data only through `src/api/`. There are two versions with the same functions
(`listPolls`, `getPoll`, `createPoll`, `updatePoll`, `deletePoll`, `listVotes`, `castVote`):

- **Default (also on GitHub Pages):** the starting data is downloaded with `fetch()` from
  `public/db.json`. After that, every change is saved in the browser's **localStorage**
  (key `polls-app-db-v1`), so it is still there after refreshing the page.
  To start again with the sample data, delete this key (DevTools → Application → Local Storage).
- **json-server:** when `VITE_API_URL` is set, the app uses REST requests
  (`GET /polls`, `POST /polls`, `PATCH /polls/:id`, `DELETE /polls/:id`, `GET /votes`, `POST /votes`).
  The data is saved in `db.json` on the server.

To show the **error state**, tick **"Simulate API error (demo)"** at the bottom of the page.

## Tests

```bash
npm test
```

They check: 3 / 1 votes → 75% / 25%; a second vote of the same student is rejected; votes after closing
are rejected; form errors for wrong input; empty search result; API error with "Try again";
create → edit → delete of a poll.

## Build and publish

```bash
npm run build      # result in the dist/ folder
npm run preview    # look at the built version
```

Publishing uses GitHub Actions (`.github/workflows/deploy.yml`): every push to `main` runs the tests,
builds the app and puts it on GitHub Pages. Turn it on once in the repository:
**Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Project structure

```
src/
  api/          localApi.js (fetch + localStorage), restApi.js (json-server), errors.js
  context/      PollsContext.jsx – shared state: polls, votes, loading/error, actions
  hooks/        custom hooks
  logic/        pure functions: rules.js (special rule), results.js (%), validation.js, dates.js
  components/   Layout, PollCard, PollForm, VoteForm, ResultBars, StatusBadge, StateViews
  pages/        PollsListPage, PollDetailsPage, ResultsPage, PollFormPage, NotFoundPage
  test/         tests
public/db.json  starting data
db.json         data file for json-server
```
