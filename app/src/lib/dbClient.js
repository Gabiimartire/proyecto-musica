import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';
const apiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '') || '';

const hasSupabase = Boolean(supabaseUrl && supabaseAnonKey);
const hasApi = Boolean(apiUrl);

export const supabase = hasSupabase
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export const dbConfig = {
  mode: hasSupabase ? 'supabase' : hasApi ? 'api' : 'unconfigured',
  isConfigured: hasSupabase || hasApi,
  apiUrl,
};

export function assertDbConfigured() {
  if (!dbConfig.isConfigured) {
    throw new Error(
      'Falta configurar la conexión a la base de datos. Definí VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY (o VITE_API_URL) en app/.env.'
    );
  }
}
