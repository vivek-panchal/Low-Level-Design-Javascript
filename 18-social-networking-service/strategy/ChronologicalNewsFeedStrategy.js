import { Privacy } from '../enums/Privacy.js';

export class ChronologicalNewsFeedStrategy {
  generateFeed({ viewerId, posts, userRepository }) {
    return posts
      .filter((post) => this.#canView(viewerId, post, userRepository))
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  #canView(viewerId, post, userRepository) {
    if (post.privacy === Privacy.PUBLIC) return true;
    if (viewerId === post.userId) return true;
    if (post.privacy === Privacy.PRIVATE) return false;

    const author = userRepository.getById(post.userId);
    return !!author && author.friendIds.has(viewerId);
  }
}

