export class Ball {
  constructor(overNo, ballNo, batsmanId, bowlerId, runs, isWicket, commentary) {
    this.overNo = overNo;
    this.ballNo = ballNo;
    this.batsmanId = batsmanId;
    this.bowlerId = bowlerId;
    this.runs = runs;
    this.isWicket = isWicket;
    this.commentary = commentary ?? '';
  }
}
