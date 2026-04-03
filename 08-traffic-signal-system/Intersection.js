import { TrafficSignalController } from './TrafficSignalController.js';

export class Intersection {
  /**
   * @param {string} id
   * @param {Map<string, import('./TrafficLight.js').TrafficLight>} signals
   * @param {Map<string, Map<string, number>>} signalDurations
   */
  constructor(id, signals, signalDurations) {
    this._id = id;
    this._signals = signals;
    this._signalDurations = signalDurations;
    this._controller = new TrafficSignalController(signals, signalDurations);
  }

  getController() {
    return this._controller;
  }

  /**
   * @param {string} startDirection
   */
  start(startDirection) {
    this._controller.start(startDirection);
  }

  /**
   * @param {string} direction
   */
  manualOverride(direction) {
    this._controller.manualOverride(direction);
  }

  /**
   * @param {string} direction
   */
  emergency(direction) {
    this._controller.emergencyApproach(direction);
  }

  /**
   * @param {string} direction
   */
  getSignal(direction) {
    return this._signals.get(direction);
  }

  getId() {
    return this._id;
  }
}
