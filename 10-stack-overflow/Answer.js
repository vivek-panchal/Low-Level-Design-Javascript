import { newId } from './id.js';
import { Vote } from './Vote.js';
import { VoteType } from './VoteType.js';
import { ReputationType } from './ReputationType.js';

export class Answer {
  /**
   * @param {import('./User.js').User} author
   * @param {import('./Question.js').Question} question
   * @param {string} content
   */
  constructor(author, question, content) {
    this._id = newId();
    this._author = author;
    this._question = question;
    this._content = content;
    this._creationDate = new Date();
    /** @type {Vote[]} */
    this._votes = [];
    /** @type {import('./Comment.js').Comment[]} */
    this._comments = [];
    this._isAccepted = false;
  }

  /**
   * @param {import('./User.js').User} voter
   * @param {number} type
   */
  vote(voter, type) {
    const prev = this._votes.find((v) => v.getVoter().getUserId() === voter.getUserId());
    if (prev) {
      const oldDelta = prev.getVoteType() === VoteType.UPVOTE
        ? ReputationType.ANSWER_UPVOTE
        : ReputationType.ANSWER_DOWNVOTE;
      this._author.updateReputation(-oldDelta);
    }
    this._votes = this._votes.filter((v) => v.getVoter().getUserId() !== voter.getUserId());
    this._votes.push(new Vote(voter, type));
    this._author.updateReputation(
      type === VoteType.UPVOTE ? ReputationType.ANSWER_UPVOTE : ReputationType.ANSWER_DOWNVOTE
    );
  }

  getVoteCount() {
    return this._votes.reduce((sum, vote) => sum + vote.getVoteType(), 0);
  }

  /** @param {import('./Comment.js').Comment} comment */
  addComment(comment) {
    this._comments.push(comment);
  }

  getComments() {
    return this._comments;
  }

  getQuestion() {
    return this._question;
  }

  markAsAccepted() {
    if (this._isAccepted) {
      throw new Error('This answer is already accepted');
    }
    this._isAccepted = true;
    this._author.updateReputation(ReputationType.ANSWER_ACCEPTED);
  }

  getId() {
    return this._id;
  }

  getAuthor() {
    return this._author;
  }

  getContent() {
    return this._content;
  }

  getIsAccepted() {
    return this._isAccepted;
  }
}
