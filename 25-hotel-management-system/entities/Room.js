import { RoomStatus } from '../enums/RoomStatus.js';

export class Room {
  constructor(id, roomType, pricePerNight) {
    this.id = id;
    this.roomType = roomType;
    this.pricePerNight = pricePerNight;
    this.status = RoomStatus.AVAILABLE;
  }
}
