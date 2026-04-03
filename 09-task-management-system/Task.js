import { newId } from './id.js';
import { TaskStatus } from './TaskStatus.js';
import { Comment } from './Comment.js';
import { ActivityLog } from './ActivityLog.js';

export class Task {
  /**
   * @param {string} title
   * @param {string} description
   * @param {Date} dueDate
   * @param {string} priority value from TaskPriority
   * @param {import('./User.js').User} createdBy
   */
  constructor(title, description, dueDate, priority, createdBy) {
    this._id = newId();
    this._title = title;
    this._description = description;
    this._priority = priority;
    this._dueDate = dueDate;
    this._createdBy = createdBy;

    this._status = TaskStatus.TODO;
    /** @type {import('./User.js').User | null} */
    this._assignedTo = null;
    /** @type {Comment[]} */
    this._comments = [];
    /** @type {Task[]} */
    this._subtasks = [];
    /** @type {ActivityLog[]} */
    this._history = [];
    /** @type {Date | null} */
    this._reminderAt = null;

    this.logActivity('Created');
  }

  /** @param {Comment} comment */
  addComment(comment) {
    this._comments.push(comment);
    this.logActivity(`Comment added by ${comment.getAuthor().getName()}`);
  }

  /** @param {Task} subtask */
  addSubtask(subtask) {
    this._subtasks.push(subtask);
    this.logActivity(`Subtask added: ${subtask.getTitle()}`);
  }

  /** @param {string} action */
  logActivity(action) {
    this._history.push(new ActivityLog(action, this._createdBy));
  }

  /** @param {string} status */
  updateStatus(status) {
    this._status = status;
    this.logActivity(`Status changed to ${status}`);
  }

  /** @param {string} priority */
  updatePriority(priority) {
    this._priority = priority;
    this.logActivity(`Priority changed to ${priority}`);
  }

  /** @param {import('./User.js').User} user */
  assignUser(user) {
    this._assignedTo = user;
    this.logActivity(`Assigned to ${user.getName()}`);
  }

  /** @param {Date | null} when */
  setReminderAt(when) {
    this._reminderAt = when;
    this.logActivity(when ? `Reminder set for ${when.toISOString()}` : 'Reminder cleared');
  }

  /** @param {Date} d */
  setDueDate(d) {
    this._dueDate = d;
    this.logActivity(`Due date set to ${d.toISOString()}`);
  }

  /** @param {string} text */
  setDescription(text) {
    this._description = text;
    this.logActivity('Description updated');
  }

  getId() {
    return this._id;
  }

  getTitle() {
    return this._title;
  }

  getPriority() {
    return this._priority;
  }

  getDueDate() {
    return this._dueDate;
  }

  getAssignedTo() {
    return this._assignedTo;
  }

  getCreatedBy() {
    return this._createdBy;
  }

  getDescription() {
    return this._description;
  }

  getStatus() {
    return this._status;
  }

  getReminderAt() {
    return this._reminderAt;
  }

  getComments() {
    return [...this._comments];
  }

  getHistory() {
    return [...this._history];
  }
}
