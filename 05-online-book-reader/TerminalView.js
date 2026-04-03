import { PageLayout } from './PageLayout.js';

const S = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  bold: '\x1b[1m',
  clearScreen: '\x1b[2J',
  cursorHome: '\x1b[H',
  header: '\x1b[36m',
  accent: '\x1b[33m',
};

export function clearAndHeader(title) {
  process.stdout.write(S.cursorHome + S.clearScreen);
  console.log(S.header + S.bold + title + S.reset + '\n');
}

/**
 * @param {import('./OnlineReaderSystem.js').OnlineReaderSystem} system
 */
export function formatReaderScreen(system) {
  const u = system.currentUser;
  const lines = [];
  lines.push(
    `${S.dim}Signed in as:${S.reset} ${u ? S.bold + u.name + S.reset : '(none)'}`
  );
  if (!u || u.getActiveBookId() == null) {
    lines.push(`${S.dim}No book open. Use:${S.reset} ${S.accent}books${S.reset} then ${S.accent}open <id>${S.reset}`);
    return lines.join('\n');
  }
  const book = u.getActiveBook();
  if (!book) {
    lines.push(`${S.dim}No book open.${S.reset}`);
    return lines.join('\n');
  }
  const pageIndex = book.currentPageIndex;
  const humanPage = pageIndex + 1;
  lines.push('');
  lines.push(`${S.bold}${book.title}${S.reset} ${S.dim}— ${book.author}${S.reset}`);
  if (book.details) lines.push(`${S.dim}${book.details}${S.reset}`);
  lines.push(`${S.dim}Page ${humanPage} / ${book.pageCount}${S.reset}`);
  lines.push(S.dim + '—'.repeat(56) + S.reset);
  const body = PageLayout.formatPageLines(book, pageIndex);
  for (const row of body) lines.push(row);
  lines.push(S.dim + '—'.repeat(56) + S.reset);
  const bm = u.getBookmarks(book.id);
  if (bm.length) {
    const shown = bm.map((p) => p + 1).join(', ');
    lines.push(`${S.dim}Bookmarks (pages):${S.reset} ${shown}`);
  }
  return lines.join('\n');
}

export function printHelp() {
  console.log(`
${S.bold}Commands${S.reset}
  ${S.accent}register <name>${S.reset}   Create account and sign in
  ${S.accent}login <name>${S.reset}      Sign in
  ${S.accent}whoami${S.reset}            Current user
  ${S.accent}books${S.reset}             List catalog
  ${S.accent}open <id>${S.reset}        Open book (optional: ${S.accent}open <id> <page>${S.reset}, 1-based)
  ${S.accent}close${S.reset}            Close book
  ${S.accent}n${S.reset} / ${S.accent}next${S.reset}       Next page (Display.turnPageForward)
  ${S.accent}p${S.reset} / ${S.accent}prev${S.reset}       Previous page (Display.turnPageBackward)
  ${S.accent}g <page>${S.reset}         Go to page (1-based)
  ${S.accent}mark${S.reset}            Toggle bookmark on current page
  ${S.accent}marks${S.reset}            List bookmarks for open book
  ${S.accent}h${S.reset}               Help
  ${S.accent}q${S.reset}               Quit
`);
}
