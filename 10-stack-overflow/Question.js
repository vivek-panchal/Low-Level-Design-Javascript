import { newId } from './id.js';
import { Vote } from './Vote.js';
import { VoteType } from './VoteType.js';
import { ReputationType } from './ReputationType.js';

export class Question {
  /**
   * @param {import('./User.js').User} author
   * @param {string} title
   * @param {string} content
   * @param {import('./Tag.js').Tag[]} tags
   */
  constructor(author, title, content, tags) {
    this._id = newId();
    this._author = author;
    this._title = title;
    this._content = content;
    this._creationDate = new Date();
    /** @type {import('./Answer.js').Answer[]} */
    this._answers = [];
    /** @type {Vote[]} */
    this._votes = [];
    /** @type {import('./Comment.js').Comment[]} */
    this._comments = [];
    this._tags = tags;
    /** @type {import('./Answer.js').Answer | null} */
    this._acceptedAnswer = null;
  }

  /** @param {import('./Answer.js').Answer} answer */
  addAnswer(answer) {
    this._answers.push(answer);
  }

  /** @param {import('./Answer.js').Answer} answer */
  acceptAnswer(answer) {
    this._acceptedAnswer = answer;
  }

  /**
   * @param {import('./User.js').User} voter
   * @param {number} type
   */
  vote(voter, type) {
    const prev = this._votes.find((v) => v.getVoter().getUserId() === voter.getUserId());
    if (prev) {
      const oldDelta = prev.getVoteType() === VoteType.UPVOTE
        ? ReputationType.QUESTION_UPVOTE
        : ReputationType.QUESTION_DOWNVOTE;
      this._author.updateReputation(-oldDelta);
    }
    this._votes = this._votes.filter((v) => v.getVoter().getUserId() !== voter.getUserId());
    this._votes.push(new Vote(voter, type));
    this._author.updateReputation(
      type === VoteType.UPVOTE ? ReputationType.QUESTION_UPVOTE : ReputationType.QUESTION_DOWNVOTE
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

  getId() {
    return this._id;
  }

  getAuthor() {
    return this._author;
  }

  getTitle() {
    return this._title;
  }

  getContent() {
    return this._content;
  }

  getTags() {
    return this._tags;
  }

  getAnswers() {
    return this._answers;
  }

  getAcceptedAnswer() {
    return this._acceptedAnswer;
  }
}
