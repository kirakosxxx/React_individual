# React_individual — Topic 21: Polls and voting system (simple version)

**21. Հարցումների և քվեարկության համակարգ**

Create polls, vote with a student ID, and see how many votes and what percentage every option got.

**Live app:** https://kirakosxxx.github.io/React_individual/
(turn on once: Settings → Pages → Source: GitHub Actions)

> The bigger first version (with json-server, sorting and more checks) is kept in the branch `full-version`.

## Run

```bash
npm install
npm run dev     # opens at http://localhost:5173
npm test        # runs the tests
```

## What the app does

- **Pages (React Router):** list of polls `/`, poll details and voting `/polls/:id`,
  results `/polls/:id/results`, new poll `/new`, edit poll `/polls/:id/edit`.
- **API:** the starting data is loaded with `fetch()` from `public/db.json`.
  The app shows **Loading…**, an **error** box with "Try again", and **empty** messages
  ("No polls found.", "No votes yet.").
- **CRUD:** create, view, edit and delete polls.
- **Saving:** all data is saved in the browser's **localStorage** (key `polls-db`),
  so it stays after refreshing the page. To start again, delete this key in DevTools.
- **Filter and calculation:** show All / Open / Closed polls, search by question,
  count the votes and % of every option.
- **Special rule:** one student ID can vote only once in a poll, and only before it closes.
  Example: 3 and 1 votes show **75%** and **25%**; a second vote from the same student is rejected.
- **Form checks:** question at least 5 characters, at least 2 different options, closing time in the future,
  student ID 4–10 digits. The message is shown under the field.

## Files

```
src/
  main.jsx              start: router + PollsProvider
  App.jsx               menu and routes
  api.js                loadData() with fetch, saveData() to localStorage
  logic.js              isOpen, checkVote (rule), getResults (%), validatePoll, validateVote
  PollsContext.jsx      shared state (polls, votes, loading/error) and CRUD functions
  hooks.js              custom hooks: useFilteredPolls, usePollResults
  components/           PollForm, VoteForm, StateViews (Loading, ErrorBox, Empty)
  pages/                PollsList, PollDetails, PollResults, PollEdit
  test/                 tests (Vitest + Testing Library)
public/db.json          starting data
```

## Tests

`npm test` runs 13 tests: 75% / 25% check, second vote rejected, closed poll rejected,
form errors, empty search result, API error, and create → edit → delete.
