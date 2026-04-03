/** Base for snakes and ladders: jump from `start` to `end`. */
export class BoardEntity {
  constructor(start, end) {
    this.start = start;
    this.end = end;
  }
}

export class Snake extends BoardEntity {
  constructor(start, end) {
    if (start <= end) {
      throw new Error(`Snake head (${start}) must be greater than tail (${end})`);
    }
    super(start, end);
  }
}

export class Ladder extends BoardEntity {
  constructor(start, end) {
    if (start >= end) {
      throw new Error(`Ladder bottom (${start}) must be less than top (${end})`);
    }
    super(start, end);
  }
}
