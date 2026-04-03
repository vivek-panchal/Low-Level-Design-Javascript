import { allDirections } from './Direction.js';
import { GreenState } from './SignalStates.js';

/**
 * Schedules timed transitions; round-robin after each RED.
 * Aligned with awesome-low-level-design TypeScript TrafficSignalController.
 */
export class TrafficSignalController {
  /**
   * @param {Map<string, import('./TrafficLight.js').TrafficLight>} signals
   * @param {Map<string, Map<string, number>>} signalDurations direction -> (GREEN|YELLOW|RED -> seconds)
   */
  constructor(signals, signalDurations) {
    this._signals = signals;
    this._signalDurations = signalDurations;
    /** @type {ReturnType<typeof setTimeout>[]} */
    this._pendingTimeouts = [];
  }

  /**
   * @param {string} startDirection
   */
  start(startDirection) {
    const light = this._signals.get(startDirection);
    if (!light) return;
    light.setState(new GreenState());
    light.handle(this);
  }

  /**
   * @param {import('./TrafficLight.js').TrafficLight} light
   * @param {string} direction
   * @param {import('./SignalStates.js').GreenState | import('./SignalStates.js').YellowState | import('./SignalStates.js').RedState} nextState
   * @param {number} delaySeconds
   */
  scheduleStateChange(light, direction, nextState, delaySeconds) {
    const ms = Math.max(0, delaySeconds) * 1000;
    const id = setTimeout(() => {
      this._pendingTimeouts = this._pendingTimeouts.filter((t) => t !== id);
      light.setState(nextState);
      light.handle(this);
    }, ms);
    this._pendingTimeouts.push(id);
  }

  /** Cancel scheduled transitions (e.g. before emergency override). */
  clearTimers() {
    for (const id of this._pendingTimeouts) {
      clearTimeout(id);
    }
    this._pendingTimeouts = [];
  }

  /**
   * @param {string} direction
   * @param {{ getName: () => string }} state
   */
  getSignalDuration(direction, state) {
    return this._signalDurations.get(direction)?.get(state.getName()) ?? 0;
  }

  /**
   * @param {string} current
   */
  getNextDirection(current) {
    const directions = allDirections();
    const next = (directions.indexOf(current) + 1) % directions.length;
    return directions[next];
  }

  /**
   * @param {string} direction
   */
  getTrafficLight(direction) {
    const signal = this._signals.get(direction);
    if (!signal) throw new Error('Signal Not Found.');
    return signal;
  }

  /**
   * @param {string} direction
   */
  manualOverride(direction) {
    console.log(`Manual override: Setting ${direction} to GREEN.`);
    this.clearTimers();
    const light = this._signals.get(direction);
    if (!light) return;
    light.setState(new GreenState());
    light.handle(this);
  }

  /**
   * Emergency vehicle: same as manual override with explicit log (req. §5 problem statement).
   * @param {string} direction
   */
  emergencyApproach(direction) {
    console.log(`EMERGENCY: priority GREEN for ${direction}.`);
    this.clearTimers();
    const light = this._signals.get(direction);
    if (!light) return;
    light.setState(new GreenState());
    light.handle(this);
  }
}
