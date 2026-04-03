import { createVehicle } from './VehicleFactory.js';

/**
 * @param {'Bike' | 'Car' | 'Truck'} spotType
 */
function spotTypeToKind(spotType) {
  if (spotType === 'Bike') return 'bike';
  if (spotType === 'Car') return 'car';
  return 'truck';
}

/**
 * Like Snake & Ladder auto-play: fills every spot, exercises edge cases, logs each step.
 * @param {import('./ParkingLot.js').ParkingLot} lot
 */
export function runAutoParkingDemo(lot) {
  console.log('\n======== AUTO RUN — fill all spots + sample actions ========\n');

  let step = 0;
  const log = (msg) => {
    step += 1;
    console.log(`[Step ${step}] ${msg}`);
  };

  /** @type {{ kind: string, plate: string, spotName: string, floor: string }[]} */
  const plan = [];
  for (const fl of lot.getFloors()) {
    for (const spot of fl.spots) {
      const kind = spotTypeToKind(spot.getSpotType());
      const plate = `SIM${spot.spotName.replace(/[^a-zA-Z0-9]/g, '')}`;
      plan.push({ kind, plate, spotName: spot.spotName, floor: fl.floor });
    }
  }

  log(`Plan: ${plan.length} spots total — parking one vehicle per spot...`);

  if (plan.length === 0) {
    log('No spots on any floor — skipping fill / edge cases.');
    console.log('\n======== Auto run finished ========\n');
    return;
  }

  for (const p of plan) {
    const vehicle = createVehicle(p.kind, p.plate);
    const res = lot.parkCar(vehicle);
    if (res.ok) {
      log(`PARK ok: ${p.plate} (${p.kind}) → floor ${res.floor} @ ${res.spotName}`);
    } else {
      log(`PARK FAIL: ${p.plate} — ${res.reason}`);
    }
  }

  console.log('');
  lot.spotAvailability();

  log('Edge: duplicate park (same plate as first vehicle)...');
  if (plan.length > 0) {
    const p0 = plan[0];
    const dup = lot.parkCar(createVehicle(p0.kind, p0.plate));
    log(dup.ok ? 'BUG: duplicate accepted' : `Rejected: ${dup.reason}`);
  }

  log('Edge: extra vehicle when every spot should be full...');
  const extra = lot.parkCar(createVehicle('bike', 'SIMEXTRA001'));
  log(extra.ok ? 'BUG: parked when full' : `Rejected: ${extra.reason}`);

  log('Snapshot — all parked:');
  for (const r of lot.listParked()) {
    console.log(`         · ${r.plate}  (${r.kind})  floor ${r.floor}  ${r.spotName}`);
  }

  const toUnpark = plan.slice(0, Math.min(2, plan.length));
  log(`Unpark ${toUnpark.length} vehicle(s) to free spots...`);
  for (const p of toUnpark) {
    const out = lot.unparkCar(p.plate);
    if (out.ok) {
      const fee =
        out.feeCents != null ? ` fee $${(out.feeCents / 100).toFixed(2)}` : '';
      log(`UNPARK ok: ${p.plate}${fee}`);
    } else {
      log(`UNPARK fail: ${p.plate} — ${out.reason}`);
    }
  }

  console.log('');
  lot.spotAvailability();

  if (plan.length > 0) {
    log('Re-park into freed slot(s) with new plates...');
    const p0 = plan[0];
    const newPlate = `SIMNEW${p0.floor}A`;
    const again = lot.parkCar(createVehicle(p0.kind, newPlate));
    if (again.ok) {
      log(`PARK ok: ${newPlate} → floor ${again.floor} @ ${again.spotName}`);
    } else {
      log(`PARK: ${again.reason}`);
    }
  }

  console.log('');
  lot.spotAvailability();

  log('Edge: unpark unknown plate...');
  const ghost = lot.unparkCar('NOT-PARKED-XYZ');
  log(ghost.ok ? 'BUG' : `Rejected: ${ghost.reason}`);

  console.log('\n======== Auto run finished ========\n');
}
