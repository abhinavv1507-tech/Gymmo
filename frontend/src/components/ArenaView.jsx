import { useEffect, useState } from 'react';
import { RefreshCw, Trophy, X } from 'lucide-react';
import { getEvolutionStage, getPetSpritePath } from '../lib/storage.js';
import { fetchLeaderboard, isSupabaseConfigured, upsertCatProfile } from '../lib/supabase.js';

export function ArenaView({
  user,
  pet,
  onOpenMoveShop,
  onSyncSuccess,
  onStartBattle,
}) {
  const [rows, setRows] = useState([]);
  const [source, setSource] = useState('local');
  const [loading, setLoading] = useState(true);
  const [syncOpen, setSyncOpen] = useState(false);
  const [usernameInput, setUsernameInput] = useState(user.arenaUsername || '');
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState('');
  const [syncNote, setSyncNote] = useState('');

  async function loadBoard() {
    setLoading(true);
    const result = await fetchLeaderboard();
    setRows(result.rows);
    setSource(result.source);
    setLoading(false);
  }

  useEffect(() => {
    loadBoard();
  }, [user.arenaUsername, pet.totalXp, pet.wins]);

  async function handleSyncSubmit(e) {
    e.preventDefault();
    const cleaned = usernameInput.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (cleaned.length < 3) {
      setSyncError('Use at least 3 characters (letters, numbers, or underscore).');
      return;
    }

    setSyncError('');
    setSyncNote('');
    setSyncing(true);
    try {
      const res = await upsertCatProfile({
        username: cleaned,
        cat_name: pet.name,
        level: pet.level,
        hp: pet.stats.hp,
        agility: pet.stats.agility,
        power: pet.stats.power,
        xp: pet.totalXp ?? pet.xp ?? 0,
        wins: pet.wins || 0,
      });

      if (!res.ok) {
        setSyncError(res.error || 'Could not sync profile.');
        return;
      }

      onSyncSuccess(cleaned, res.source === 'supabase');
      setSyncNote(
        res.source === 'supabase'
          ? `Synced @${cleaned} to Supabase.`
          : `Saved @${cleaned} locally.`,
      );
      setSyncOpen(false);
      await loadBoard();
    } finally {
      setSyncing(false);
    }
  }

  const supabaseReady = isSupabaseConfigured();

  return (
    <div className="scroll-area flex-1 px-5 pt-5 pb-28">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-[32px] font-bold leading-[1.06] tracking-[-0.03em] text-[#F4F7F2]">
            Arena
          </h1>
          <p className="tabular mt-1 text-[12px] text-[#A4AEA5]">
            Ranked by XP · {rows.length} {rows.length === 1 ? 'contender' : 'contenders'}
            {source === 'supabase' ? ' · Live' : supabaseReady ? ' · Local fallback' : ' · Local'}
          </p>
        </div>
        <button
          type="button"
          onClick={loadBoard}
          aria-label="Refresh leaderboard"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-[#0E1410] text-[#A4AEA5] hover:text-[#F4F7F2] transition-colors cursor-pointer"
        >
          <RefreshCw size={15} strokeWidth={1.75} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Sync Card */}
      <div className="gymmo-card mt-4 p-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="pet-sprite-wrap h-11 w-11 shrink-0 rounded-[12px] bg-[#050706]/60">
              <img
                src={getPetSpritePath(pet.level)}
                alt={pet.name}
                className="pet-sprite-img scale-[1.4]"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[14px] font-bold text-[#F4F7F2]">
                {pet.name}
                {user.arenaUsername ? (
                  <span className="ml-1.5 text-[11px] font-medium text-[#A4AEA5]">
                    @{user.arenaUsername}
                  </span>
                ) : null}
              </p>
              <p className="tabular text-[11px] text-[#A4AEA5]">
                Lv {pet.level} · {pet.wins || 0} {pet.wins === 1 ? 'win' : 'wins'} ·{' '}
                {pet.totalXp ?? pet.xp ?? 0} XP
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenMoveShop}
              className="btn-secondary rounded-full px-3 py-1.5 text-[11.5px]"
            >
              Moves
            </button>
            <button
              type="button"
              onClick={() => setSyncOpen((o) => !o)}
              className="pill-lime shrink-0"
            >
              {user.arenaUsername ? 'Sync' : 'Sync'}
            </button>
          </div>
        </div>

        {syncNote && (
          <p className="mt-2.5 text-[11px] font-medium text-[#B7FF00]">{syncNote}</p>
        )}

        {syncOpen && (
          <form onSubmit={handleSyncSubmit} className="mt-3.5 border-t border-white/[0.08] pt-3.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="arena-username"
                className="text-[11px] font-semibold tracking-wide text-[#A4AEA5] uppercase"
              >
                Pick unique username
              </label>
              <button
                type="button"
                onClick={() => setSyncOpen(false)}
                className="text-[#A4AEA5] hover:text-[#F4F7F2] cursor-pointer"
                aria-label="Close sync form"
              >
                <X size={14} strokeWidth={1.75} />
              </button>
            </div>
            <div className="mt-2 flex gap-2">
              <input
                id="arena-username"
                type="text"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="maya_lifts"
                maxLength={20}
                autoComplete="off"
                className="min-w-0 flex-1 rounded-[12px] border border-white/[0.1] bg-[#050706]/80 px-3 py-2 text-[13px] font-medium text-[#F4F7F2] placeholder:text-[#A4AEA5]/50 outline-none focus:border-[#B7FF00]/60"
              />
              <button
                type="submit"
                disabled={syncing}
                className="pill-lime shrink-0 px-4 py-2 text-[12px]"
              >
                {syncing ? 'Saving...' : 'Sync to Leaderboard'}
              </button>
            </div>
            {syncError && <p className="mt-1.5 text-[11px] text-[#ffb4ab]">{syncError}</p>}
          </form>
        )}
      </div>

      {/* Leaderboard List */}
      <section className="mt-5">
        <div className="mb-2.5 flex items-center gap-1.5 text-[12px] font-semibold tracking-wide text-[#A4AEA5] uppercase">
          <Trophy size={13} strokeWidth={1.75} className="text-[#B7FF00]" />
          <span>Leaderboard</span>
        </div>

        <div className="gymmo-card overflow-hidden rounded-[18px]">
          {loading && rows.length === 0 ? (
            <div className="p-6 text-center text-[13px] text-[#A4AEA5]">Loading contenders...</div>
          ) : (
            <div className="divide-y divide-white/[0.08]">
              {rows.map((row, idx) => {
                const isSelf =
                  user.arenaUsername && row.username.toLowerCase() === user.arenaUsername.toLowerCase();
                const stage = getEvolutionStage(row.level || 1);
                return (
                  <div
                    key={row.username}
                    className="flex items-center justify-between gap-3 px-3.5 py-3"
                    style={{
                      background: isSelf ? 'rgba(183, 255, 0, 0.04)' : 'transparent',
                    }}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="tabular w-6 shrink-0 text-[12px] font-bold"
                        style={{ color: idx === 0 ? '#B7FF00' : '#A4AEA5' }}
                      >
                        #{idx + 1}
                      </span>

                      <div className="pet-sprite-wrap h-10 w-10 shrink-0 overflow-hidden rounded-[10px] border border-white/[0.07] bg-[#050706]/70">
                        <img
                          src={getPetSpritePath(row.level || 1)}
                          alt={`${row.cat_name} stage ${stage}`}
                          className="pet-sprite-img scale-[1.45]"
                        />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-bold text-[#F4F7F2]">
                          {row.cat_name}{' '}
                          <span className="text-[11px] font-medium text-[#A4AEA5]">
                            @{row.username}
                          </span>
                        </p>
                        <p className="tabular text-[11px] text-[#A4AEA5]">
                          Lv {row.level} · {row.wins} {row.wins === 1 ? 'win' : 'wins'} · {row.xp} XP
                        </p>
                      </div>
                    </div>

                    {isSelf ? (
                      <span className="shrink-0 rounded-full border border-[#B7FF00]/35 px-2.5 py-1 text-[10.5px] font-semibold text-[#B7FF00]">
                        You
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onStartBattle(row)}
                        className="pill-lime shrink-0"
                      >
                        Battle
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
