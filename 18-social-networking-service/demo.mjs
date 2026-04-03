import { SocialMediaService } from './SocialMediaService.js';
import { Privacy } from './enums/Privacy.js';

function printFeed(title, feed) {
  console.log(`\n${title}`);
  if (!feed.length) {
    console.log('(empty)');
    return;
  }
  for (const post of feed) {
    console.log(`- ${post.id} by ${post.userId} [${post.privacy}] :: ${post.content}`);
  }
}

function printNotifications(title, notifications) {
  console.log(`\n${title}`);
  if (!notifications.length) {
    console.log('(none)');
    return;
  }
  for (const n of notifications) {
    console.log(`- ${n.type}: ${n.content}`);
  }
}

SocialMediaService.resetInstance();
const sm = SocialMediaService.getInstance();

const alice = sm.registerUser('Alice', 'alice@mail.com', '123');
const bob = sm.registerUser('Bob', 'bob@mail.com', '123');
const carol = sm.registerUser('Carol', 'carol@mail.com', '123');

sm.updateProfile(alice.id, { bio: 'Street photographer' });
sm.updateProfile(bob.id, { bio: 'Food blogger' });

const fr = sm.sendFriendRequest(alice.id, bob.id);
sm.respondFriendRequest(fr.id, true);

const p1 = sm.createPost(alice.id, {
  content: 'Sunset over the city skyline',
  imageUrls: ['https://img.example/sunset.jpg'],
  privacy: Privacy.PUBLIC
});
const p2 = sm.createPost(bob.id, {
  content: 'Secret friends-only cafe recommendation',
  privacy: Privacy.FRIENDS
});
sm.createPost(carol.id, {
  content: 'Private notes',
  privacy: Privacy.PRIVATE
});

sm.likePost(bob.id, p1.id);
sm.commentOnPost(bob.id, p1.id, 'Great shot!');
sm.commentOnPost(alice.id, p2.id, 'I am in. Share location?');

printFeed('Feed for Alice', sm.getNewsFeed(alice.id));
printFeed('Feed for Bob', sm.getNewsFeed(bob.id));
printFeed('Feed for Carol', sm.getNewsFeed(carol.id));

printNotifications('Notifications for Alice', sm.getNotifications(alice.id));
printNotifications('Notifications for Bob', sm.getNotifications(bob.id));
printNotifications('Notifications for Carol', sm.getNotifications(carol.id));

