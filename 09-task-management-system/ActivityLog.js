import { newId } from './id.js';

export class ActivityLog {
  /**
   * @param {string} action
   * @param {import('./User.js').User} performedBy
   */
  constructor(action, performedBy) {
    this._logId = newId();
    this._action = action;
    this._performedBy = performedBy;
    this._timestamp = new Date();
  }

  getAction() {
    return this._action;
  }

  getPerformedBy() {
    return this._performedBy;
  }

  getTimestamp() {
    return this._timestamp;
  }
}
