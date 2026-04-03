import readline from 'readline';
import { RateLimiterService, Algorithm } from './RateLimiterService.js';

function help() {
  console.log(`
Commands:
  register <userId> <fixed|sliding|token-bucket|leaky-bucket> <maxRequests> <windowSeconds>
  allow <userId>
  unregister <userId>
  algorithms   (print enum)
  h | q
`);
}

async function main() {
  const svc = new RateLimiterService();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Rate limiter LLD. Type h for help.\n');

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
        else if (cmd === 'algorithms') {
          console.log(Object.values(Algorithm).join(', '), '\n');
        } else if (cmd === 'register') {
          const [, userId, alg, maxS, winS] = parts;
          const max = Number(maxS);
          const win = Number(winS);
          if (!userId || !alg || Number.isNaN(max) || Number.isNaN(win)) {
            console.log('Usage: register <userId> <algorithm> <maxRequests> <windowSeconds>\n');
          } else {
            svc.registerUser(userId, alg, max, win);
            console.log(`Registered ${userId} with ${alg}.\n`);
          }
        } else if (cmd === 'allow') {
          const userId = parts[1];
          if (!userId) {
            console.log('Usage: allow <userId>\n');
          } else {
            const ok = svc.allowRequest(userId);
            console.log(ok ? 'ALLOW\n' : 'DENY\n');
          }
        } else if (cmd === 'unregister') {
          const userId = parts[1];
          if (!userId) console.log('Usage: unregister <userId>\n');
          else {
            svc.unregister(userId);
            console.log('Unregistered.\n');
          }
        } else {
          console.log('Unknown command. Type h.\n');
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
