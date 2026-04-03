import readline from 'readline';
import { LRUCache, NOT_FOUND } from './LRUCache.js';

function printHelp() {
  console.log(`
Commands:
  new <n>        Create cache with capacity n (default 3)
  put <k> <v>    Put key/value (numbers)
  get <k>        Get by key (-1 if missing)
  show           Print MRU → LRU chain
  clear          Remove all entries
  h              Help
  q              Quit
`);
}

async function main() {
  let cache = new LRUCache(3);
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('LRU Cache REPL. Type h for help.\n');

  try {
    process.stdout.write('> ');
    for await (const line of rl) {
      const trimmed = line.trim();
      if (!trimmed) {
        process.stdout.write('> ');
        continue;
      }
      const p = trimmed.split(/\s+/);
      const cmd = p[0].toLowerCase();

      if (cmd === 'q' || cmd === 'quit') break;
      if (cmd === 'h' || cmd === 'help') {
        printHelp();
      } else if (cmd === 'new') {
        const n = Number.parseInt(p[1] ?? '3', 10);
        if (!Number.isFinite(n) || n < 1) {
          console.log('Capacity must be a positive integer.\n');
        } else {
          cache = new LRUCache(n);
          console.log(`Cache capacity = ${n}\n`);
        }
      } else if (cmd === 'put') {
        if (p.length < 3) {
          console.log('Usage: put <key> <value>\n');
        } else {
          const k = Number.parseInt(p[1], 10);
          const v = Number.parseInt(p[2], 10);
          cache.put(k, v);
          console.log('ok\n');
        }
      } else if (cmd === 'get') {
        if (p.length < 2) {
          console.log('Usage: get <key>\n');
        } else {
          const k = Number.parseInt(p[1], 10);
          const v = cache.get(k);
          console.log(v === NOT_FOUND ? 'NOT_FOUND (-1)\n' : `${v}\n`);
        }
      } else if (cmd === 'show' || cmd === 'display') {
        cache.display();
        console.log('');
      } else if (cmd === 'clear') {
        cache.clear();
        console.log('cleared\n');
      } else {
        console.log('Unknown command. Type h for help.\n');
      }
      process.stdout.write('> ');
    }
  } finally {
    rl.close();
  }
}

main();
