import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

const hasValidConfig =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes('your_supabase') &&
  !supabaseAnonKey.includes('your_supabase');

export const supabase = hasValidConfig
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false },
    })
  : null;

export function isSupabaseConfigured() {
  return Boolean(supabase);
}

// Local mirror of the idempotent seed data from supabase/schema.sql
export const SEEDED_CATS = [
  {
    id: 'seed-kabir',
    username: 'kabir_runs',
    cat_name: 'Nugget',
    level: 8,
    hp: 165,
    agility: 55,
    power: 48,
    xp: 890,
    wins: 7,
  },
  {
    id: 'seed-aarav',
    username: 'aarav_lifts',
    cat_name: 'Biscuit',
    level: 6,
    hp: 140,
    agility: 38,
    power: 42,
    xp: 620,
    wins: 4,
  },
  {
    id: 'seed-riya',
    username: 'riya_moves',
    cat_name: 'Mochi',
    level: 4,
    hp: 115,
    agility: 32,
    power: 24,
    xp: 380,
    wins: 2,
  },
  {
    id: 'seed-tara',
    username: 'tara_zen',
    cat_name: 'Pebble',
    level: 2,
    hp: 105,
    agility: 18,
    power: 19,
    xp: 150,
    wins: 1,
  },
];

const LOCAL_LEADERBOARD_KEY = 'gymmo_local_leaderboard_v1';

function readLocalBoard() {
  try {
    const raw = localStorage.getItem(LOCAL_LEADERBOARD_KEY);
    if (!raw) return [...SEEDED_CATS];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...SEEDED_CATS];
  } catch {
    return [...SEEDED_CATS];
  }
}

function writeLocalBoard(list) {
  try {
    localStorage.setItem(LOCAL_LEADERBOARD_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

function sortByXp(list) {
  return [...list].sort((a, b) => (b.xp || 0) - (a.xp || 0));
}

export async function fetchLeaderboard() {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('cat_profiles')
        .select('id, username, cat_name, level, hp, agility, power, xp, wins, updated_at')
        .order('xp', { ascending: false });
      if (error) throw error;
      if (Array.isArray(data) && data.length > 0) {
        return { rows: data, source: 'supabase' };
      }
    } catch {
      // Fall through to local seed board
    }
  }
  return { rows: sortByXp(readLocalBoard()), source: 'local' };
}

export async function fetchOpponentProfile(username) {
  if (supabase && username) {
    try {
      const { data, error } = await supabase
        .from('cat_profiles')
        .select('id, username, cat_name, level, hp, agility, power, xp, wins')
        .eq('username', username)
        .single();
      if (!error && data) return data;
    } catch {
      // Fall through to local lookup
    }
  }
  return readLocalBoard().find((c) => c.username === username) || null;
}

export async function upsertCatProfile(profile) {
  const payload = {
    username: String(profile.username || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, ''),
    cat_name: String(profile.cat_name || 'Miso').trim(),
    level: Math.max(1, Number(profile.level || 1)),
    hp: Math.max(50, Number(profile.hp || 100)),
    agility: Math.max(1, Number(profile.agility || 15)),
    power: Math.max(1, Number(profile.power || 15)),
    xp: Math.max(0, Number(profile.xp || 0)),
    wins: Math.max(0, Number(profile.wins || 0)),
    updated_at: new Date().toISOString(),
  };

  if (!payload.username) {
    return { ok: false, error: 'Enter a valid username (letters, numbers, underscore).' };
  }

  // Always update local mirror too so offline demo stays consistent
  const current = readLocalBoard();
  const existsIdx = current.findIndex((c) => c.username === payload.username);
  const localRow = {
    id: existsIdx >= 0 ? current[existsIdx].id : `local-${payload.username}`,
    ...payload,
  };
  const nextLocal =
    existsIdx >= 0
      ? current.map((c, idx) => (idx === existsIdx ? localRow : c))
      : [...current, localRow];
  writeLocalBoard(sortByXp(nextLocal));

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('cat_profiles')
        .upsert(payload, { onConflict: 'username' })
        .select()
        .single();
      if (error) throw error;
      return { ok: true, row: data, source: 'supabase' };
    } catch (err) {
      return {
        ok: true,
        row: localRow,
        source: 'local',
        note: err instanceof Error ? err.message : 'Saved locally (Supabase unreachable).',
      };
    }
  }

  return { ok: true, row: localRow, source: 'local' };
}
