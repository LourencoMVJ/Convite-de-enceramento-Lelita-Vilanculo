import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && anonKey);

/** Só usa a chave `anon` (pública); o acesso é restringido por RLS (ver supabase/schema.sql). */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, anonKey!, { auth: { persistSession: false } })
  : null;

export type RsvpRow = {
  name: string;
  attendance: 'yes' | 'no';
  companions: number;
  notes: string | null;
};

export async function submitRsvp(row: RsvpRow): Promise<{ ok: boolean; demo: boolean }> {
  if (!supabase) return { ok: true, demo: true };
  const { error } = await supabase.from('rsvps').insert(row);
  if (error) throw error;
  return { ok: true, demo: false };
}
