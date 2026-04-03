export class UrlMapping {
  /**
   * @param {string} longUrl
   * @param {Date} expiresAt
   */
  constructor(longUrl, expiresAt) {
    this.longUrl = longUrl;
    this.createdAt = new Date();
    this.expiresAt = expiresAt;
  }

  isExpired() {
    return Date.now() > this.expiresAt.getTime();
  }
}
