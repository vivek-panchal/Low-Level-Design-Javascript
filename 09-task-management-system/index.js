/**
 * Terminal shell for TaskManagementSystem (LLD).
 */
import readline from 'readline';
import { TaskManagementSystem } from './TaskManagementSystem.js';
import { TaskStatus, parseTaskStatus } from './TaskStatus.js';
import { TaskPriority, parseTaskPriority } from './TaskPriority.js';
import { SortByDueDate } from './SortingStrategy/SortByDueDate.js';

function ask(rl, prompt) {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

function tms() {
  return TaskManagementSystem.getInstance();
}

function printHelp() {
  console.log(`
Commands:
  user add <name> <email>           Register user
  users                             List users (id, name)
  list create <name>                Create task list / project
  lists                             List task list ids + names
  task create <listId> <priority> <title>
                                    Create task (due=today, desc empty); priority LOW|MEDIUM|HIGH|CRITICAL
  task due <taskId> <YYYY-MM-DD>    Set due date
  task desc <taskId> <text...>      Set description
  status <taskId> <TODO|IN_PROGRESS|DONE|BLOCKED>
  priority <taskId> <LOW|...>       Change priority
  assign <taskId> <userId>          Assign task
  comment <taskId> <userId> <text...>
  remind <taskId> <ISO|clear>      Reminder (ISO date) or "clear"
  search <keyword>                  Search title+desc, sort by due date
  filter status <status>
  filter priority <priority>
  filter assignee <userId>
  tasks                             List all task ids + titles
  show <taskId>                     Task detail + recent activity
  delete <taskId>                   Remove task from map
  reset                             Clear singleton (fresh demo)
  h / q
`);
}

function fmtUser(u) {
  return `${u.getId().slice(0, 8)}…  ${u.getName()}  <${u.getEmail()}>`;
}

function fmtTask(t) {
  const a = t.getAssignedTo();
  return `${t.getId().slice(0, 8)}…  [${t.getStatus()}] ${t.getTitle()}  → ${a ? a.getName() : 'unassigned'}`;
}

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Task Management System. Type h for help.\n');

  try {
    let running = true;
    while (running) {
      const line = (await ask(rl, '> ')).trim();
      if (!line) continue;
      const parts = line.split(/\s+/).filter(Boolean);
      const cmd = parts[0].toLowerCase();

      if (cmd === 'q' || cmd === 'quit') {
        console.log('Bye.');
        running = false;
        continue;
      }
      if (cmd === 'h' || cmd === 'help') {
        printHelp();
        continue;
      }
      if (cmd === 'reset') {
        TaskManagementSystem.resetInstance();
        console.log('System reset (new singleton).');
        continue;
      }

      const sys = tms();

      if (cmd === 'user' && parts[1]?.toLowerCase() === 'add') {
        const email = parts.slice(3).join(' ');
        const name = parts[2];
        if (!name || !email) {
          console.log('Usage: user add <name> <email>');
          continue;
        }
        const u = sys.createUser(name, email);
        console.log(`OK user id: ${u.getId()}`);
        continue;
      }

      if (cmd === 'users') {
        for (const u of sys.listUsers()) console.log(fmtUser(u));
        console.log('');
        continue;
      }

      if (cmd === 'list' && parts[1]?.toLowerCase() === 'create') {
        const name = parts.slice(2).join(' ');
        if (!name) {
          console.log('Usage: list create <name>');
          continue;
        }
        const tl = sys.createTaskList(name);
        console.log(`OK list id: ${tl.getId()}`);
        continue;
      }

      if (cmd === 'lists') {
        for (const tl of sys.listTaskLists()) {
          console.log(`${tl.getId().slice(0, 8)}…  ${tl.getName()}`);
        }
        console.log('');
        continue;
      }

      if (cmd === 'task' && parts[1]?.toLowerCase() === 'create') {
        const listId = parts[2];
        const pri = parseTaskPriority(parts[3] ?? '');
        const title = parts.slice(4).join(' ');
        if (!listId || !pri || !title) {
          console.log('Usage: task create <listId> <priority> <title>');
          continue;
        }
        const users = [...sys.listUsers()];
        if (!users.length) {
          console.log('Create a user first.');
          continue;
        }
        const createdBy = users[0];
        const due = new Date();
        due.setHours(23, 59, 59, 999);
        const task = sys.createTask(listId, title, '', due, pri, createdBy.getId());
        console.log(`OK task id: ${task.getId()}`);
        continue;
      }

      if (cmd === 'task' && parts[1]?.toLowerCase() === 'due') {
        const taskId = parts[2];
        const d = parts[3];
        if (!taskId || !d) {
          console.log('Usage: task due <taskId> <YYYY-MM-DD>');
          continue;
        }
        const dt = new Date(d + 'T12:00:00');
        if (Number.isNaN(dt.getTime())) {
          console.log('Bad date.');
          continue;
        }
        const task = sys.getTaskById(taskId);
        task.setDueDate(dt);
        console.log('Due date updated.');
        continue;
      }

      if (cmd === 'task' && parts[1]?.toLowerCase() === 'desc') {
        const taskId = parts[2];
        const text = parts.slice(3).join(' ');
        if (!taskId || !text) {
          console.log('Usage: task desc <taskId> <text...>');
          continue;
        }
        const task = sys.getTaskById(taskId);
        task.setDescription(text);
        console.log('Description updated.');
        continue;
      }

      if (cmd === 'status') {
        const taskId = parts[1];
        const st = parseTaskStatus(parts.slice(2).join(' ') || '');
        if (!taskId || !st) {
          console.log('Usage: status <taskId> <TODO|IN_PROGRESS|DONE|BLOCKED>');
          continue;
        }
        sys.updateTaskStatus(taskId, st);
        console.log('OK');
        continue;
      }

      if (cmd === 'priority') {
        const taskId = parts[1];
        const pr = parseTaskPriority(parts[2] ?? '');
        if (!taskId || !pr) {
          console.log('Usage: priority <taskId> <LOW|MEDIUM|HIGH|CRITICAL>');
          continue;
        }
        sys.updateTaskPriority(taskId, pr);
        console.log('OK');
        continue;
      }

      if (cmd === 'assign') {
        const taskId = parts[1];
        const userId = parts[2];
        if (!taskId || !userId) {
          console.log('Usage: assign <taskId> <userId>');
          continue;
        }
        sys.assignTask(taskId, userId);
        console.log('OK');
        continue;
      }

      if (cmd === 'comment') {
        const taskId = parts[1];
        const userId = parts[2];
        const text = parts.slice(3).join(' ');
        const author = sys.getUser(userId);
        if (!taskId || !userId || !text || !author) {
          console.log('Usage: comment <taskId> <userId> <text...>');
          continue;
        }
        sys.addComment(taskId, text, author);
        console.log('OK');
        continue;
      }

      if (cmd === 'remind') {
        const taskId = parts[1];
        const rest = parts.slice(2).join(' ');
        if (!taskId || !rest) {
          console.log('Usage: remind <taskId> <ISO-date|clear>');
          continue;
        }
        if (rest.toLowerCase() === 'clear') {
          sys.setReminder(taskId, null);
        } else {
          const d = new Date(rest);
          if (Number.isNaN(d.getTime())) {
            console.log('Bad date.');
            continue;
          }
          sys.setReminder(taskId, d);
        }
        console.log('OK');
        continue;
      }

      if (cmd === 'search') {
        const kw = parts.slice(1).join(' ');
        if (!kw) {
          console.log('Usage: search <keyword>');
          continue;
        }
        const res = sys.searchTasks(kw, new SortByDueDate());
        console.log(res.map((t) => t.getTitle()).join('\n') || '(none)');
        console.log('');
        continue;
      }

      if (cmd === 'filter' && parts[1]?.toLowerCase() === 'status') {
        const st = parseTaskStatus(parts.slice(2).join('_'));
        if (!st) {
          console.log('Usage: filter status <status>');
          continue;
        }
        for (const t of sys.listTasksByStatus(st)) console.log(fmtTask(t));
        console.log('');
        continue;
      }

      if (cmd === 'filter' && parts[1]?.toLowerCase() === 'priority') {
        const pr = parseTaskPriority(parts[2] ?? '');
        if (!pr) {
          console.log('Usage: filter priority <priority>');
          continue;
        }
        for (const t of sys.listTasksByPriority(pr)) console.log(fmtTask(t));
        console.log('');
        continue;
      }

      if (cmd === 'filter' && parts[1]?.toLowerCase() === 'assignee') {
        const uid = parts[2];
        if (!uid) {
          console.log('Usage: filter assignee <userId>');
          continue;
        }
        for (const t of sys.listTasksByUser(uid)) console.log(fmtTask(t));
        console.log('');
        continue;
      }

      if (cmd === 'tasks') {
        for (const t of sys.listAllTasks()) console.log(fmtTask(t));
        console.log('');
        continue;
      }

      if (cmd === 'show') {
        const taskId = parts[1];
        if (!taskId) {
          console.log('Usage: show <taskId>');
          continue;
        }
        try {
          const t = sys.getTaskById(taskId);
          console.log(`Title: ${t.getTitle()}`);
          console.log(`Desc: ${t.getDescription() || '(empty)'}`);
          console.log(`Status: ${t.getStatus()}  Priority: ${t.getPriority()}`);
          console.log(`Due: ${t.getDueDate().toISOString()}`);
          const r = t.getReminderAt();
          console.log(`Reminder: ${r ? r.toISOString() : '(none)'}`);
          console.log('Activity (last 8):');
          for (const log of t.getHistory().slice(-8)) {
            console.log(`  - ${log.getAction()}`);
          }
        } catch (e) {
          console.log(String(/** @type {Error} */ (e).message));
        }
        continue;
      }

      if (cmd === 'delete') {
        const taskId = parts[1];
        if (!taskId) {
          console.log('Usage: delete <taskId>');
          continue;
        }
        sys.deleteTask(taskId);
        console.log('Deleted (map only; list may still reference).');
        continue;
      }

      console.log('Unknown command. Type h for help.');
    }
  } finally {
    rl.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
