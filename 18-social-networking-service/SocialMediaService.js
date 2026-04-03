import { User } from './entities/User.js';
import { Post } from './entities/Post.js';
import { Comment } from './entities/Comment.js';
import { FriendRequest } from './entities/FriendRequest.js';
import { Privacy } from './enums/Privacy.js';
import { FriendRequestStatus } from './enums/FriendRequestStatus.js';
import { NotificationType } from './enums/NotificationType.js';
import { UserRepository } from './repository/UserRepository.js';
import { PostRepository } from './repository/PostRepository.js';
import { FriendRequestRepository } from './repository/FriendRequestRepository.js';
import { NotificationRepository } from './repository/NotificationRepository.js';
import { NotificationService } from './NotificationService.js';
import { ChronologicalNewsFeedStrategy } from './strategy/ChronologicalNewsFeedStrategy.js';
import { PostSubject } from './observer/PostSubject.js';
import { FriendPostNotificationObserver } from './observer/FriendPostNotificationObserver.js';

export class SocialMediaService {
  static #instance;

  static getInstance() {
    if (!SocialMediaService.#instance) {
      SocialMediaService.#instance = new SocialMediaService();
    }
    return SocialMediaService.#instance;
  }

  static resetInstance() {
    SocialMediaService.#instance = undefined;
    UserRepository.resetInstance();
    PostRepository.resetInstance();
    FriendRequestRepository.resetInstance();
    NotificationRepository.resetInstance();
  }

  constructor() {
    this.userRepo = UserRepository.getInstance();
    this.postRepo = PostRepository.getInstance();
    this.friendRequestRepo = FriendRequestRepository.getInstance();

    this.sequence = 1;
    this.idGenerator = (prefix) => `${prefix}_${this.sequence++}`;
    this.notificationService = new NotificationService({ idGenerator: this.idGenerator });

    this.feedStrategy = new ChronologicalNewsFeedStrategy();
    this.postSubject = new PostSubject();
    this.postSubject.register(
      new FriendPostNotificationObserver({
        userRepository: this.userRepo,
        notificationService: this.notificationService
      })
    );
  }

  registerUser(name, email, password) {
    if (!name || !email || !password) throw new Error('name, email, password are required');
    if (this.userRepo.getByEmail(email)) throw new Error('Email already registered');
    const user = new User(this.idGenerator('u'), name, email, password);
    this.userRepo.save(user);
    return user;
  }

  login(email, password) {
    const user = this.userRepo.getByEmail(email);
    if (!user || user.password !== password) throw new Error('Invalid credentials');
    return { userId: user.id, token: `token_${user.id}` };
  }

  updateProfile(userId, profilePatch) {
    const user = this.#mustUser(userId);
    user.updateProfile(profilePatch || {});
    return user;
  }

  sendFriendRequest(fromUserId, toUserId) {
    const from = this.#mustUser(fromUserId);
    const to = this.#mustUser(toUserId);
    if (from.id === to.id) throw new Error('Cannot send request to self');
    if (from.friendIds.has(to.id)) throw new Error('Already friends');

    const pending = this.friendRequestRepo.findPendingBetween(from.id, to.id);
    if (pending) return pending;

    const req = new FriendRequest(this.idGenerator('fr'), from.id, to.id);
    this.friendRequestRepo.save(req);

    this.notificationService.send(
      to.id,
      NotificationType.FRIEND_REQUEST,
      `${from.name} sent you a friend request`,
      { requestId: req.id, fromUserId: from.id }
    );
    return req;
  }

  respondFriendRequest(requestId, accept) {
    const req = this.friendRequestRepo.getById(requestId);
    if (!req) throw new Error('Friend request not found');
    if (req.status !== FriendRequestStatus.PENDING) throw new Error('Request already handled');

    const from = this.#mustUser(req.fromUserId);
    const to = this.#mustUser(req.toUserId);

    if (accept) {
      req.updateStatus(FriendRequestStatus.ACCEPTED);
      from.friendIds.add(to.id);
      to.friendIds.add(from.id);
      this.notificationService.send(
        from.id,
        NotificationType.FRIEND_REQUEST_ACCEPTED,
        `${to.name} accepted your friend request`,
        { requestId: req.id, toUserId: to.id }
      );
    } else {
      req.updateStatus(FriendRequestStatus.REJECTED);
    }
    return req;
  }

  createPost(userId, { content, imageUrls = [], videoUrls = [], privacy = Privacy.PUBLIC }) {
    const author = this.#mustUser(userId);
    if (!content?.trim()) throw new Error('Post content is required');
    if (!Object.values(Privacy).includes(privacy)) throw new Error('Invalid privacy');

    const post = new Post(
      this.idGenerator('p'),
      author.id,
      content.trim(),
      imageUrls,
      videoUrls,
      privacy
    );
    this.postRepo.save(post);
    this.postSubject.notify('POST_CREATED', { author, post });
    return post;
  }

  likePost(userId, postId) {
    const user = this.#mustUser(userId);
    const post = this.#mustPost(postId);
    if (!this.#canViewPost(user.id, post)) throw new Error('Not allowed to interact with this post');
    post.addLike(user.id);

    if (post.userId !== user.id) {
      this.notificationService.send(
        post.userId,
        NotificationType.LIKE,
        `${user.name} liked your post`,
        { postId: post.id, byUserId: user.id }
      );
    }
    return post.likes.size;
  }

  commentOnPost(userId, postId, content, parentCommentId = null) {
    const user = this.#mustUser(userId);
    const post = this.#mustPost(postId);
    if (!this.#canViewPost(user.id, post)) throw new Error('Not allowed to comment on this post');
    if (!content?.trim()) throw new Error('Comment content is required');

    const comment = new Comment(this.idGenerator('c'), user.id, post.id, content.trim(), parentCommentId);
    post.addComment(comment);

    if (post.userId !== user.id) {
      this.notificationService.send(
        post.userId,
        NotificationType.COMMENT,
        `${user.name} commented on your post`,
        { postId: post.id, commentId: comment.id, byUserId: user.id }
      );
    }
    return comment;
  }

  getNewsFeed(userId, limit = 20) {
    const viewer = this.#mustUser(userId);
    const authorIds = new Set([viewer.id, ...viewer.friendIds]);
    const candidatePosts = this.postRepo.getByUserIds(authorIds);
    return this.feedStrategy.generateFeed({
      viewerId: viewer.id,
      posts: candidatePosts,
      userRepository: this.userRepo
    }).slice(0, limit);
  }

  getNotifications(userId) {
    this.#mustUser(userId);
    return this.notificationService.listForUser(userId);
  }

  getUserProfile(viewerId, targetUserId) {
    const viewer = this.#mustUser(viewerId);
    const target = this.#mustUser(targetUserId);
    return {
      id: target.id,
      name: target.name,
      bio: target.bio,
      profilePicture: target.profilePicture,
      isFriend: target.friendIds.has(viewer.id),
      friendCount: target.friendIds.size
    };
  }

  listUsers() {
    return this.userRepo.list();
  }

  #mustUser(userId) {
    const user = this.userRepo.getById(userId);
    if (!user) throw new Error(`User not found: ${userId}`);
    return user;
  }

  #mustPost(postId) {
    const post = this.postRepo.getById(postId);
    if (!post) throw new Error(`Post not found: ${postId}`);
    return post;
  }

  #canViewPost(viewerId, post) {
    if (post.privacy === Privacy.PUBLIC) return true;
    if (post.userId === viewerId) return true;
    if (post.privacy === Privacy.PRIVATE) return false;
    const author = this.userRepo.getById(post.userId);
    return !!author && author.friendIds.has(viewerId);
  }
}

