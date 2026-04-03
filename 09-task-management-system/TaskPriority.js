/** @see https://github.com/ashishps1/awesome-low-level-design/blob/main/solutions/typescript/src/TaskManagement/TaskPriorityEnum.ts */
export const TaskPriority = Object.freeze({
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
});

/**
 * @param {string} s
 */
export function parseTaskPriority(s) {
  const k = String(s).trim().toUpperCase();
  if (k in TaskPriority) return /** @type {keyof typeof TaskPriority} */ (k);
  return null;
}
