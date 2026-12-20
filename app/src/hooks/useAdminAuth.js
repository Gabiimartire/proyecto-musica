import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/dbClient.js';

const isLocalAdminEnabled =
  import.meta.env.VITE_ENABLE_ADMIN?.trim().toLowerCase() === 'true';

export function useAdminAuth() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(!isLocalAdminEnabled && Boolean(supabase));
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (isLocalAdminEnabled || !supabase) {
      setLoading(false);
      return undefined;
    }

    let active = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setAuthError(error.message);
        }
        setSession(data?.session ?? null);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setAuthError(err?.message || 'Error al verificar la sesión.');
        setLoading(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession ?? null);
      setLoading(false);
    });

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email, password) => {
    if (!supabase) {
      setAuthError('Supabase Auth no está configurado.');
      return false;
    }
    setAuthError('');
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      setAuthError(error.message || 'Credenciales inválidas.');
      return false;
    }
    setSession(data?.session ?? null);
    return true;
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    setAuthError('');
    await supabase.auth.signOut();
    setSession(null);
  }, []);

  const isAuthorized = isLocalAdminEnabled || Boolean(session?.user);

  return {
    isLocalAdminEnabled,
    hasSupabaseAuth: Boolean(supabase),
    session,
    user: session?.user ?? null,
    loading,
    authError,
    isAuthorized,
    signIn,
    signOut,
  };
}
