import { User } from './User.js';
import { Task } from './Task.js';
import { TaskList } from './TaskList.js';
import { Comment } from './Comment.js';

/**
 * Singleton facade — matches awesome-low-level-design TypeScript TaskManagementSystem.
 * @see https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/typescript/src/TaskManagement
 */
export class TaskManagementSystem {
  static _instance = null;

  constructor() {
    /** @type {Map<string, import('./User.js').User>} */
    this._users = new Map();
    /** @type {Map<string, import('./Task.js').Task>} */
    this._tasks = new Map();
    /** @type {Map<string, import('./TaskList.js').TaskList>} */
    this._taskLists = new Map();
  }

  static getInstance() {
    if (!TaskManagementSystem._instance) {
      TaskManagementSystem._instance = new TaskManagementSystem();
    }
    return TaskManagementSystem._instance;
  }

  static resetInstance() {
    TaskManagementSystem._instance = null;
  }

  /**
   * @param {string} name
   * @param {string} email
   */
  createUser(name, email) {
    const user = new User(name, email);
    this._users.set(user.getId(), user);
    return user;
  }

  /** @param {string} listName */
  createTaskList(listName) {
    const taskList = new TaskList(listName);
    this._taskLists.set(taskList.getId(), taskList);
    return taskList;
  }

  /**
   * @param {string} listId
   * @param {string} title
   * @param {string} description
   * @param {Date} dueDate
   * @param {string} priority
   * @param {string} createdByUserId
   */
  createTask(listId, title, description, dueDate, priority, createdByUserId) {
    const taskList = this._taskLists.get(listId);
    if (taskList == null) throw new Error('TaskList not found.');

    const createdBy = this._users.get(createdByUserId);
    if (createdBy == null) throw new Error('User not found.');

    const task = new Task(title, description, dueDate, priority, createdBy);

    this._tasks.set(task.getId(), task);
    taskList.addTask(task);
    return task;
  }

  /** @param {string} taskId */
  getTaskById(taskId) {
    const task = this._tasks.get(taskId);
    if (!task) throw new Error(`Task not found: ${taskId}`);
    return task;
  }

  /** @param {string} taskId @param {string} status */
  updateTaskStatus(taskId, status) {
    this.getTaskById(taskId).updateStatus(status);
  }

  /** @param {string} taskId @param {string} priority */
  updateTaskPriority(taskId, priority) {
    this.getTaskById(taskId).updatePriority(priority);
  }

  /**
   * @param {string} taskId
   * @param {string} userId
   */
  assignTask(taskId, userId) {
    const user = this._users.get(userId);
    if (user == null) throw new Error('User not found.');
    this.getTaskById(taskId).assignUser(user);
  }

  /**
   * @param {string} taskId
   * @param {string} commentText
   * @param {User} author
   */
  addComment(taskId, commentText, author) {
    const task = this.getTaskById(taskId);
    task.addComment(new Comment(commentText, author));
  }

  /** @param {string} userId */
  listTasksByUser(userId) {
    return [...this._tasks.values()].filter((task) => userId === task.getAssignedTo()?.getId());
  }

  /** @param {string} status */
  listTasksByStatus(status) {
    return [...this._tasks.values()].filter((task) => task.getStatus() === status);
  }

  /** @param {string} priority */
  listTasksByPriority(priority) {
    return [...this._tasks.values()].filter((task) => task.getPriority() === priority);
  }

  /** @param {string} taskId */
  deleteTask(taskId) {
    this._tasks.delete(taskId);
  }

  /**
   * @param {string} keyword
   * @param {{ sort: (tasks: Task[]) => void }} sortingStrategy
   */
  searchTasks(keyword, sortingStrategy) {
    const matchingTasks = [];
    for (const task of this._tasks.values()) {
      if (
        task.getTitle().includes(keyword) ||
        task.getDescription().includes(keyword)
      ) {
        matchingTasks.push(task);
      }
    }
    sortingStrategy.sort(matchingTasks);
    return matchingTasks;
  }

  /** @param {string} taskId @param {Date | null} when */
  setReminder(taskId, when) {
    this.getTaskById(taskId).setReminderAt(when);
  }

  /** @returns {IterableIterator<import('./User.js').User>} */
  listUsers() {
    return this._users.values();
  }

  /** @returns {IterableIterator<import('./Task.js').Task>} */
  listAllTasks() {
    return this._tasks.values();
  }

  /** @param {string} id */
  getUser(id) {
    return this._users.get(id) ?? null;
  }

  /** @param {string} id */
  getTaskList(id) {
    return this._taskLists.get(id) ?? null;
  }

  /** @returns {IterableIterator<import('./TaskList.js').TaskList>} */
  listTaskLists() {
    return this._taskLists.values();
  }
}
