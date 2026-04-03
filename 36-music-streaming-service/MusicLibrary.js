import { Artist } from './entities/Artist.js';
import { Album } from './entities/Album.js';
import { Song } from './entities/Song.js';

export class MusicLibrary {
  static #instance;

  static getInstance() {
    if (!MusicLibrary.#instance) MusicLibrary.#instance = new MusicLibrary();
    return MusicLibrary.#instance;
  }

  static resetInstance() {
    MusicLibrary.#instance = undefined;
  }

  constructor() {
    /** @type {Map<string, Artist>} */
    this.artists = new Map();
    /** @type {Map<string, Album>} */
    this.albums = new Map();
    /** @type {Map<string, Song>} */
    this.songs = new Map();
    this.seq = 1;
    this.id = (p) => `${p}_${this.seq++}`;
  }

  addArtist(name) {
    const a = new Artist(this.id('art'), name);
    this.artists.set(a.id, a);
    return a;
  }

  addAlbum(artistId, title) {
    if (!this.artists.has(artistId)) throw new Error('Artist not found');
    const al = new Album(this.id('alb'), title, artistId);
    this.albums.set(al.id, al);
    return al;
  }

  addSong(title, durationSec, artistId, albumId) {
    if (!this.artists.has(artistId)) throw new Error('Artist not found');
    const s = new Song(this.id('song'), title, durationSec, artistId, albumId);
    this.songs.set(s.id, s);
    const alb = this.albums.get(albumId);
    if (alb) alb.songIds.push(s.id);
    return s;
  }

  search({ keyword, artistId } = {}) {
    return [...this.songs.values()].filter((s) => {
      if (artistId && s.artistId !== artistId) return false;
      if (keyword && !s.title.toLowerCase().includes(keyword.toLowerCase())) return false;
      return true;
    });
  }

  getSong(id) {
    const x = this.songs.get(id);
    if (!x) throw new Error('Song not found');
    return x;
  }
}
