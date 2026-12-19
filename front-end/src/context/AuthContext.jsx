import { createContext, useContext, useEffect, useState } from 'react';
import { tokenStore } from '../services/tokenStore.js';
import { getCurrentUser, logout } from '../services/authService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => !!tokenStore.get());

  // Restaure la session au chargement : le token est vérifié par Laravel.
  useEffect(() => {
    if (!tokenStore.get()) { setLoading(false); return; }
    let cancelled = false;
    getCurrentUser()
      .then((u) => !cancelled && setUser(u))
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener('atelia:unauthorized', onUnauthorized);
    return () => window.removeEventListener('atelia:unauthorized', onUnauthorized);
  }, []);

  const signIn = ({ user: u, token }, remember = true) => {
    tokenStore.set(token, remember);
    setUser(u);
  };
  const signOut = async () => {
    try { await logout(); } catch { /* le token local est supprimé dans tous les cas */ }
    tokenStore.clear();
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, signIn, signOut }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
