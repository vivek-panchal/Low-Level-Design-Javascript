import { Direction } from '../Direction.js';

function insertSortedUnique(arr, floor, desc = false) {
  if (arr.includes(floor)) return;
  arr.push(floor);
  arr.sort((a, b) => (desc ? b - a : a - b));
}

export class IdleState {
  getDirection() {
    return Direction.IDLE;
  }

  addRequest(elevator, request) {
    const target = request.floor;
    if (target === elevator.getCurrentFloor()) return;
    if (target > elevator.getCurrentFloor()) {
      insertSortedUnique(elevator.getUpRequests(), target);
      elevator.setState(new MovingUpState());
    } else {
      insertSortedUnique(elevator.getDownRequests(), target, true);
      elevator.setState(new MovingDownState());
    }
  }

  move(_elevator) {}
}

export class MovingUpState {
  getDirection() {
    return Direction.UP;
  }

  addRequest(elevator, request) {
    const target = request.floor;
    if (target >= elevator.getCurrentFloor()) insertSortedUnique(elevator.getUpRequests(), target);
    else insertSortedUnique(elevator.getDownRequests(), target, true);
  }

  move(elevator) {
    const up = elevator.getUpRequests();
    if (!up.length) {
      if (elevator.getDownRequests().length) elevator.setState(new MovingDownState());
      else elevator.setState(new IdleState());
      return;
    }
    const next = up[0];
    if (elevator.getCurrentFloor() < next) elevator.setCurrentFloor(elevator.getCurrentFloor() + 1);
    if (elevator.getCurrentFloor() === next) up.shift();
  }
}

export class MovingDownState {
  getDirection() {
    return Direction.DOWN;
  }

  addRequest(elevator, request) {
    const target = request.floor;
    if (target <= elevator.getCurrentFloor()) insertSortedUnique(elevator.getDownRequests(), target, true);
    else insertSortedUnique(elevator.getUpRequests(), target);
  }

  move(elevator) {
    const down = elevator.getDownRequests();
    if (!down.length) {
      if (elevator.getUpRequests().length) elevator.setState(new MovingUpState());
      else elevator.setState(new IdleState());
      return;
    }
    const next = down[0];
    if (elevator.getCurrentFloor() > next) elevator.setCurrentFloor(elevator.getCurrentFloor() - 1);
    if (elevator.getCurrentFloor() === next) down.shift();
  }
}
