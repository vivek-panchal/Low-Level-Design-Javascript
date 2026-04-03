import { AtmState } from './AtmState.js';
import { OperationType } from '../enums/OperationType.js';

export class IdleState extends AtmState {
  insertCard(atm, cardNumber) {
    const card = atm.bankService.getCard(cardNumber);
    if (!card) {
      return { ok: false, message: 'Card not found.' };
    }
    atm.setCurrentCard(card);
    atm.changeState(new HasCardState());
    return { ok: true, message: 'Card has been inserted.' };
  }

  enterPin(_atm, _pin) {
    return { ok: false, message: 'Please insert a card first.' };
  }

  selectOperation(_atm, _op, _args) {
    return { ok: false, message: 'Please insert a card first.' };
  }

  ejectCard(atm) {
    atm.setCurrentCard(null);
    return { ok: false, message: 'No card in reader.' };
  }
}

export class HasCardState extends AtmState {
  insertCard(_atm, _cardNumber) {
    return { ok: false, message: 'A card is already inserted.' };
  }

  enterPin(atm, pin) {
    const ok = atm.authenticate(pin);
    if (ok) {
      atm.changeState(new AuthenticatedState());
      return { ok: true, message: 'Authentication successful.' };
    }
    atm.setCurrentCard(null);
    atm.changeState(new IdleState());
    return { ok: false, message: 'Incorrect PIN. Card ejected.' };
  }

  selectOperation(_atm, _op, _args) {
    return { ok: false, message: 'Enter PIN first.' };
  }

  ejectCard(atm) {
    atm.setCurrentCard(null);
    atm.changeState(new IdleState());
    return { ok: true, message: 'Card ejected.' };
  }
}

export class AuthenticatedState extends AtmState {
  insertCard(_atm, _cardNumber) {
    return { ok: false, message: 'Session active; eject card first.' };
  }

  enterPin(_atm, _pin) {
    return { ok: false, message: 'Already authenticated.' };
  }

  selectOperation(atm, op, args = []) {
    const card = atm.getCurrentCard();
    if (!card) {
      atm.changeState(new IdleState());
      return { ok: false, message: 'No card.' };
    }

    let result;
    if (op === OperationType.CHECK_BALANCE) {
      const balance = atm.bankService.getBalance(card);
      result = { ok: true, message: 'Balance inquiry complete.', balance };
    } else if (op === OperationType.WITHDRAW_CASH) {
      const amount = args[0];
      if (amount == null || amount <= 0 || !Number.isInteger(amount)) {
        result = { ok: false, message: 'Invalid withdrawal amount.' };
      } else if (!atm.cashDispenser.canDispenseCash(amount)) {
        result = { ok: false, message: 'Insufficient cash in ATM.' };
      } else {
        const bal = atm.bankService.getBalance(card);
        if (amount > bal) {
          result = { ok: false, message: 'Insufficient account balance.' };
        } else {
          atm.bankService.withdrawMoney(card, amount);
          try {
            const breakdown = atm.cashDispenser.dispenseCash(amount);
            result = { ok: true, message: 'Please take your cash.', withdrawn: amount, breakdown };
          } catch (e) {
            atm.bankService.depositMoney(card, amount);
            result = { ok: false, message: `Dispense failed: ${e.message}. Account re-credited.` };
          }
        }
      }
    } else if (op === OperationType.DEPOSIT_CASH) {
      const amount = args[0];
      if (amount == null || amount <= 0 || !Number.isInteger(amount)) {
        result = { ok: false, message: 'Invalid deposit amount.' };
      } else {
        atm.bankService.depositMoney(card, amount);
        result = { ok: true, message: 'Deposit credited to account.', deposited: amount };
      }
    } else {
      result = { ok: false, message: 'Unknown operation.' };
    }

    atm.setCurrentCard(null);
    atm.changeState(new IdleState());
    return { ...result, sessionEnded: true, message: `${result.message} Card ejected.` };
  }

  ejectCard(atm) {
    atm.setCurrentCard(null);
    atm.changeState(new IdleState());
    return { ok: true, message: 'Session ended. Card ejected.' };
  }
}
