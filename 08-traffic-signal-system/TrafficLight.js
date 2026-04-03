import { RedState } from './SignalStates.js';

export class TrafficLight {
  /**
   * @param {string} direction key from Direction
   */
  constructor(direction) {
    this._direction = direction;
    /** @type {import('./SignalStates.js').GreenState | import('./SignalStates.js').YellowState | import('./SignalStates.js').RedState} */
    this._state = new RedState();
  }

  /** @param {import('./SignalStates.js').GreenState | import('./SignalStates.js').YellowState | import('./SignalStates.js').RedState} state */
  setState(state) {
    this._state = state;
  }

  getState() {
    return this._state;
  }

  getDirection() {
    return this._direction;
  }

  /**
   * @param {import('./TrafficSignalController.js').TrafficSignalController} controller
   */
  handle(controller) {
    this._state.handle(this, controller, this._direction);
  }
}
