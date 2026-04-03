import { CollaborativeDocService } from './CollaborativeDocService.js';
import { OperationType } from './enums/OperationType.js';
import { PermissionRole } from './enums/PermissionRole.js';

CollaborativeDocService.resetInstance();
const svc = CollaborativeDocService.getInstance();

const alice = 'user_alice';
const bob = 'user_bob';

const doc = svc.createDocument(alice, 'Quarterly Plan', '');
svc.grantAccess(doc.id, alice, bob, PermissionRole.EDITOR);

console.log('--- Real-time fan-out (in-process broadcaster) ---');
const unsub = svc.subscribe(doc.id, (e) => {
  if (e.type === 'operation') {
    console.log(`[WS] seq=${e.seq} user=${e.userId} op=${JSON.stringify(e.op)}`);
    console.log(`[WS] content: "${e.content}"`);
  }
});

let head = svc.getDocument(doc.id, alice).headSeq;
let r = svc.submitOperation(doc.id, alice, head, {
  type: OperationType.INSERT,
  pos: 0,
  text: 'Hello'
});
console.log('\nAlice inserts "Hello":', r);

// Bob's client was stale at baseSeq 0; server transforms insert-at-0 against Alice's op
r = svc.submitOperation(doc.id, bob, 0, {
  type: OperationType.INSERT,
  pos: 0,
  text: 'Hi '
});
console.log('Bob inserts "Hi " at 0 with stale baseSeq 0:', r);

head = svc.getDocument(doc.id, alice).headSeq;
r = svc.submitOperation(doc.id, alice, head, {
  type: OperationType.INSERT,
  pos: r.content.length,
  text: '!'
});
console.log('Alice appends "!":', r);

console.log('\n--- Presence (ephemeral) ---');
svc.updatePresence(doc.id, alice, 0, 2);
svc.updatePresence(doc.id, bob, 4, 6);
console.log('Presence:', svc.getPresence(doc.id, alice));

console.log('\n--- Revision + restore ---');
const rev = svc.recordRevision(doc.id, alice, 'Before restore demo');
console.log('Snapshot:', rev.id, 'seq=', rev.seq, 'label=', rev.label);
svc.submitOperation(doc.id, bob, svc.getDocument(doc.id, bob).headSeq, {
  type: OperationType.INSERT,
  pos: 0,
  text: 'X'
});
console.log('After extra edit:', svc.getDocument(doc.id, alice).content);
svc.restoreRevision(doc.id, alice, rev.id);
console.log('After restore:', svc.getDocument(doc.id, alice).content);
console.log('Op log length:', svc.getOperationLog(doc.id, alice).length);

unsub();
