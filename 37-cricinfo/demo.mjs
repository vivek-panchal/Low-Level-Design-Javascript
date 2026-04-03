import { CricinfoSystem } from './CricinfoSystem.js';

CricinfoSystem.resetInstance();
const c = CricinfoSystem.getInstance();
const t1 = c.addTeam('India');
const t2 = c.addTeam('Australia');
const b1 = c.addPlayer(t1.id, 'Rohit', 'batsman');
const bw = c.addPlayer(t2.id, 'Starc', 'bowler');
const m = c.scheduleMatch('Ind vs Aus', 'MCG', t1.id, t2.id);
c.startMatch(m.id, t1.id, t2.id);
c.addBall(m.id, b1.id, bw.id, 4, false, 'Fine leg');
c.addBall(m.id, b1.id, bw.id, 0, true, 'Bowled');
console.log(JSON.stringify(c.getScorecard(m.id), null, 2));
