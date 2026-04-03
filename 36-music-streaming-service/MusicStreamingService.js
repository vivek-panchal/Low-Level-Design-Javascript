import { MusicLibrary } from './MusicLibrary.js';
import { StreamUser } from './entities/StreamUser.js';
import { Playlist } from './entities/Playlist.js';
import { MusicPlayer } from './MusicPlayer.js';
import { MusicRecommender } from './MusicRecommender.js';

export class MusicStreamingService {
  static #instance;

  static getInstance() {
    if (!MusicStreamingService.#instance) MusicStreamingService.#instance = new MusicStreamingService();
    return MusicStreamingService.#instance;
  }

  static resetInstance() {
    MusicLibrary.resetInstance();
    MusicStreamingService.#instance = undefined;
  }

  constructor() {
    this.library = MusicLibrary.getInstance();
    /** @type {Map<string, StreamUser>} */
    this.users = new Map();
    /** @type {Map<string, Playlist>} */
    this.playlists = new Map();
    /** @type {Map<string, MusicPlayer>} */
    this.players = new Map();
    this.recommender = new MusicRecommender();
    this.seq = 1;
    this.id = (p) => `${p}_${this.seq++}`;
  }

  registerUser(username, password) {
    const u = new StreamUser(this.id('u'), username, password);
    this.users.set(u.id, u);
    this.players.set(u.id, new MusicPlayer());
    return u;
  }

  login(username, password) {
    for (const u of this.users.values()) {
      if (u.username === username && u.password === password) return u;
    }
    throw new Error('Invalid credentials');
  }

  createPlaylist(userId, name) {
    const u = this.#user(userId);
    const pl = new Playlist(this.id('pl'), userId, name);
    this.playlists.set(pl.id, pl);
    u.playlistIds.push(pl.id);
    return pl;
  }

  addToPlaylist(playlistId, songId) {
    const pl = this.#pl(playlistId);
    this.library.getSong(songId);
    pl.songIds.push(songId);
    return pl;
  }

  playSong(userId, songId) {
    this.library.getSong(songId);
    const u = this.#user(userId);
    const player = this.players.get(userId);
    player.load(songId);
    player.play();
    u.history.push(songId);
    return { songId, playing: true, position: player.positionSec };
  }

  pause(userId) {
    this.#user(userId);
    this.players.get(userId).pause();
  }

  seek(userId, sec) {
    this.#user(userId);
    this.players.get(userId).seek(sec);
  }

  recommend(userId) {
    return this.recommender.recommendForUser(this.#user(userId));
  }

  #user(id) {
    const x = this.users.get(id);
    if (!x) throw new Error('User not found');
    return x;
  }

  #pl(id) {
    const x = this.playlists.get(id);
    if (!x) throw new Error('Playlist not found');
    return x;
  }
}
