import readline from 'readline';
import { CollaborativeDocService } from './CollaborativeDocService.js';
import { OperationType } from './enums/OperationType.js';
import { PermissionRole } from './enums/PermissionRole.js';

function help() {
  console.log(`
Commands:
  create <ownerUserId> <title> [initialText]
  grant <docId> <ownerUserId> <userId> <EDITOR|VIEWER>
  revoke <docId> <ownerUserId> <userId>
  get <docId> <userId>
  insert <docId> <userId> <baseSeq> <pos> <text...>
  delete <docId> <userId> <baseSeq> <pos> <len>
  log <docId> <userId>
  presence <docId> <userId> <anchor> <head>
  peers <docId> <userId>
  snapshot <docId> <userId> [label]
  history <docId> <userId>
  restore <docId> <userId> <revisionId>
  watch <docId>   (toggle realtime events for this doc)
  h | q
`);
}

async function main() {
  const svc = CollaborativeDocService.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  let watchUnsub = null;

  console.log('Collaborative document LLD. Type h for help.\n');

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
        else if (cmd === 'create') {
          const owner = parts[1];
          const title = parts[2];
          const rest = parts.slice(3).join(' ');
          if (!owner || !title) console.log('Usage: create <ownerUserId> <title> [initialText]\n');
          else {
            const d = svc.createDocument(owner, title, rest);
            console.log(`Created ${d.id} headSeq=${d.headSeq}\n`);
          }
        } else if (cmd === 'grant') {
          const [, docId, owner, uid, role] = parts;
          if (!docId || !owner || !uid || !role) console.log('Usage: grant <docId> <ownerUserId> <userId> <EDITOR|VIEWER>\n');
          else {
            const key = role.toUpperCase();
            const r = PermissionRole[key];
            if (!r) throw new Error(`Unknown role ${role}`);
            svc.grantAccess(docId, owner, uid, r);
            console.log('Granted.\n');
          }
        } else if (cmd === 'revoke') {
          const [, docId, owner, uid] = parts;
          if (!docId || !owner || !uid) console.log('Usage: revoke <docId> <ownerUserId> <userId>\n');
          else {
            svc.revokeAccess(docId, owner, uid);
            console.log('Revoked.\n');
          }
        } else if (cmd === 'get') {
          const [, docId, uid] = parts;
          if (!docId || !uid) console.log('Usage: get <docId> <userId>\n');
          else console.log(JSON.stringify(svc.getDocument(docId, uid), null, 2), '\n');
        } else if (cmd === 'insert') {
          const [, docId, uid, baseS, posS, ...textParts] = parts;
          const text = textParts.join(' ');
          const baseSeq = Number(baseS);
          const pos = Number(posS);
          if (!docId || !uid || Number.isNaN(baseSeq) || Number.isNaN(pos) || !text)
            console.log('Usage: insert <docId> <userId> <baseSeq> <pos> <text...>\n');
          else {
            const out = svc.submitOperation(docId, uid, baseSeq, {
              type: OperationType.INSERT,
              pos,
              text
            });
            console.log(JSON.stringify(out), '\n');
          }
        } else if (cmd === 'delete') {
          const [, docId, uid, baseS, posS, lenS] = parts;
          const baseSeq = Number(baseS);
          const pos = Number(posS);
          const len = Number(lenS);
          if (!docId || !uid || Number.isNaN(baseSeq) || Number.isNaN(pos) || Number.isNaN(len))
            console.log('Usage: delete <docId> <userId> <baseSeq> <pos> <len>\n');
          else {
            const out = svc.submitOperation(docId, uid, baseSeq, {
              type: OperationType.DELETE,
              pos,
              len
            });
            console.log(JSON.stringify(out), '\n');
          }
        } else if (cmd === 'log') {
          const [, docId, uid] = parts;
          if (!docId || !uid) console.log('Usage: log <docId> <userId>\n');
          else console.log(JSON.stringify(svc.getOperationLog(docId, uid), null, 2), '\n');
        } else if (cmd === 'presence') {
          const [, docId, uid, a, h] = parts;
          const anchor = Number(a);
          const head = Number(h);
          if (!docId || !uid || Number.isNaN(anchor) || Number.isNaN(head))
            console.log('Usage: presence <docId> <userId> <anchor> <head>\n');
          else {
            const peers = svc.updatePresence(docId, uid, anchor, head);
            console.log(JSON.stringify(peers), '\n');
          }
        } else if (cmd === 'peers') {
          const [, docId, uid] = parts;
          if (!docId || !uid) console.log('Usage: peers <docId> <userId>\n');
          else console.log(JSON.stringify(svc.getPresence(docId, uid), null, 2), '\n');
        } else if (cmd === 'snapshot') {
          const [, docId, uid, ...labelParts] = parts;
          const label = labelParts.join(' ') || undefined;
          if (!docId || !uid) console.log('Usage: snapshot <docId> <userId> [label]\n');
          else {
            const rev = svc.recordRevision(docId, uid, label);
            console.log(JSON.stringify(rev, null, 2), '\n');
          }
        } else if (cmd === 'history') {
          const [, docId, uid] = parts;
          if (!docId || !uid) console.log('Usage: history <docId> <userId>\n');
          else console.log(JSON.stringify(svc.listRevisions(docId, uid), null, 2), '\n');
        } else if (cmd === 'restore') {
          const [, docId, uid, revId] = parts;
          if (!docId || !uid || !revId) console.log('Usage: restore <docId> <userId> <revisionId>\n');
          else {
            svc.restoreRevision(docId, uid, revId);
            console.log('Restored.\n');
          }
        } else if (cmd === 'watch') {
          const docId = parts[1];
          if (!docId) console.log('Usage: watch <docId>\n');
          else if (watchUnsub) {
            watchUnsub();
            watchUnsub = null;
            console.log('Watch off.\n');
          } else {
            watchUnsub = svc.subscribe(docId, (e) => console.log('[event]', JSON.stringify(e)));
            console.log('Watch on.\n');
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
    if (watchUnsub) watchUnsub();
    rl.close();
  }
}

main();
