import { LinkedInService } from './LinkedInService.js';

LinkedInService.resetInstance();
const li = LinkedInService.getInstance();

const alice = li.registerUser('Alice', 'alice@work.com', 'pw');
const bob = li.registerUser('Bob', 'bob@work.com', 'pw');
li.updateProfile(alice.id, { headline: 'Staff Engineer', summary: 'Backend and distributed systems' });
li.addSkill(alice.id, 'JavaScript');
li.addExperience(alice.id, { title: 'Engineer', company: 'Acme', startYear: 2020, endYear: 2024, description: 'APIs' });

li.updateProfile(bob.id, { headline: 'Product Manager' });
li.addSkill(bob.id, 'Strategy');

const cr = li.sendConnectionRequest(alice.id, bob.id);
li.respondToConnectionRequest(bob.id, cr.id, true);

li.sendMessage(alice.id, bob.id, 'Great to connect!');
const job = li.postJob(bob.id, {
  title: 'Senior PM',
  description: 'Own roadmap for growth',
  requirements: '5+ yrs PM',
  location: 'Remote'
});

console.log('Search users "engineer":', li.searchUsers(bob.id, 'engineer'));
console.log('Search jobs "PM":', li.searchJobs('PM'));
li.applyToJob(alice.id, job.id);
console.log('Alice notifications:', li.getNotifications(alice.id).slice(0, 3));
console.log('Bob inbox:', li.getInbox(bob.id));
