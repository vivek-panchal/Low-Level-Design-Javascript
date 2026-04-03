import readline from 'readline';
import { LinkedInService } from './LinkedInService.js';

function help() {
  console.log(`
Commands:
  seed
  users
  register <name> <email> <password>
  login <email> <password>
  profile <viewerId> <targetId>
  headline <userId> <text...>
  skill <userId> <skillName>
  exp <userId> <title> | <company> | <startY> | <endY>
  request <fromId> <toId>
  respond <userId> <requestId> <accept|decline>
  connections <userId>
  msg <fromId> <toId> <text...>
  inbox <userId>
  job <employerId> <title> | <description> | <location>
  jobs [query]
  apply <userId> <jobId>
  search <viewerId> <query>
  notif <userId>
  reset
  h | q
`);
}

function seed(li) {
  const a = li.registerUser('Alice', 'alice@work.com', 'pw');
  const b = li.registerUser('Bob', 'bob@work.com', 'pw');
  li.updateProfile(a.id, { headline: 'Engineer' });
  li.addSkill(a.id, 'Node');
  const r = li.sendConnectionRequest(a.id, b.id);
  li.respondToConnectionRequest(b.id, r.id, true);
  li.postJob(b.id, { title: 'DevRel', description: 'Talk and code', requirements: 'Public speaking', location: 'SF' });
  console.log('Seed ok.\n');
}

async function main() {
  let li = LinkedInService.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('LinkedIn-style LLD. Type h for help.\n');

  try {
    process.stdout.write('> ');
    for await (const line of rl) {
      const trimmed = line.trim();
      if (!trimmed) {
        process.stdout.write('> ');
        continue;
      }
      const parts = trimmed.split(/\s+/);
      const cmd = parts[0].toLowerCase();
      try {
        if (cmd === 'q' || cmd === 'quit') break;
        if (cmd === 'h' || cmd === 'help') help();
        else if (cmd === 'reset') {
          LinkedInService.resetInstance();
          li = LinkedInService.getInstance();
          console.log('Reset.\n');
        } else if (cmd === 'seed') seed(li);
        else if (cmd === 'users') {
          console.log(li.listUsers(), '\n');
        } else if (cmd === 'register') {
          const [name, email, pw] = [parts[1], parts[2], parts[3]];
          const u = li.registerUser(name, email, pw);
          console.log(u.id, '\n');
        } else if (cmd === 'login') {
          console.log(li.login(parts[1], parts[2]), '\n');
        } else if (cmd === 'profile') {
          console.log(JSON.stringify(li.getUserProfile(parts[1], parts[2]), null, 2), '\n');
        } else if (cmd === 'headline') {
          const uid = parts[1];
          const text = parts.slice(2).join(' ');
          li.updateProfile(uid, { headline: text });
          console.log('ok\n');
        } else if (cmd === 'skill') {
          li.addSkill(parts[1], parts.slice(2).join(' '));
          console.log('ok\n');
        } else if (cmd === 'exp') {
          const rest = parts.slice(2).join(' ');
          const [title, company, sy, ey] = rest.split('|').map((s) => s.trim());
          li.addExperience(parts[1], {
            title,
            company,
            startYear: Number(sy),
            endYear: Number(ey)
          });
          console.log('ok\n');
        } else if (cmd === 'request') {
          console.log(li.sendConnectionRequest(parts[1], parts[2]), '\n');
        } else if (cmd === 'respond') {
          const acc = parts[3]?.toLowerCase() === 'accept';
          console.log(li.respondToConnectionRequest(parts[1], parts[2], acc), '\n');
        } else if (cmd === 'connections') {
          console.log(li.listConnections(parts[1]), '\n');
        } else if (cmd === 'msg') {
          const from = parts[1];
          const to = parts[2];
          const text = parts.slice(3).join(' ');
          console.log(li.sendMessage(from, to, text), '\n');
        } else if (cmd === 'inbox') {
          console.log(li.getInbox(parts[1]), '\n');
        } else if (cmd === 'job') {
          const emp = parts[1];
          const rest = parts.slice(2).join(' ');
          const [title, desc, loc] = rest.split('|').map((s) => s.trim());
          console.log(li.postJob(emp, { title, description: desc, location: loc }), '\n');
        } else if (cmd === 'jobs') {
          const q = parts.slice(1).join(' ') || '';
          console.log(li.searchJobs(q), '\n');
        } else if (cmd === 'apply') {
          console.log(li.applyToJob(parts[1], parts[2]), '\n');
        } else if (cmd === 'search') {
          console.log(li.searchUsers(parts[1], parts.slice(2).join(' ')), '\n');
        } else if (cmd === 'notif') {
          console.log(li.getNotifications(parts[1]), '\n');
        } else {
          console.log('Unknown. h for help.\n');
        }
      } catch (e) {
        console.log(e.message, '\n');
      }
      process.stdout.write('> ');
    }
  } finally {
    rl.close();
  }
}

main();
