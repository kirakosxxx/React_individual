import { describe, expect, it } from 'vitest';
import { checkVote, getResults, validatePoll, validateVote } from '../logic';

const poll = {
  id: 'p',
  question: 'Test poll',
  options: [
    { id: 'a', text: 'A' },
    { id: 'b', text: 'B' },
  ],
  closesAt: '2099-01-01T00:00:00Z',
};
const vote = (studentId, optionId) => ({ pollId: 'p', optionId, studentId });

describe('results', () => {
  it('3 and 1 votes give 75% and 25%', () => {
    const r = getResults(poll, [vote('1001', 'a'), vote('1002', 'a'), vote('1003', 'a'), vote('1004', 'b')]);
    expect(r.total).toBe(4);
    expect(r.rows.map((row) => row.percent)).toEqual([75, 25]);
  });

  it('no votes give 0%', () => {
    expect(getResults(poll, []).rows.map((row) => row.percent)).toEqual([0, 0]);
  });
});

describe('special rule', () => {
  it('accepts the first vote and rejects the second vote of the same student', () => {
    expect(checkVote(poll, [], '1001').ok).toBe(true);
    expect(checkVote(poll, [vote('1001', 'a')], '1001').ok).toBe(false);
    expect(checkVote(poll, [vote('1001', 'a')], '1002').ok).toBe(true);
  });

  it('rejects votes after the poll is closed', () => {
    const closed = { ...poll, closesAt: '2020-01-01T00:00:00Z' };
    expect(checkVote(closed, [], '1001').ok).toBe(false);
  });
});

describe('validation', () => {
  it('finds wrong poll values', () => {
    const errors = validatePoll({ question: 'Hi', options: ['Only one'], closesAt: '2020-01-01T10:00' });
    expect(errors.question).toBeDefined();
    expect(errors.options).toBeDefined();
    expect(errors.closesAt).toBeDefined();
  });

  it('accepts correct poll values', () => {
    expect(validatePoll({ question: 'Best day?', options: ['Mon', 'Fri'], closesAt: '2099-01-01T10:00' })).toEqual({});
  });

  it('student ID must be 4 to 10 digits', () => {
    expect(validateVote({ optionId: 'a', studentId: 'abc' }).studentId).toBeDefined();
    expect(validateVote({ optionId: 'a', studentId: '100101' })).toEqual({});
  });
});
