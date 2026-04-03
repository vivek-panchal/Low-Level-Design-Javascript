import { MusicStreamingService } from './MusicStreamingService.js';
import { MusicLibrary } from './MusicLibrary.js';

MusicStreamingService.resetInstance();
const lib = MusicLibrary.getInstance();
const art = lib.addArtist('Ada');
const alb = lib.addAlbum(art.id, 'Album1');
const s1 = lib.addSong('Track A', 180, art.id, alb.id);
const svc = MusicStreamingService.getInstance();
const u = svc.registerUser('u1', 'p');
const pl = svc.createPlaylist(u.id, 'Faves');
svc.addToPlaylist(pl.id, s1.id);
console.log(svc.playSong(u.id, s1.id));
console.log('rec', svc.recommend(u.id).map((s) => s.title));
