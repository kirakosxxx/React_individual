import { describe, expect, it } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp, sampleDb, testApi } from './helpers';

describe('polls list page', () => {
  it('shows loading first, then the polls', async () => {
    renderApp('/');
    expect(screen.getByRole('status')).toHaveTextContent('Loading polls');
    expect(await screen.findByRole('link', { name: 'Favourite programming language?' })).toBeInTheDocument();
    expect(screen.getByText('Showing 2 of 2 polls')).toBeInTheDocument();
  });

  it('filters open and closed polls', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await screen.findByText('Showing 2 of 2 polls');

    await user.click(screen.getByLabelText(/^Closed/));
    expect(screen.getByRole('link', { name: 'Preferred exam format' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Favourite programming language?' })).not.toBeInTheDocument();

    await user.click(screen.getByLabelText(/^Open/));
    expect(screen.getByRole('link', { name: 'Favourite programming language?' })).toBeInTheDocument();
  });

  it('shows an empty result when the search finds nothing', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await screen.findByText('Showing 2 of 2 polls');
    await user.type(screen.getByLabelText('Search by question'), 'zzz');
    expect(screen.getByRole('heading', { name: 'No polls match' })).toBeInTheDocument();
  });

  it('shows the error state and can try again', async () => {
    const user = userEvent.setup();
    const api = testApi(sampleDb(), { fail: true });
    renderApp('/', api);
    expect(await screen.findByRole('alert')).toHaveTextContent('simulated API error');

    api.setFailing(false);
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Showing 2 of 2 polls')).toBeInTheDocument();
  });
});

describe('voting and the special rule', () => {
  it('3 and 1 votes show 75% and 25%; a second vote of the same student is rejected', async () => {
    const user = userEvent.setup();
    const db = sampleDb();
    db.votes = [
      { id: 'v1', pollId: 'open1', optionId: 'a', participantId: '1001' },
      { id: 'v2', pollId: 'open1', optionId: 'a', participantId: '1002' },
      { id: 'v3', pollId: 'open1', optionId: 'a', participantId: '1003' },
      { id: 'v4', pollId: 'open1', optionId: 'b', participantId: '1004' },
    ];
    const { unmount } = renderApp('/polls/open1/results', testApi(db));
    expect(await screen.findByText('75%')).toBeInTheDocument();
    expect(screen.getByText('25%')).toBeInTheDocument();
    unmount();

    // Student 1004 tries to vote again
    renderApp('/polls/open1', testApi(db));
    await user.click(await screen.findByLabelText('JavaScript'));
    await user.clear(screen.getByLabelText('Student ID (participant)'));
    await user.type(screen.getByLabelText('Student ID (participant)'), '1004');
    await user.click(screen.getByRole('button', { name: 'Vote' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('already voted');

    await user.click(screen.getByRole('link', { name: 'Results' }));
    expect(await screen.findByText('75%')).toBeInTheDocument(); // result stays the same
    expect(screen.getByText('Total votes:').textContent).toContain('4');
  });

  it('accepts a new vote and updates the results', async () => {
    const user = userEvent.setup();
    renderApp('/polls/open1');
    await user.click(await screen.findByLabelText('Python'));
    await user.type(screen.getByLabelText('Student ID (participant)'), '200200');
    await user.click(screen.getByRole('button', { name: 'Vote' }));
    expect(await screen.findByText(/Vote of participant 200200 was saved/)).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'See the results' }));
    const list = await screen.findByRole('list', { name: 'Results by option' });
    expect(within(list).getByText('100%')).toBeInTheDocument();
  });

  it('shows field errors for wrong input in the vote form', async () => {
    const user = userEvent.setup();
    renderApp('/polls/open1');
    await user.type(await screen.findByLabelText('Student ID (participant)'), 'abc');
    await user.click(screen.getByRole('button', { name: 'Vote' }));
    expect(screen.getByText('Choose one option.')).toBeInTheDocument();
    expect(screen.getByText('Student ID must contain digits only.')).toBeInTheDocument();
  });

  it('does not show a vote form for a closed poll', async () => {
    renderApp('/polls/closed1');
    expect(await screen.findByText(/This poll is closed/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Vote' })).not.toBeInTheDocument();
  });
});

describe('create, edit and delete (CRUD)', () => {
  it('shows validation errors next to the fields', async () => {
    const user = userEvent.setup();
    renderApp('/polls/new');
    await user.click(await screen.findByRole('button', { name: 'Create poll' }));
    expect(screen.getByText('Question is required.')).toBeInTheDocument();
    expect(screen.getAllByText('Option text is required.')).toHaveLength(2);
    expect(screen.getByLabelText('Question *')).toHaveFocus();
  });

  it('creates a poll, edits it and deletes it', async () => {
    const user = userEvent.setup();
    renderApp('/polls/new');

    await user.type(await screen.findByLabelText('Question *'), 'Where should the trip go?');
    await user.type(screen.getByLabelText('Option 1'), 'Dilijan');
    await user.type(screen.getByLabelText('Option 2'), 'Sevan');
    await user.click(screen.getByRole('button', { name: 'Create poll' }));
    expect(await screen.findByRole('heading', { name: 'Where should the trip go?' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Edit' }));
    const question = await screen.findByLabelText('Question *');
    await user.clear(question);
    await user.type(question, 'Where should the spring trip go?');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByRole('heading', { name: 'Where should the spring trip go?' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: 'Yes, delete' }));
    expect(await screen.findByText(/was deleted/)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText('Showing 2 of 2 polls')).toBeInTheDocument());
  });

  it('shows "Poll not found" for an unknown address', async () => {
    renderApp('/polls/does-not-exist');
    expect(await screen.findByRole('heading', { name: 'Poll not found' })).toBeInTheDocument();
  });
});
