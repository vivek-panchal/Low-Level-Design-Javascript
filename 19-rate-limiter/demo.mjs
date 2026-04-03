import { RateLimiterService, Algorithm } from './RateLimiterService.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const svc = new RateLimiterService();

svc.registerUser('user_1', Algorithm.FIXED, 5, 10);
svc.registerUser('user_2', Algorithm.SLIDING, 3, 5);
svc.registerUser('user_3', Algorithm.TOKEN_BUCKET, 5, 10);
svc.registerUser('user_4', Algorithm.LEAKY_BUCKET, 3, 4);

console.log('Rate limiter demo (1s between rounds — same spirit as classic machine-coding main)\n');

for (let i = 0; i < 7; i++) {
  const n = i + 1;
  console.log(`--- Round ${n} ---`);
  console.log(
    `user_1 fixed(5/10s):     ${svc.allowRequest('user_1') ? 'ALLOW' : 'DENY'}`
  );
  console.log(
    `user_2 sliding(3/5s):   ${svc.allowRequest('user_2') ? 'ALLOW' : 'DENY'}`
  );
  console.log(
    `user_3 token-bucket:     ${svc.allowRequest('user_3') ? 'ALLOW' : 'DENY'}`
  );
  console.log(
    `user_4 leaky-bucket:     ${svc.allowRequest('user_4') ? 'ALLOW' : 'DENY'}`
  );
  console.log('');
  if (i < 6) await sleep(1000);
}

svc.unregister('user_4');
console.log('Done.');
