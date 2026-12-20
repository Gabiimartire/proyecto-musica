import { useState } from 'react';

export default function AdminGuard({ adminAuth, onGoHome, children }) {
  const {
    isLocalAdminEnabled,
    hasSupabaseAuth,
    user,
    loading,
    authError,
    isAuthorized,
    signIn,
    signOut,
  } = adminAuth;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    await signIn(email, password);
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-6 text-center text-sm text-neutral-400">
          Verificando acceso interno…
        </div>
      </div>
    );
  }

  if (isAuthorized) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-800 bg-neutral-900/60 px-4 py-3 text-xs text-neutral-300">
          <span>
            Acceso interno habilitado{' '}
            {isLocalAdminEnabled ? (
              <strong className="text-emerald-400">(entorno local: VITE_ENABLE_ADMIN=true)</strong>
            ) : (
              <strong className="text-emerald-400">({user?.email})</strong>
            )}
          </span>
          {!isLocalAdminEnabled && user && (
            <button
              type="button"
              onClick={signOut}
              className="rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-1 text-xs font-medium text-neutral-200 hover:bg-neutral-700 transition-colors cursor-pointer"
            >
              Cerrar sesión
            </button>
          )}
        </div>
        {children}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-6 space-y-5">
        <div className="space-y-1">
          <h1 className="text-lg font-semibold text-neutral-50">Acceso interno restringido</h1>
          <p className="text-sm text-neutral-400">
            {hasSupabaseAuth
              ? 'Iniciá sesión con una cuenta autorizada de Supabase Auth para gestionar tonalidades y letras.'
              : 'Esta ruta privada está deshabilitada. Configurá VITE_ENABLE_ADMIN=true en entorno local o Supabase Auth.'}
          </p>
        </div>

        {hasSupabaseAuth && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="block text-xs font-medium text-neutral-300">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 placeholder-neutral-500 focus:border-neutral-500 focus:outline-none"
                placeholder="admin@ejemplo.com"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-xs font-medium text-neutral-300">
                Contraseña
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 placeholder-neutral-500 focus:border-neutral-500 focus:outline-none"
                placeholder="••••••••"
              />
            </div>

            {authError && (
              <p role="alert" className="text-xs text-red-300">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-neutral-100 px-4 py-2 text-sm font-medium text-neutral-950 hover:bg-neutral-200 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting ? 'Ingresando…' : 'Ingresar'}
            </button>
          </form>
        )}

        <div className="border-t border-neutral-800 pt-4">
          <button
            type="button"
            onClick={onGoHome}
            className="text-xs text-neutral-400 hover:text-neutral-200 transition-colors cursor-pointer"
          >
            ← Volver al Explorador
          </button>
        </div>
      </div>
    </div>
  );
}
