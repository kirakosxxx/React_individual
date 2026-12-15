// Counting votes and percentages for one poll.

/**
 * Example: 3 votes for A and 1 vote for B
 *   -> total 4, A = 75%, B = 25%.
 * Percentages are rounded to one decimal place (1/3 -> 33.3).
 */
export function computeResults(poll, votes) {
  const pollVotes = votes.filter((v) => v.pollId === poll.id);
  const total = pollVotes.length;

  const rows = poll.options.map((option) => {
    const count = pollVotes.filter((v) => v.optionId === option.id).length;
    const percent = total === 0 ? 0 : Math.round((count * 1000) / total) / 10;
    return { optionId: option.id, text: option.text, count, percent };
  });

  const max = Math.max(0, ...rows.map((r) => r.count));
  const leaders = max > 0 ? rows.filter((r) => r.count === max).map((r) => r.optionId) : [];

  return { total, rows, leaders };
}

/** 75 -> "75%", 33.3 -> "33.3%" */
export function formatPercent(percent) {
  return `${Number.isInteger(percent) ? percent : percent.toFixed(1)}%`;
}

/** Number of votes in one poll. */
export function countVotes(pollId, votes) {
  return votes.reduce((sum, v) => (v.pollId === pollId ? sum + 1 : sum), 0);
}
