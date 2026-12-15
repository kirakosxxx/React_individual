// The special rule of topic 21:
// one participant can give only ONE vote in a poll, and only before the closing time.

/** A poll is open while its closing time is still in the future. */
export function isPollOpen(poll, now = Date.now()) {
  return new Date(poll.closesAt).getTime() > now;
}

/** Has this participant already voted in this poll? */
export function hasVoted(pollId, participantId, votes) {
  return votes.some((v) => v.pollId === pollId && v.participantId === participantId);
}

/**
 * Checks whether a vote may be accepted.
 * Returns { ok: true } or { ok: false, reason: '...' }.
 * The same function is used by the vote form (instant feedback)
 * and by the API layer (the final check before saving).
 */
export function checkVote({ poll, votes, participantId, optionId, now = Date.now() }) {
  if (!poll) {
    return { ok: false, reason: 'Poll not found.' };
  }
  if (!isPollOpen(poll, now)) {
    return { ok: false, reason: 'This poll is closed. Voting is no longer possible.' };
  }
  if (!poll.options.some((o) => o.id === optionId)) {
    return { ok: false, reason: 'Please choose one of the options.' };
  }
  if (hasVoted(poll.id, participantId, votes)) {
    return {
      ok: false,
      reason: `Participant ${participantId} has already voted in this poll. Only one vote is allowed.`,
    };
  }
  return { ok: true };
}
