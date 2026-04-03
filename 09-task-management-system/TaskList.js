import { newId } from './id.js';

export class TaskList {
  /**
   * @param {string} name
   */
  constructor(name) {
    this._id = newId();
    this._name = name;
    /** @type {import('./Task.js').Task[]} */
    this._tasks = [];
  }

  /** @param {import('./Task.js').Task} task */
  addTask(task) {
    this._tasks.push(task);
  }

  getTasks() {
    return this._tasks;
  }

  getId() {
    return this._id;
  }

  getName() {
    return this._name;
  }
}
