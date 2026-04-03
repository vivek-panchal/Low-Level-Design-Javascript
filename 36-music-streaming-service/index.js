import readline from 'readline';
import { MusicStreamingService } from './MusicStreamingService.js';
import { MusicLibrary } from './MusicLibrary.js';

async function main() {
  let svc = MusicStreamingService.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Music: reset | art name | alb artist title | song title dur artist alb | user u p | pl user name | add pl song | play user song | rec user | q\n');
  process.stdout.write('> ');
  for await (const line of rl) {
    const p = line.trim().split(/\s+/);
    try {
      if (p[0] === 'q') break;
      if (p[0] === 'reset') {
        MusicStreamingService.resetInstance();
        svc = MusicStreamingService.getInstance();
        console.log('ok\n');
      } else if (p[0] === 'art') console.log(MusicLibrary.getInstance().addArtist(p[1]), '\n');
      else if (p[0] === 'alb') console.log(MusicLibrary.getInstance().addAlbum(p[1], p.slice(2).join(' ')), '\n');
      else if (p[0] === 'song')
        console.log(
          MusicLibrary.getInstance().addSong(p[1], +p[2], p[3], p[4]),
          '\n'
        );
      else if (p[0] === 'user') console.log(svc.registerUser(p[1], p[2]), '\n');
      else if (p[0] === 'pl') console.log(svc.createPlaylist(p[1], p.slice(2).join(' ')), '\n');
      else if (p[0] === 'add') console.log(svc.addToPlaylist(p[1], p[2]), '\n');
      else if (p[0] === 'play') console.log(svc.playSong(p[1], p[2]), '\n');
      else if (p[0] === 'rec') console.log(svc.recommend(p[1]), '\n');
      else console.log('?\n');
    } catch (e) {
      console.log(e.message, '\n');
    }
    process.stdout.write('> ');
  }
  rl.close();
}
main();
