import { UrlShortenerService } from './UrlShortenerService.js';

UrlShortenerService.resetInstance();
const tiny = UrlShortenerService.getInstance({ basePrefix: 'https://tiny.url/' });

const long1 = 'https://example.com/path?q=hello';
const long2 = 'https://openstreetmap.org/#map=10/12.9/77.6';

const s1 = tiny.shorten(long1);
const s2 = tiny.shorten(long2);
const s1Again = tiny.shorten(long1);

console.log('Short URLs:');
console.log(' ', s1);
console.log(' ', s2);
console.log('Same long URL → same short (dedupe):', s1 === s1Again);

console.log('\nExpand:');
console.log(' ', tiny.expand(s1));
console.log(' ', tiny.expand(s2));
console.log(' ', tiny.expand('xYz99')); // unknown code

console.log('\nBare code expand:', tiny.expand('1')); // first counter code
