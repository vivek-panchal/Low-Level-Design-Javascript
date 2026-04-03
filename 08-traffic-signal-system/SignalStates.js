/**
 * State pattern: GREEN → YELLOW → RED → next direction GREEN.
 * Single module (no imports of TrafficLight/Controller) to avoid circular ESM deps.
 */

export class GreenState {
  handle(light, controller, direction) {
    console.log(`Direction: ${direction} | State: GREEN`);
    const duration = controller.getSignalDuration(direction, this);
    controller.scheduleStateChange(light, direction, new YellowState(), duration);
  }

  getName() {
    return 'GREEN';
  }
}

export class YellowState {
  handle(light, controller, direction) {
    console.log(`Direction: ${direction} | State: YELLOW`);
    const duration = controller.getSignalDuration(direction, this);
    controller.scheduleStateChange(light, direction, new RedState(), duration);
  }

  getName() {
    return 'YELLOW';
  }
}

export class RedState {
  handle(light, controller, direction) {
    console.log(`Direction: ${direction} | State: RED`);
    const duration = controller.getSignalDuration(direction, this);
    const nextDirection = controller.getNextDirection(direction);
    controller.scheduleStateChange(
      controller.getTrafficLight(nextDirection),
      nextDirection,
      new GreenState(),
      duration
    );
  }

  getName() {
    return 'RED';
  }
}
