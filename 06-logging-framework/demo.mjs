/**
 * Non-interactive demo: levels, filtering, multiple appenders.
 */
import { LogManager } from './LogManager.js';
import { LoggerConfig } from './LoggerConfig.js';
import { LogLevel } from './LogLevel.js';
import { Logger } from './Logger.js';
import { ConsoleAppender } from './ConsoleAppender.js';
import { DatabaseAppender } from './DatabaseAppender.js';

LogManager.reset();

const db = new DatabaseAppender();
const cfg = new LoggerConfig();
cfg.minLevel = LogLevel.INFO;
cfg.addAppender(new ConsoleAppender());
cfg.addAppender(db);

const logger = new Logger();
logger.setConfig(cfg);

console.log('--- minLevel INFO: DEBUG should not appear ---\n');
logger.debug('hidden');
logger.info('visible info');
logger.warn('visible warn');

console.log('\n--- raise minLevel to ERROR ---\n');
cfg.setMinLevel(LogLevel.ERROR);
logger.info('still hidden');
logger.error('visible error');

console.log('\n--- DB sink last 5 rows ---\n');
console.log(JSON.stringify(db.last(5), null, 2));

console.log('\nDone. Run `node index.js` for interactive mode.\n');
