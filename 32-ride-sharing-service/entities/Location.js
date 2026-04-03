export class Location {
  constructor(lat, lng) {
    this.lat = lat;
    this.lng = lng;
  }
}

export function distanceKm(a, b) {
  const dx = a.lat - b.lat;
  const dy = a.lng - b.lng;
  return Math.sqrt(dx * dx + dy * dy) * 111;
}
