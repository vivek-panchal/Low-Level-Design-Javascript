import { LRUCache } from './LRUCache.js';

console.log('LRU capacity 3 (aligned with C++ LRUCacheDemo + LeetCode 146 style)\n');

const cache = new LRUCache(3);

console.log('Adding entries...');
cache.put(1, 10);
cache.put(2, 20);
cache.put(3, 30);
cache.display();

console.log('\nget(2) — should move key 2 to front (MRU)');
console.log('value:', cache.get(2));
cache.display();

console.log('\nput(4, 40) — full: evict LRU (key 1)');
cache.put(4, 40);
cache.display();

console.log('\nget(1) — evicted, expect -1');
console.log('value:', cache.get(1));

console.log('\nput(2, 200) — update existing key 2');
cache.put(2, 200);
cache.display();

console.log('\nclear()');
cache.clear();
cache.display();
