import readline from 'readline';
import { SocialMediaService } from './SocialMediaService.js';
import { Privacy } from './enums/Privacy.js';

function help() {
  console.log(`
Commands:
  seed
  users
  register <name> <email> <password>
  login <email> <password>
  profile <viewerId> <targetId>
  update <userId> <bio text>
  request <fromUserId> <toUserId>
  respond <requestId> <accept|reject>
  post <userId> <PUBLIC|FRIENDS|PRIVATE> <content text>
  like <userId> <postId>
  comment <userId> <postId> <content text>
  feed <userId> [limit]
  notif <userId>
  reset
  h
  q
`);
}

function seed(service) {
  const alice = service.registerUser('Alice', 'alice@mail.com', '123');
  const bob = service.registerUser('Bob', 'bob@mail.com', '123');
  const carol = service.registerUser('Carol', 'carol@mail.com', '123');
  service.updateProfile(alice.id, { bio: 'Traveler and photographer' });
  service.updateProfile(bob.id, { bio: 'Coffee lover' });

  const req = service.sendFriendRequest(alice.id, bob.id);
  service.respondFriendRequest(req.id, true);

  service.createPost(alice.id, { content: 'Hello network!', privacy: Privacy.PUBLIC });
  service.createPost(bob.id, { content: 'Friends-only coffee meetup', privacy: Privacy.FRIENDS });
  service.createPost(carol.id, { content: 'Private diary', privacy: Privacy.PRIVATE });
  console.log('Seed complete.\n');
}

function printFeed(service, userId, limit) {
  const posts = service.getNewsFeed(userId, limit);
  if (!posts.length) {
    console.log('(empty feed)\n');
    return;
  }
  for (const p of posts) {
    console.log(
      `${p.id} | by=${p.userId} | ${p.privacy} | likes=${p.likes.size} | comments=${p.comments.size} | ${p.content}`
    );
  }
  console.log();
}

async function main() {
  let sm = SocialMediaService.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Social media service (LLD). Type h for help.\n');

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
        if (cmd === 'h' || cmd === 'help') {
          help();
        } else if (cmd === 'reset') {
          SocialMediaService.resetInstance();
          sm = SocialMediaService.getInstance();
          console.log('Reset complete.\n');
        } else if (cmd === 'seed') {
          seed(sm);
        } else if (cmd === 'users') {
          for (const u of sm.listUsers()) {
            console.log(`${u.id} | ${u.name} | ${u.email} | friends=${u.friendIds.size}`);
          }
          console.log();
        } else if (cmd === 'register') {
          const [name, email, password] = parts.slice(1);
          const u = sm.registerUser(name, email, password);
          console.log(`Registered: ${u.id}\n`);
        } else if (cmd === 'login') {
          const [email, password] = parts.slice(1);
          const out = sm.login(email, password);
          console.log(`${JSON.stringify(out)}\n`);
        } else if (cmd === 'profile') {
          const [viewerId, targetId] = parts.slice(1);
          console.log(JSON.stringify(sm.getUserProfile(viewerId, targetId), null, 2), '\n');
        } else if (cmd === 'update') {
          const userId = parts[1];
          const bio = parts.slice(2).join(' ');
          sm.updateProfile(userId, { bio });
          console.log('Profile updated.\n');
        } else if (cmd === 'request') {
          const [fromId, toId] = parts.slice(1);
          const req = sm.sendFriendRequest(fromId, toId);
          console.log(`Request id: ${req.id} status=${req.status}\n`);
        } else if (cmd === 'respond') {
          const requestId = parts[1];
          const decision = (parts[2] || '').toLowerCase();
          const req = sm.respondFriendRequest(requestId, decision === 'accept');
          console.log(`Request ${req.id} -> ${req.status}\n`);
        } else if (cmd === 'post') {
          const userId = parts[1];
          const privacy = (parts[2] || 'PUBLIC').toUpperCase();
          const content = parts.slice(3).join(' ');
          const p = sm.createPost(userId, { content, privacy });
          console.log(`Post created: ${p.id}\n`);
        } else if (cmd === 'like') {
          const [userId, postId] = parts.slice(1);
          const likes = sm.likePost(userId, postId);
          console.log(`Likes: ${likes}\n`);
        } else if (cmd === 'comment') {
          const userId = parts[1];
          const postId = parts[2];
          const content = parts.slice(3).join(' ');
          const c = sm.commentOnPost(userId, postId, content);
          console.log(`Comment created: ${c.id}\n`);
        } else if (cmd === 'feed') {
          const userId = parts[1];
          const limit = Number(parts[2] || 20);
          printFeed(sm, userId, limit);
        } else if (cmd === 'notif') {
          const userId = parts[1];
          const notifications = sm.getNotifications(userId);
          if (!notifications.length) {
            console.log('(no notifications)\n');
          } else {
            for (const n of notifications) {
              console.log(`${n.id} | ${n.type} | ${n.content}`);
            }
            console.log();
          }
        } else {
          console.log('Unknown command. Type h for help.\n');
        }
      } catch (e) {
        console.log(`${e.message}\n`);
      }

      process.stdout.write('> ');
    }
  } finally {
    rl.close();
  }
}

main();

