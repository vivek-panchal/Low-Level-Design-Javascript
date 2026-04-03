import { MusicLibrary } from './MusicLibrary.js';

export class MusicRecommender {
  recommendForUser(user) {
    const lib = MusicLibrary.getInstance();
    const heard = new Set(user.history);
    const pool = [...lib.songs.values()].filter((s) => !heard.has(s.id));
    return pool.slice(0, 5);
  }
}
