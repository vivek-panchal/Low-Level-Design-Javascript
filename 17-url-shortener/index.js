import readline from 'readline';
import { UrlShortenerService } from './UrlShortenerService.js';

function printHelp() {
  console.log(`
Commands:
  shorten <url>     Create short URL (http/https)
  expand <short>    Resolve to long URL (full tiny URL or bare code)
  reset             New service instance (clears maps)
  h                 Help
  q                 Quit
`);
}

async function main() {
  let tiny = UrlShortenerService.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('URL shortener (LLD). Type h for help.\n');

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
      } else if (cmd === 'reset') {
        UrlShortenerService.resetInstance();
        tiny = UrlShortenerService.getInstance();
        console.log('Reset.\n');
      } else if (cmd === 'shorten') {
        const url = p.slice(1).join(' ');
        if (!url) {
          console.log('Usage: shorten <url>\n');
        } else {
          try {
            console.log(tiny.shorten(url), '\n');
          } catch (e) {
            console.log(e.message, '\n');
          }
        }
      } else if (cmd === 'expand') {
        const arg = p.slice(1).join(' ');
        if (!arg) {
          console.log('Usage: expand <short url or code>\n');
        } else {
          const out = tiny.expand(arg);
          console.log(out ?? '(not found or expired)\n');
        }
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
