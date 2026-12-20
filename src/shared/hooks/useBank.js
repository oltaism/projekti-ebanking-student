// Custom React hook that owns the simulated banking state.
// - Reads the initial state from localStorage (useState initializer)
// - Saves every change back to localStorage (useEffect)
// - Listens to the "storage" event so that other tabs/applications stay in sync

import { useEffect, useRef, useState } from 'react';
import { loadState, saveState, parseStoredState, STORAGE_KEYS } from '../services/storage.js';
import { createInitialState } from '../data/initialState.js';
import * as bank from '../services/bankService.js';

export function useBank() {
  const [state, setState] = useState(loadState);

  // The ref always holds the newest state. Actions read from it, so two quick
  // clicks can never both work with the same old balance.
  const latestState = useRef(state);

  useEffect(() => {
    latestState.current = state;
    saveState(state);
  }, [state]);

  useEffect(() => {
    function handleStorage(event) {
      if (event.key !== STORAGE_KEYS.state) return;
      // event.newValue is null when localStorage was cleared in another tab.
      const next = event.newValue ? parseStoredState(event.newValue) : createInitialState();
      if (next) {
        latestState.current = next;
        setState(next);
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  /** Runs a pure bankService function and stores the new state if it succeeded. */
  function run(action, ...args) {
    const result = action(latestState.current, ...args);
    if (result.ok) {
      latestState.current = result.state;
      setState(result.state);
    }
    return result;
  }

  function resetDemo() {
    const fresh = createInitialState();
    // Keep the chosen language and theme after a reset.
    fresh.preferences = { ...fresh.preferences, language: state.preferences.language, theme: state.preferences.theme };
    latestState.current = fresh;
    setState(fresh);
  }

  return {
    state,
    transfer: (request) => run(bank.makeTransfer, request),
    payBill: (request) => run(bank.payBill, request),
    updateCard: (cardId, changes) => run(bank.updateCard, cardId, changes),
    addBeneficiary: (data) => run(bank.addBeneficiary, data),
    removeBeneficiary: (id) => run(bank.removeBeneficiary, id),
    toggleFavorite: (id) => run(bank.toggleFavoriteBeneficiary, id),
    markRead: (id) => run(bank.markNotificationRead, id),
    markAllRead: () => run(bank.markAllNotificationsRead),
    deleteNotification: (id) => run(bank.deleteNotification, id),
    updateProfile: (profile) => run(bank.updateProfile, profile),
    setPreferences: (changes) => run(bank.updatePreferences, changes),
    resetDemo,
  };
}
