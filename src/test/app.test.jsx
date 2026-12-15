import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { PollsProvider } from '../PollsContext';
import App from '../App';

const data = {
  polls: [
    {
      id: 'open1',
      question: 'Favourite language?',
      options: [
        { id: 'a', text: 'JavaScript' },
        { id: 'b', text: 'Python' },
      ],
      closesAt: '2099-01-01T12:00:00Z',
    },
    {
      id: 'closed1',
      question: 'Exam format',
      options: [
        { id: 'w', text: 'Written' },
        { id: 'o', text: 'Oral' },
      ],
      closesAt: '2020-01-01T12:00:00Z',
    },
  ],
  votes: [
    { id: 'v1', pollId: 'open1', optionId: 'a', studentId: '1001' },
    { id: 'v2', pollId: 'open1', optionId: 'a', studentId: '1002' },
    { id: 'v3', pollId: 'open1', optionId: 'a', studentId: '1003' },
    { id: 'v4', pollId: 'open1', optionId: 'b', studentId: '1004' },
  ],
};

// fake API: fetch() returns our test data (or an error)
function renderApp(route, { fail = false } = {}) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => (fail ? { ok: false, status: 500 } : { ok: true, json: async () => structuredClone(data) })),
  );
  render(
    <MemoryRouter initialEntries={[route]}>
      <PollsProvider>
        <App />
      </PollsProvider>
    </MemoryRouter>,
  );
}

describe('app', () => {
  it('shows loading, then the list; the filter shows closed polls', async () => {
    const user = userEvent.setup();
    renderApp('/');
    expect(screen.getByText('Loading…')).toBeInTheDocument();
    expect(await screen.findByText('Favourite language?')).toBeInTheDocument();

    await user.click(screen.getByLabelText('Closed'));
    expect(screen.getByText('Exam format')).toBeInTheDocument();
    expect(screen.queryByText('Favourite language?')).not.toBeInTheDocument();
  });

  it('shows the empty result when the search finds nothing', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await user.type(await screen.findByLabelText('Search'), 'zzz');
    expect(screen.getByText('No polls found.')).toBeInTheDocument();
  });

  it('shows the error state when the API fails', async () => {
    renderApp('/', { fail: true });
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load data');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('shows 75% and 25%, rejects a second vote, and the result stays the same', async () => {
    const user = userEvent.setup();
    renderApp('/polls/open1/results');
    expect(await screen.findByText('75%')).toBeInTheDocument();
    expect(screen.getByText('25%')).toBeInTheDocument();

    await user.click(screen.getByText('← Back to the poll'));
    await user.click(screen.getByLabelText('Python'));
    await user.type(screen.getByLabelText('Student ID'), '1004'); // 1004 already voted
    await user.click(screen.getByRole('button', { name: 'Vote' }));
    expect(screen.getByRole('alert')).toHaveTextContent('already voted');

    await user.click(screen.getByRole('link', { name: 'Results' }));
    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('shows errors for wrong input', async () => {
    const user = userEvent.setup();
    renderApp('/new');
    await user.click(await screen.findByRole('button', { name: 'Save' }));
    expect(screen.getByText('Question must have at least 5 characters.')).toBeInTheDocument();
    expect(screen.getByText('Write at least 2 options, one on each line.')).toBeInTheDocument();
  });

  it('creates, edits and deletes a poll', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    renderApp('/new');

    await user.type(await screen.findByLabelText('Question'), 'Where to go?');
    await user.type(screen.getByLabelText('Options (one per line)'), 'Dilijan{Enter}Sevan');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('heading', { name: 'Where to go?' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Edit' }));
    await user.clear(screen.getByLabelText('Question'));
    await user.type(screen.getByLabelText('Question'), 'Where to go in spring?');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByRole('heading', { name: 'Where to go in spring?' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByRole('heading', { name: 'All polls' })).toBeInTheDocument();
    expect(screen.queryByText('Where to go in spring?')).not.toBeInTheDocument();
  });
});
