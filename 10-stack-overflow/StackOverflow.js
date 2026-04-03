import { User } from './User.js';
import { Tag } from './Tag.js';
import { Question } from './Question.js';
import { Answer } from './Answer.js';
import { Comment } from './Comment.js';

/**
 * Singleton Q&A service — matches awesome-low-level-design TypeScript StackOverflow.
 * Tag registry uses normalized name → Tag (fixes inconsistent Map keys in reference).
 */
export class StackOverflow {
  static _instance = null;

  constructor() {
    /** @type {Map<string, import('./User.js').User>} */
    this._users = new Map();
    /** @type {Map<string, import('./Question.js').Question>} */
    this._questions = new Map();
    /** @type {Map<string, import('./Answer.js').Answer>} */
    this._answers = new Map();
    /** @type {Map<string, import('./Tag.js').Tag>} */
    this._tagsByName = new Map();
  }

  static getInstance() {
    if (StackOverflow._instance == null) {
      StackOverflow._instance = new StackOverflow();
    }
    return StackOverflow._instance;
  }

  static resetInstance() {
    StackOverflow._instance = null;
  }

  /**
   * @param {string} username
   * @param {string} email
   */
  createUser(username, email) {
    const user = new User(username, email);
    this._users.set(user.getUserId(), user);
    return user;
  }

  /**
   * @param {string} userId
   * @param {string} title
   * @param {string} content
   * @param {string[]} questionTags
   */
  postQuestion(userId, title, content, questionTags) {
    const author = this.getUser(userId);

    /** @type {import('./Tag.js').Tag[]} */
    const tagList = [];
    for (const qTag of questionTags) {
      const key = qTag.trim().toLowerCase();
      let tag = this._tagsByName.get(key);
      if (!tag) {
        tag = new Tag(qTag.trim());
        this._tagsByName.set(key, tag);
      }
      tagList.push(tag);
    }
    const question = new Question(author, title, content, tagList);
    this._questions.set(question.getId(), question);
    return question;
  }

  /**
   * @param {string} userId
   * @param {string} questionId
   * @param {string} content
   */
  postAnswer(userId, questionId, content) {
    const author = this.getUser(userId);
    const question = this._questions.get(questionId);
    if (!question) throw new Error('Question Does Not Exist');

    const answer = new Answer(author, question, content);
    question.addAnswer(answer);
    this._answers.set(answer.getId(), answer);
    return answer;
  }

  /** @param {string} userId */
  getUser(userId) {
    const user = this._users.get(userId);
    if (!user) throw new Error('User Does Not Exist');
    return user;
  }

  /**
   * @param {string} userId
   * @param {import('./Question.js').Question | import('./Answer.js').Answer} commentable
   * @param {string} content
   */
  addComment(userId, commentable, content) {
    const author = this.getUser(userId);
    const comment = new Comment(author, content);
    commentable.addComment(comment);
    return comment;
  }

  /**
   * @param {string} userId
   * @param {import('./Question.js').Question | import('./Answer.js').Answer} votable
   * @param {number} voteType
   */
  vote(userId, votable, voteType) {
    const user = this.getUser(userId);
    votable.vote(user, voteType);
  }

  /** @param {string} answerId */
  acceptAnswer(answerId) {
    const answer = this._answers.get(answerId);
    if (!answer) throw new Error('Answer Not Found');

    const question = answer.getQuestion();
    if (question.getAcceptedAnswer()) throw new Error('Question already has an accepted answer');
    answer.markAsAccepted();
    question.acceptAnswer(answer);
  }

  /** @param {string} query */
  searchQuestions(query) {
    const lowerQuery = query.toLowerCase();

    return [...this._questions.values()].filter(
      (q) =>
        q.getTitle().toLowerCase().includes(lowerQuery) ||
        q.getContent().toLowerCase().includes(lowerQuery) ||
        q.getTags().some((t) => t.getName().toLowerCase() === lowerQuery)
    );
  }

  /** @param {string} userId */
  getQuestionsByUser(userId) {
    return [...this._questions.values()].filter((q) => q.getAuthor().getUserId() === userId);
  }

  /** @param {string} questionId */
  getQuestion(questionId) {
    const q = this._questions.get(questionId);
    if (!q) throw new Error('Question Not Found');
    return q;
  }

  /** @param {string} answerId */
  getAnswer(answerId) {
    const a = this._answers.get(answerId);
    if (!a) throw new Error('Answer Not Found');
    return a;
  }

  /** @returns {IterableIterator<import('./Question.js').Question>} */
  listQuestions() {
    return this._questions.values();
  }

  /** @returns {import('./User.js').User[]} */
  listUsers() {
    return [...this._users.values()];
  }
}
