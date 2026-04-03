import { UrlMapping } from './UrlMapping.js';
import { ShortCodeGenerator } from './ShortCodeGenerator.js';

const DEFAULT_TTL_MS = 5 * 365 * 24 * 60 * 60 * 1000; // 5 years (order of magnitude from capacity articles)

function isValidHttpUrl(s) {
  try {
    const u = new URL(s);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export class UrlShortenerService {
  static #instance = null;

  static getInstance(opts = {}) {
    if (!UrlShortenerService.#instance) {
      UrlShortenerService.#instance = new UrlShortenerService(opts);
    }
    return UrlShortenerService.#instance;
  }

  static resetInstance() {
    UrlShortenerService.#instance = null;
  }

  /**
   * @param {{ basePrefix?: string, defaultTtlMs?: number, dedupeLongUrls?: boolean }} opts
   */
  constructor(opts = {}) {
    this.basePrefix = opts.basePrefix ?? 'https://tiny.url/';
    if (!this.basePrefix.endsWith('/')) {
      this.basePrefix += '/';
    }
    this.defaultTtlMs = opts.defaultTtlMs ?? DEFAULT_TTL_MS;
    this.dedupeLongUrls = opts.dedupeLongUrls ?? true;

    /** @type {Map<string, UrlMapping>} shortCode -> mapping */
    this.byCode = new Map();
    /** @type {Map<string, string>} longUrl -> shortCode */
    this.longToCode = new Map();

    this.generator = new ShortCodeGenerator();
  }

  /**
   * @param {string} longUrl
   * @param {number} [ttlMs] time-to-live override (ms)
   * @returns {string} full short URL
   */
  shorten(longUrl, ttlMs) {
    const trimmed = longUrl.trim();
    if (!isValidHttpUrl(trimmed)) {
      throw new Error('Long URL must be a valid http(s) URL');
    }
    if (this.dedupeLongUrls && this.longToCode.has(trimmed)) {
      const code = this.longToCode.get(trimmed);
      const existing = this.byCode.get(code);
      if (existing && !existing.isExpired()) {
        return `${this.basePrefix}${code}`;
      }
      if (existing?.isExpired()) {
        this.byCode.delete(code);
        this.longToCode.delete(trimmed);
      }
    }

    const code = this.generator.nextCode();
    const ttl = ttlMs ?? this.defaultTtlMs;
    const expiresAt = new Date(Date.now() + ttl);
    this.byCode.set(code, new UrlMapping(trimmed, expiresAt));
    this.longToCode.set(trimmed, code);

    return `${this.basePrefix}${code}`;
  }

  /**
   * @param {string} shortUrlOrCode full short URL or bare code
   * @returns {string | null} long URL, or null if missing / expired
   */
  expand(shortUrlOrCode) {
    const code = this.#extractCode(shortUrlOrCode.trim());
    if (!code) return null;
    const mapping = this.byCode.get(code);
    if (!mapping) return null;
    if (mapping.isExpired()) {
      this.byCode.delete(code);
      this.longToCode.delete(mapping.longUrl);
      return null;
    }
    return mapping.longUrl;
  }

  /**
   * @param {string} input
   */
  #extractCode(input) {
    if (input.startsWith(this.basePrefix)) {
      return input.slice(this.basePrefix.length) || null;
    }
    if (!input.includes('://')) {
      return input || null;
    }
    try {
      const u = new URL(input);
      const path = u.pathname.replace(/^\//, '');
      return path || null;
    } catch {
      return null;
    }
  }

  /** @returns {number} */
  get size() {
    return this.byCode.size;
  }
}
