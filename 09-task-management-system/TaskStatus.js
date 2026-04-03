/** @see https://github.com/ashishps1/awesome-low-level-design/blob/main/solutions/typescript/src/TaskManagement/TaskStatusEnum.ts */
export const TaskStatus = Object.freeze({
  TODO: 'TODO',
  IN_PROGRESS: 'IN_PROGRESS',
  DONE: 'DONE',
  BLOCKED: 'BLOCKED',
});

/**
 * @param {string} s
 */
export function parseTaskStatus(s) {
  const k = String(s).trim().toUpperCase().replace(/-/g, '_').replace(/\s+/g, '_');
  if (k === 'IN_PROGRESS' || k === 'INPROGRESS') return TaskStatus.IN_PROGRESS;
  if (k in TaskStatus) return /** @type {string} */ (TaskStatus[/** @type {keyof typeof TaskStatus} */ (k)]);
  return null;
}
