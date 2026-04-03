export class Vote {
  /**
   * @param {import('./User.js').User} voter
   * @param {number} type VoteType.UPVOTE | VoteType.DOWNVOTE
   */
  constructor(voter, type) {
    this._voter = voter;
    this._type = type;
  }

  getVoter() {
    return this._voter;
  }

  /** Returns numeric contribution (+1 / -1) for score sum */
  getVoteType() {
    return this._type;
  }
}
