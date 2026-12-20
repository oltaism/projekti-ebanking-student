// localStorage access for the simulated banking data.
// Mobile Banking and Internet Banking use exactly the same keys, so a change made
// in one application is visible in the other (same origin + same browser profile).

import { createInitialState, STATE_VERSION } from '../data/initialState.js';

export const STORAGE_KEYS = {
  state: 'teb-demo:state',
  session: 'teb-demo:session',
};

/** Checks that the stored JSON has the structure the application expects. */
function isValidState(data) {
  return (
    data &&
    data.version === STATE_VERSION &&
    Array.isArray(data.accounts) &&
    Array.isArray(data.transactions) &&
    Array.isArray(data.cards) &&
    Array.isArray(data.beneficiaries) &&
    Array.isArray(data.notifications) &&
    Array.isArray(data.upcomingPayments) &&
    typeof data.preferences === 'object'
  );
}

/** Reads the saved state; creates the demo state when nothing valid is stored. */
export function loadState() {
  try {
    const json = localStorage.getItem(STORAGE_KEYS.state);
    if (json) {
      const data = JSON.parse(json);
      if (isValidState(data)) return data;
    }
  } catch (error) {
    console.warn('Saved demo data could not be read, it will be recreated.', error);
  }
  const fresh = createInitialState();
  saveState(fresh);
  return fresh;
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEYS.state, JSON.stringify(state));
  } catch (error) {
    console.warn('Demo data could not be saved.', error);
  }
}

/** Parses a value received from the "storage" event (another browser tab). */
export function parseStoredState(json) {
  try {
    const data = JSON.parse(json);
    return isValidState(data) ? data : null;
  } catch {
    return null;
  }
}
