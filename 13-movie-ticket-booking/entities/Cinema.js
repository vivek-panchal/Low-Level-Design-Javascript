export class Cinema {
  /**
   * @param {string} id
   * @param {string} name
   * @param {import('./City.js').City} city
   * @param {import('./Screen.js').Screen[]} screens
   */
  constructor(id, name, city, screens) {
    this.id = id;
    this.name = name;
    this.city = city;
    this.screens = screens;
  }
}
