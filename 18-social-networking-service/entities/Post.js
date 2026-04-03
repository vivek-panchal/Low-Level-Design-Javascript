import { Privacy } from '../enums/Privacy.js';

export class Post {
  constructor(id, userId, content, imageUrls = [], videoUrls = [], privacy = Privacy.PUBLIC) {
    this.id = id;
    this.userId = userId;
    this.content = content;
    this.imageUrls = imageUrls;
    this.videoUrls = videoUrls;
    this.privacy = privacy;
    this.likes = new Set();
    this.comments = new Map();
    this.topLevelCommentIds = [];
    this.createdAt = new Date();
  }

  addLike(userId) {
    this.likes.add(userId);
  }

  addComment(comment) {
    this.comments.set(comment.id, comment);
    if (comment.parentCommentId) {
      const parent = this.comments.get(comment.parentCommentId);
      if (!parent) throw new Error('Parent comment not found');
      parent.replyIds.push(comment.id);
      return;
    }
    this.topLevelCommentIds.push(comment.id);
  }
}

