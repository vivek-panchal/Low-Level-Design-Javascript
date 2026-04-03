import readline from 'readline';
import { RideSharingService } from './RideSharingService.js';
import { RideType } from './enums/RideType.js';

async function main() {
  let s = RideSharingService.getInstance();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Ride LLD: pax name phone | drv name phone plate | locp id lat lng | locd id lat lng | req id plat plng dlat dlng [PREMIUM] | near rideId | acc ride drv | start rideId | done rideId | reset | q\n');
  process.stdout.write('> ');
  for await (const line of rl) {
    const p = line.trim().split(/\s+/);
    try {
      if (p[0] === 'q') break;
      if (p[0] === 'reset') {
        RideSharingService.resetInstance();
        s = RideSharingService.getInstance();
        console.log('ok\n');
      } else if (p[0] === 'pax') console.log(s.registerPassenger(p[1], p[2]), '\n');
      else if (p[0] === 'drv') console.log(s.registerDriver(p[1], p[2], p[3]), '\n');
      else if (p[0] === 'locp') { s.setPassengerLocation(p[1], +p[2], +p[3]); console.log('ok\n'); }
      else if (p[0] === 'locd') { s.setDriverLocation(p[1], +p[2], +p[3]); console.log('ok\n'); }
      else if (p[0] === 'req')
        console.log(
          s.requestRide(
            p[1],
            +p[2],
            +p[3],
            +p[4],
            +p[5],
            p[6] === 'PREMIUM' ? RideType.PREMIUM : RideType.REGULAR
          ),
          '\n'
        );
      else if (p[0] === 'near') console.log(s.findNearestDriverForRide(p[1]), '\n');
      else if (p[0] === 'acc') console.log(s.acceptRide(p[1], p[2]), '\n');
      else if (p[0] === 'start') console.log(s.startRide(p[1]), '\n');
      else if (p[0] === 'done') console.log(s.completeRide(p[1], { ok: true }), '\n');
      else console.log('?\n');
    } catch (e) {
      console.log(e.message, '\n');
    }
    process.stdout.write('> ');
  }
  rl.close();
}
main();
