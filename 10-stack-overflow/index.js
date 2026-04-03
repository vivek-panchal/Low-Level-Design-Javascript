/**
 * Terminal shell for StackOverflow LLD.
 */
import readline from 'readline';
import { StackOverflow } from './StackOverflow.js';
import { parseVoteType } from './VoteType.js';

function ask(rl, prompt) {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

function so() {
  return StackOverflow.getInstance();
}

function printHelp() {
  console.log(`
Commands:
  user <name> <email>              Create user
  users                            List users
  ask <userId> <title> | <content> | <tag1,tag2,...>
  answer <userId> <questionId> <content...>
  comment-q <userId> <questionId> <text...>
  comment-a <userId> <answerId> <text...>
  vote-q <userId> <questionId> <up|down>
  vote-a <userId> <answerId> <up|down>
  accept <answerId>                Mark answer accepted (question author flow)
  search <keyword>
  myqs <userId>                    Questions by author
  show-q <questionId>
  show-a <answerId>
  questions                        List question ids + titles
  reset                            New singleton
  h / q
`);
}

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Stack Overflow (LLD). Type h for help.\n');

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
        StackOverflow.resetInstance();
        console.log('Reset.');
        continue;
      }

      const s = so();

      if (cmd === 'user') {
        const email = parts.slice(2).join(' ');
        const name = parts[1];
        if (!name || !email) {
          console.log('Usage: user <name> <email>');
          continue;
        }
        const u = s.createUser(name, email);
        console.log(`id: ${u.getUserId()}`);
        continue;
      }

      if (cmd === 'users') {
        for (const u of s.listUsers()) {
          console.log(`${u.getUserId().slice(0, 8)}…  ${u.getName()}  rep=${u.getReputation()}`);
        }
        console.log('');
        continue;
      }

      if (cmd === 'ask') {
        const userId = parts[1];
        const rest = parts.slice(2).join(' ');
        const segs = rest.split('|').map((x) => x.trim());
        if (!userId || segs.length < 3) {
          console.log('Usage: ask <userId> <title> | <content> | <tag1,tag2,...>');
          continue;
        }
        const [title, content, tagsRaw] = segs;
        const tags = tagsRaw.split(',').map((t) => t.trim()).filter(Boolean);
        const q = s.postQuestion(userId, title, content, tags);
        console.log(`question id: ${q.getId()}`);
        continue;
      }

      if (cmd === 'answer') {
        const userId = parts[1];
        const qid = parts[2];
        const content = parts.slice(3).join(' ');
        if (!userId || !qid || !content) {
          console.log('Usage: answer <userId> <questionId> <content...>');
          continue;
        }
        const a = s.postAnswer(userId, qid, content);
        console.log(`answer id: ${a.getId()}`);
        continue;
      }

      if (cmd === 'comment-q') {
        const userId = parts[1];
        const qid = parts[2];
        const text = parts.slice(3).join(' ');
        if (!userId || !qid || !text) {
          console.log('Usage: comment-q <userId> <questionId> <text...>');
          continue;
        }
        s.addComment(userId, s.getQuestion(qid), text);
        console.log('OK');
        continue;
      }

      if (cmd === 'comment-a') {
        const userId = parts[1];
        const aid = parts[2];
        const text = parts.slice(3).join(' ');
        if (!userId || !aid || !text) {
          console.log('Usage: comment-a <userId> <answerId> <text...>');
          continue;
        }
        s.addComment(userId, s.getAnswer(aid), text);
        console.log('OK');
        continue;
      }

      if (cmd === 'vote-q') {
        const userId = parts[1];
        const qid = parts[2];
        const vt = parseVoteType(parts[3] ?? '');
        if (!userId || !qid || vt == null) {
          console.log('Usage: vote-q <userId> <questionId> <up|down>');
          continue;
        }
        s.vote(userId, s.getQuestion(qid), vt);
        console.log('OK');
        continue;
      }

      if (cmd === 'vote-a') {
        const userId = parts[1];
        const aid = parts[2];
        const vt = parseVoteType(parts[3] ?? '');
        if (!userId || !aid || vt == null) {
          console.log('Usage: vote-a <userId> <answerId> <up|down>');
          continue;
        }
        s.vote(userId, s.getAnswer(aid), vt);
        console.log('OK');
        continue;
      }

      if (cmd === 'accept') {
        const aid = parts[1];
        if (!aid) {
          console.log('Usage: accept <answerId>');
          continue;
        }
        s.acceptAnswer(aid);
        console.log('OK');
        continue;
      }

      if (cmd === 'search') {
        const kw = parts.slice(1).join(' ');
        if (!kw) {
          console.log('Usage: search <keyword>');
          continue;
        }
        for (const q of s.searchQuestions(kw)) {
          console.log(q.getTitle());
        }
        console.log('');
        continue;
      }

      if (cmd === 'myqs') {
        const uid = parts[1];
        if (!uid) {
          console.log('Usage: myqs <userId>');
          continue;
        }
        for (const q of s.getQuestionsByUser(uid)) {
          console.log(q.getTitle());
        }
        console.log('');
        continue;
      }

      if (cmd === 'show-q') {
        const qid = parts[1];
        if (!qid) {
          console.log('Usage: show-q <questionId>');
          continue;
        }
        const q = s.getQuestion(qid);
        console.log(`Title: ${q.getTitle()}`);
        console.log(q.getContent());
        console.log(`Votes: ${q.getVoteCount()}  Answers: ${q.getAnswers().length}`);
        continue;
      }

      if (cmd === 'show-a') {
        const aid = parts[1];
        if (!aid) {
          console.log('Usage: show-a <answerId>');
          continue;
        }
        const a = s.getAnswer(aid);
        console.log(a.getContent());
        console.log(`Votes: ${a.getVoteCount()}  Accepted: ${a.getIsAccepted()}`);
        continue;
      }

      if (cmd === 'questions') {
        for (const q of s.listQuestions()) {
          console.log(`${q.getId().slice(0, 8)}…  ${q.getTitle()}`);
        }
        console.log('');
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
