import { describe, expect, it } from 'vitest';
import { computeResults, formatPercent } from '../logic/results';
import { checkVote, isPollOpen } from '../logic/rules';
import { validateParticipantId, validatePoll, validateVote } from '../logic/validation';

const poll = {
  id: 'p',
  question: 'Two options',
  options: [
    { id: 'a', text: 'A' },
    { id: 'b', text: 'B' },
  ],
  closesAt: '2099-01-01T00:00:00.000Z',
};
const vote = (participantId, optionId) => ({ id: participantId, pollId: 'p', optionId, participantId });

describe('results (votes and percentages)', () => {
  it('3 and 1 votes give 75% and 25% (check from the task)', () => {
    const votes = [vote('1001', 'a'), vote('1002', 'a'), vote('1003', 'a'), vote('1004', 'b')];
    const r = computeResults(poll, votes);
    expect(r.total).toBe(4);
    expect(r.rows.map((row) => row.count)).toEqual([3, 1]);
    expect(r.rows.map((row) => formatPercent(row.percent))).toEqual(['75%', '25%']);
    expect(r.leaders).toEqual(['a']);
  });

  it('shows 0% for every option when there are no votes', () => {
    const r = computeResults(poll, []);
    expect(r.total).toBe(0);
    expect(r.rows.map((row) => row.percent)).toEqual([0, 0]);
    expect(r.leaders).toEqual([]);
  });

  it('rounds to one decimal place', () => {
    const three = { ...poll, options: [...poll.options, { id: 'c', text: 'C' }] };
    const r = computeResults(three, [vote('1', 'a'), vote('2', 'b'), vote('3', 'c')]);
    expect(formatPercent(r.rows[0].percent)).toBe('33.3%');
  });
});

describe('special rule: one vote per participant, before closing', () => {
  const now = new Date('2026-12-15T12:00:00Z').getTime();

  it('accepts the first vote', () => {
    expect(checkVote({ poll, votes: [], participantId: '1001', optionId: 'a', now }).ok).toBe(true);
  });

  it('rejects a second vote from the same participant', () => {
    const result = checkVote({ poll, votes: [vote('1001', 'a')], participantId: '1001', optionId: 'b', now });
    expect(result.ok).toBe(false);
    expect(result.reason).toMatch(/already voted/);
  });

  it('allows a different participant', () => {
    expect(checkVote({ poll, votes: [vote('1001', 'a')], participantId: '1002', optionId: 'b', now }).ok).toBe(true);
  });

  it('rejects votes after the closing time', () => {
    const closed = { ...poll, closesAt: '2026-12-01T00:00:00Z' };
    expect(isPollOpen(closed, now)).toBe(false);
    const result = checkVote({ poll: closed, votes: [], participantId: '1001', optionId: 'a', now });
    expect(result.ok).toBe(false);
    expect(result.reason).toMatch(/closed/);
  });
});

describe('form validation', () => {
  const now = new Date('2026-12-15T12:00:00Z').getTime();
  const good = {
    question: 'Which day is best?',
    description: '',
    closesAt: '2027-01-10T10:00',
    options: [
      { id: '1', text: 'Monday' },
      { id: '2', text: 'Friday' },
    ],
  };

  it('accepts correct values', () => {
    expect(validatePoll(good, { now })).toEqual({});
  });

  it('requires a question and at least two options', () => {
    const errors = validatePoll({ ...good, question: '  ', options: [{ id: '1', text: 'Only one' }] }, { now });
    expect(errors.question).toBe('Question is required.');
    expect(errors.options).toBe('Add at least 2 options.');
  });

  it('finds empty and duplicate options', () => {
    const errors = validatePoll(
      { ...good, options: [{ id: '1', text: 'Yes' }, { id: '2', text: 'yes ' }, { id: '3', text: '' }] },
      { now },
    );
    expect(errors.optionItems).toEqual({ 1: 'This option is a duplicate.', 2: 'Option text is required.' });
  });

  it('rejects a closing time in the past for a new poll', () => {
    expect(validatePoll({ ...good, closesAt: '2026-01-01T10:00' }, { now }).closesAt).toMatch(/future/);
  });

  it('checks the student ID is a number with 4 to 10 digits', () => {
    expect(validateParticipantId('')).toMatch(/required/);
    expect(validateParticipantId('ab12')).toMatch(/digits only/);
    expect(validateParticipantId('12')).toMatch(/4 to 10/);
    expect(validateParticipantId('100101')).toBe('');
    expect(validateVote({ optionId: '', participantId: '100101' }).optionId).toBe('Choose one option.');
  });
});
