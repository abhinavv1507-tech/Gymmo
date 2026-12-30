import { useState } from 'react';
import { Check, Swords } from 'lucide-react';
import { MOVES_CATALOG, getMoveById } from '../data/moves.js';

export function MoveShopSection({
  coins,
  unlockedMoves,
  equippedMoves,
  onBuyMove,
  onEquipMove,
}) {
  const [selectedSlot, setSelectedSlot] = useState(0);

  return (
    <div className="space-y-4">
      {/* Active 3-Move Loadout */}
      <div className="gymmo-card rounded-[16px] p-3.5">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#B7FF00] uppercase">
            <Swords size={12} strokeWidth={1.9} />
            <span>Active Loadout (3 Moves)</span>
          </div>
          <span className="text-[10.5px] text-[#A4AEA5]">Tap slot to swap</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {equippedMoves.map((moveId, idx) => {
            const move = getMoveById(moveId);
            const active = selectedSlot === idx;
            return (
              <button
                key={`${moveId}-${idx}`}
                type="button"
                onClick={() => setSelectedSlot(idx)}
                className="rounded-[12px] px-2 py-2 text-left transition-colors cursor-pointer"
                style={{
                  background: active ? 'rgba(183,255,0,0.12)' : '#050706',
                  border: active
                    ? '1px solid #B7FF00'
                    : '1px solid rgba(255,255,255,0.09)',
                }}
              >
                <p className="text-[9.5px] font-semibold tracking-wide text-[#A4AEA5] uppercase">
                  Slot {idx + 1}
                </p>
                <p className="mt-0.5 truncate text-[12px] font-bold text-[#F4F7F2]">
                  {move.name}
                </p>
                <p className="tabular mt-0.5 text-[10px] text-[#A4AEA5]">
                  {move.cooldown > 0 ? `CD: ${move.cooldown}T` : '0 CD'}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Move Shop & Equip List */}
      <ul className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
        {MOVES_CATALOG.map((move) => {
          const isUnlocked = unlockedMoves.includes(move.id);
          const slotIndex = equippedMoves.indexOf(move.id);
          const isEquipped = slotIndex >= 0;
          const canAfford = coins >= move.cost;

          return (
            <li key={move.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="text-[14px] font-semibold text-[#F4F7F2]">{move.name}</p>
                  <span className="tabular rounded-full border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-medium text-[#A4AEA5]">
                    {move.cooldown > 0 ? `CD: ${move.cooldown}` : '0 CD'}
                  </span>
                </div>
                <p className="mt-0.5 text-[11.5px] leading-snug text-[#A4AEA5]">
                  {move.effectSummary}
                </p>
              </div>

              {!isUnlocked ? (
                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onBuyMove(move)}
                  className="pill-lime tabular shrink-0"
                >
                  {move.cost} coins
                </button>
              ) : isEquipped ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#B7FF00]/40 bg-[#B7FF00]/10 px-2.5 py-1 text-[11px] font-semibold text-[#B7FF00]">
                  <Check size={12} strokeWidth={2.3} />
                  <span>Slot {slotIndex + 1}</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onEquipMove(move.id, selectedSlot);
                    setSelectedSlot((prev) => (prev + 1) % 3);
                  }}
                  className="btn-secondary shrink-0 rounded-full px-3 py-1.5 text-[11.5px]"
                >
                  Equip S{selectedSlot + 1}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
