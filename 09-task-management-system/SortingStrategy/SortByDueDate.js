/** Sort ascending by due date (earliest first). */
export class SortByDueDate {
  /**
   * @param {import('../Task.js').Task[]} tasks
   */
  sort(tasks) {
    tasks.sort((a, b) => a.getDueDate().getTime() - b.getDueDate().getTime());
  }
}
