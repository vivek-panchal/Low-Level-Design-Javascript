export const Direction = Object.freeze({
  UP: 'UP',
  DOWN: 'DOWN',
  IDLE: 'IDLE',
});

export function inferDirection(fromFloor, toFloor) {
  if (toFloor > fromFloor) return Direction.UP;
  if (toFloor < fromFloor) return Direction.DOWN;
  return Direction.IDLE;
}
