// React hook for the simulated (demonstration) login state.

import { useEffect, useState } from 'react';
import { login as loginService, logout as logoutService, getSession } from '../services/auth.js';
import { STORAGE_KEYS } from '../services/storage.js';

export function useAuth() {
  const [session, setSession] = useState(getSession);

  // Logging in or out in one application/tab updates the other one too.
  useEffect(() => {
    function handleStorage(event) {
      if (event.key === STORAGE_KEYS.session || event.key === null) {
        setSession(getSession());
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  function login(username, password) {
    const result = loginService(username, password);
    if (result.ok) setSession(result.session);
    return result;
  }

  function logout() {
    logoutService();
    setSession(null);
  }

  return { isLoggedIn: Boolean(session), session, login, logout };
}
