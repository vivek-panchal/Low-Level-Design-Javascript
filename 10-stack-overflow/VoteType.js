/** @see VoteTypeEnum in awesome-low-level-design TypeScript */
export const VoteType = Object.freeze({
  UPVOTE: 1,
  DOWNVOTE: -1,
});

/**
 * @param {string} s
 */
export function parseVoteType(s) {
  const k = String(s).trim().toLowerCase();
  if (k === 'up' || k === 'upvote' || k === '1') return VoteType.UPVOTE;
  if (k === 'down' || k === 'downvote' || k === '-1') return VoteType.DOWNVOTE;
  return null;
}
