export class Comment {
  constructor(id, userId, postId, content, parentCommentId = null) {
    this.id = id;
    this.userId = userId;
    this.postId = postId;
    this.content = content;
    this.parentCommentId = parentCommentId;
    this.replyIds = [];
    this.createdAt = new Date();
  }
}

