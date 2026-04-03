export class MusicPlayer {
  constructor() {
    /** @type {string | null} */
    this.currentSongId = null;
    this.positionSec = 0;
    this.playing = false;
  }

  load(songId) {
    this.currentSongId = songId;
    this.positionSec = 0;
    this.playing = false;
  }

  play() {
    this.playing = true;
  }

  pause() {
    this.playing = false;
  }

  seek(sec) {
    this.positionSec = Math.max(0, sec);
  }

  skip() {
    this.positionSec = 0;
    this.playing = false;
  }
}
