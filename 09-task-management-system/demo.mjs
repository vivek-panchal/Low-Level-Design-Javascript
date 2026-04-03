/**
 * Mirrors TaskManagementSystemDemo.ts from awesome-low-level-design.
 */
import { TaskManagementSystem } from './TaskManagementSystem.js';
import { TaskPriority } from './TaskPriority.js';
import { TaskStatus } from './TaskStatus.js';
import { SortByDueDate } from './SortingStrategy/SortByDueDate.js';

TaskManagementSystem.resetInstance();
const taskManagementSystem = TaskManagementSystem.getInstance();

const user1 = taskManagementSystem.createUser('John Doe', 'john@example.com');
const user2 = taskManagementSystem.createUser('Jane Smith', 'jane@example.com');

const taskList1 = taskManagementSystem.createTaskList('Enhancements');
const taskList2 = taskManagementSystem.createTaskList('Bug Fix');

const task1 = taskManagementSystem.createTask(
  taskList1.getId(),
  'Task 1',
  'Description 1',
  new Date(),
  TaskPriority.LOW,
  user1.getId()
);
const task2 = taskManagementSystem.createTask(
  taskList1.getId(),
  'Task 2',
  'Description 2',
  new Date(),
  TaskPriority.MEDIUM,
  user1.getId()
);
const task3 = taskManagementSystem.createTask(
  taskList2.getId(),
  'Task 3',
  'Description 3',
  new Date(),
  TaskPriority.HIGH,
  user2.getId()
);

taskManagementSystem.updateTaskStatus(task2.getId(), TaskStatus.IN_PROGRESS);
taskManagementSystem.assignTask(task2.getId(), user2.getId());

const searchResults = taskManagementSystem.searchTasks('Task', new SortByDueDate());
console.log('\nTasks with keyword Task:');
for (const task of searchResults) {
  console.log(task.getTitle());
}

const filteredTasks = taskManagementSystem.listTasksByStatus(TaskStatus.TODO);
console.log('\nTODO Tasks:');
for (const task of filteredTasks) {
  console.log(task.getTitle());
}

taskManagementSystem.updateTaskStatus(task2.getId(), TaskStatus.DONE);

const userTaskList = taskManagementSystem.listTasksByUser(user2.getId());
console.log(`\nTasks assigned to ${user2.getName()}:`);
for (const task of userTaskList) {
  console.log(task.getTitle());
}

taskManagementSystem.deleteTask(task3.getId());
console.log('\nDeleted task3. Demo done.\n');
