import { Game } from './Game.js';
import { Snake, Ladder } from './BoardEntity.js';

const game = new Game({
  boardSize: 30,
  entities: [
    new Snake(28, 5),
    new Snake(20, 3),
    new Ladder(4, 15),
    new Ladder(10, 25),
  ],
  playerNames: ['Alice', 'Bob'],
});

game.play();

if (game.getStatus() !== 'FINISHED') {
  console.error('Expected game to finish');
  process.exit(1);
}
console.log('\nDemo passed.');
