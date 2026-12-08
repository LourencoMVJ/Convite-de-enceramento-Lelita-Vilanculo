const url = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && anonKey);

export type RsvpRow = {
  name: string;
  attendance: 'yes' | 'no';
  companions: number;
  notes: string | null;
};

/**
 * Grava a resposta com um único POST à API REST do Supabase.
 * Usa só a chave pública (anon/publishable): o RLS só permite INSERT (ver supabase/schema.sql).
 * Sem o SDK, a página de confirmação carrega ~220 KB menos de JavaScript.
 */
export async function submitRsvp(row: RsvpRow): Promise<{ ok: boolean; demo: boolean }> {
  if (!isSupabaseConfigured) return { ok: true, demo: true };
  const res = await fetch(`${url}/rest/v1/rsvps`, {
    method: 'POST',
    headers: {
      apikey: anonKey!,
      Authorization: `Bearer ${anonKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(row),
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
  return { ok: true, demo: false };
}
