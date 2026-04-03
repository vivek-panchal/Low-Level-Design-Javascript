import { NotificationType } from '../enums/NotificationType.js';

export class FriendPostNotificationObserver {
  constructor({ userRepository, notificationService }) {
    this.userRepository = userRepository;
    this.notificationService = notificationService;
  }

  update(eventName, payload) {
    if (eventName !== 'POST_CREATED') return;
    const { author, post } = payload;
    for (const friendId of author.friendIds) {
      this.notificationService.send(
        friendId,
        NotificationType.POST,
        `${author.name} created a new post`,
        { postId: post.id, authorId: author.id }
      );
    }
  }
}

