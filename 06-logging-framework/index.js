/**
 * Interactive playground for the logging framework (LLD).
 */
import readline from 'readline';
import { LogManager } from './LogManager.js';
import { LogLevel, parseLogLevel, logLevelName } from './LogLevel.js';
import { ConsoleAppender } from './ConsoleAppender.js';
import { FileAppender } from './FileAppender.js';
import { DatabaseAppender } from './DatabaseAppender.js';

function ask(rl, prompt) {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

function getLogger() {
  return LogManager.getLogger();
}

function printHelp() {
  console.log(`
Commands:
  log <LEVEL> <message>     LEVEL = debug|info|warn|error|fatal
  level <LEVEL>             Minimum level (messages below are dropped)
  add console               Append to stdout
  add file <path>           Append to file (UTF-8, dirs created)
  add db                    In-memory "database" sink
  db show [n]               Last n rows from db appender (default 10)
  db clear                  Clear db buffer
  show                      Print current min level and appender count
  reset                     New logger: console only, min DEBUG
  demo                      Run sample logs
  h                         Help
  q                         Quit
`);
}

function resetLogger() {
  LogManager.reset();
  LogManager.getLogger();
}

/** @type {DatabaseAppender | null} */
let lastDbAppender = null;

function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  LogManager.getLogger();
  console.log('Logging framework CLI. Type h for help.\n');

  const loop = async () => {
    while (true) {
      const line = (await ask(rl, '> ')).trim();
      if (!line) continue;
      const parts = line.split(/\s+/).filter(Boolean);
      const cmd = parts[0].toLowerCase();

      if (cmd === 'q' || cmd === 'quit') {
        console.log('Bye.');
        break;
      }
      if (cmd === 'h' || cmd === 'help') {
        printHelp();
        continue;
      }

      if (cmd === 'show') {
        const cfg = getLogger().getConfig();
        console.log(`minLevel: ${logLevelName(cfg.minLevel)} (${cfg.minLevel})`);
        console.log(`appenders: ${cfg.appenders.length}`);
        continue;
      }

      if (cmd === 'reset') {
        lastDbAppender = null;
        resetLogger();
        console.log('Logger reset (console appender, min DEBUG).');
        continue;
      }

      if (cmd === 'demo') {
        const log = getLogger();
        log.debug('trace detail');
        log.info('server started');
        log.warn('slow query');
        log.error('payment failed');
        log.fatal('cannot bind port');
        continue;
      }

      if (cmd === 'level') {
        const lv = parseLogLevel(parts[1] ?? '');
        if (lv == null) {
          console.log('Usage: level <debug|info|warn|error|fatal>');
          continue;
        }
        getLogger().getConfig().setMinLevel(lv);
        console.log(`minLevel set to ${logLevelName(lv)}`);
        continue;
      }

      if (cmd === 'add') {
        const kind = (parts[1] ?? '').toLowerCase();
        const cfg = getLogger().getConfig();
        if (kind === 'console') {
          cfg.addAppender(new ConsoleAppender());
          console.log('Added ConsoleAppender.');
          continue;
        }
        if (kind === 'file') {
          const p = parts.slice(2).join(' ') || 'logs/app.log';
          cfg.addAppender(new FileAppender(p));
          console.log(`Added FileAppender → ${p}`);
          continue;
        }
        if (kind === 'db' || kind === 'database') {
          const db = new DatabaseAppender();
          lastDbAppender = db;
          cfg.addAppender(db);
          console.log('Added DatabaseAppender (in-memory).');
          continue;
        }
        console.log('Usage: add console | add file <path> | add db');
        continue;
      }

      if (cmd === 'db') {
        const sub = (parts[1] ?? '').toLowerCase();
        if (sub === 'clear') {
          if (lastDbAppender) lastDbAppender.clear();
          console.log('Database buffer cleared.');
          continue;
        }
        if (sub === 'show' || sub === '') {
          const n = parseInt(parts[2] ?? '10', 10);
          if (!lastDbAppender) {
            console.log('No db appender yet. Run: add db');
            continue;
          }
          const rows = lastDbAppender.last(Number.isInteger(n) ? n : 10);
          console.log(rows.length ? JSON.stringify(rows, null, 2) : '(empty)');
          continue;
        }
        console.log('Usage: db show [n] | db clear');
        continue;
      }

      if (cmd === 'log') {
        const lv = parseLogLevel(parts[1] ?? '');
        if (lv == null) {
          console.log('Usage: log <LEVEL> <message>');
          continue;
        }
        const message = parts.slice(2).join(' ');
        if (!message) {
          console.log('Missing message.');
          continue;
        }
        getLogger().log(lv, message);
        continue;
      }

      console.log('Unknown command. Type h for help.');
    }
    rl.close();
  };

  loop().catch((e) => {
    console.error(e);
    process.exitCode = 1;
    rl.close();
  });
}

main();
