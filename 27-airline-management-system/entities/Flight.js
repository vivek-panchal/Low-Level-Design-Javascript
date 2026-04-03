import { FlightSeat } from './FlightSeat.js';

export class Flight {
  constructor(id, flightNumber, source, destination, departureDay, aircraft) {
    this.id = id;
    this.flightNumber = flightNumber;
    this.source = source;
    this.destination = destination;
    this.departureDay = departureDay;
    this.aircraft = aircraft;
    /** @type {FlightSeat[]} */
    this.seats = [];
    for (let i = 1; i <= aircraft.seatCount; i++) {
      this.seats.push(new FlightSeat(`${i}A`, 199 + i * 5));
    }
  }
}
