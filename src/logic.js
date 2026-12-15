// Pure functions (no React). They are easy to understand and easy to test.

// Is the poll still open? (its closing time is in the future)
export function isOpen(poll, now = Date.now()) {
  return new Date(poll.closesAt).getTime() > now;
}

// THE SPECIAL RULE: one student = one vote per poll, only before closing.
export function checkVote(poll, votes, studentId, now = Date.now()) {
  if (!isOpen(poll, now)) {
    return { ok: false, message: 'This poll is closed. You cannot vote any more.' };
  }
  const alreadyVoted = votes.some((v) => v.pollId === poll.id && v.studentId === studentId);
  if (alreadyVoted) {
    return { ok: false, message: `Student ${studentId} has already voted in this poll.` };
  }
  return { ok: true };
}

// RESULTS: votes and percentage for every option.
// Example: 3 and 1 votes -> 75% and 25%.
export function getResults(poll, votes) {
  const pollVotes = votes.filter((v) => v.pollId === poll.id);
  const total = pollVotes.length;
  const rows = poll.options.map((option) => {
    const count = pollVotes.filter((v) => v.optionId === option.id).length;
    const percent = total === 0 ? 0 : Math.round((count / total) * 100);
    return { id: option.id, text: option.text, count, percent };
  });
  return { total, rows };
}

// FORM CHECKS. They return an object with error messages ({} = no errors).
export function validatePoll({ question, options, closesAt }, now = Date.now()) {
  const errors = {};
  if (question.trim().length < 5) {
    errors.question = 'Question must have at least 5 characters.';
  }
  if (options.length < 2) {
    errors.options = 'Write at least 2 options, one on each line.';
  } else if (new Set(options.map((o) => o.toLowerCase())).size !== options.length) {
    errors.options = 'Options must be different.';
  }
  if (!closesAt) {
    errors.closesAt = 'Choose the closing date and time.';
  } else if (new Date(closesAt).getTime() <= now) {
    errors.closesAt = 'Closing time must be in the future.';
  }
  return errors;
}

export function validateVote({ optionId, studentId }) {
  const errors = {};
  if (!optionId) {
    errors.optionId = 'Choose one option.';
  }
  if (!/^\d{4,10}$/.test(studentId)) {
    errors.studentId = 'Student ID must be 4 to 10 digits.';
  }
  return errors;
}
