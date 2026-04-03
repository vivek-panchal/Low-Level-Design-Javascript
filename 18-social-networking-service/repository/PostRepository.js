export class PostRepository {
  static #instance;

  static getInstance() {
    if (!PostRepository.#instance) {
      PostRepository.#instance = new PostRepository();
    }
    return PostRepository.#instance;
  }

  static resetInstance() {
    PostRepository.#instance = undefined;
  }

  constructor() {
    this.byId = new Map();
    this.byUser = new Map();
  }

  save(post) {
    this.byId.set(post.id, post);
    if (!this.byUser.has(post.userId)) this.byUser.set(post.userId, []);
    this.byUser.get(post.userId).push(post.id);
  }

  getById(postId) {
    return this.byId.get(postId) || null;
  }

  getByUserIds(userIds) {
    const out = [];
    for (const uid of userIds) {
      const ids = this.byUser.get(uid) || [];
      for (const postId of ids) {
        const post = this.byId.get(postId);
        if (post) out.push(post);
      }
    }
    return out;
  }
}

