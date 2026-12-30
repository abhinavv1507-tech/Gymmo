import { useEffect, useRef, useState } from 'react';
import { Heart, ShoppingBag, PackageCheck, Swords } from 'lucide-react';
import {
  STAGE_NAMES,
  getEvolutionStage,
  getNextEvolutionLevel,
  getPetSpritePath,
  xpRequiredForNextLevel,
} from '../lib/storage.js';
import { STORE_ITEMS, getStoreItem } from '../data/store.js';
import { MoveShopSection } from './MoveShopSection.jsx';

const FOOD_GROUPS = [
  { key: 'hp', title: 'HP Foods' },
  { key: 'agility', title: 'Agility Foods' },
  { key: 'power', title: 'Power Foods' },
];

const PET_REACTION_FRAMES = [
  '/cat-images/pet-happy.jpg',
  '/cat-images/pet-purr.jpg',
  '/cat-images/pet-happy.jpg',
];

const PET_FLOAT_POOL = [
  { label: 'purrr', isHeart: false },
  { label: '', isHeart: true },
  { label: 'happy', isHeart: false },
  { label: 'mrrp', isHeart: false },
  { label: 'cozy', isHeart: false },
];

export function PetView({
  user,
  pet,
  inventory,
  unlockedMoves,
  equippedMoves,
  initialSubTab = 'store',
  onBuyItem,
  onUseItem,
  onBuyMove,
  onEquipMove,
  onCheerUp,
}) {
  const [subTab, setSubTab] = useState(initialSubTab);
  const [petAnim, setPetAnim] = useState('');
  const [reactionFrame, setReactionFrame] = useState(null);
  const [moodNote, setMoodNote] = useState(null);
  const [floaters, setFloaters] = useState([]);
  const [evolveBanner, setEvolveBanner] = useState(null);

  const frameTimersRef = useRef([]);
  const floaterIndexRef = useRef(0);

  const stage = getEvolutionStage(pet.level);
  const stageName = STAGE_NAMES[stage] || 'Companion';
  const isSad = Boolean(user?.sadActive);
  const missedDays = Number(user?.missedDays) || 0;

  useEffect(() => {
    // Preload petting reaction frames so swaps are instant with no flicker
    if (typeof Image !== 'undefined') {
      ['/cat-images/pet-happy.jpg', '/cat-images/pet-purr.jpg'].forEach((src) => {
        const img = new Image();
        img.src = src;
      });
    }
    return () => {
      frameTimersRef.current.forEach((id) => window.clearTimeout(id));
      frameTimersRef.current = [];
    };
  }, []);

  function clearFrameTimers() {
    frameTimersRef.current.forEach((id) => window.clearTimeout(id));
    frameTimersRef.current = [];
  }
  const nextEvoLevel = getNextEvolutionLevel(pet.level);
  const xpNeeded = xpRequiredForNextLevel(pet.level);
  const xpPct = Math.min(100, Math.round((pet.xp / Math.max(1, xpNeeded)) * 100));
  const totalInvCount = inventory.reduce((sum, i) => sum + i.quantity, 0);
  const coins = pet.coins ?? pet.points ?? 0;

  function pushFloater(label, isHeart = false) {
    const id = Date.now() + Math.random();
    const offsetX = Math.round((Math.random() - 0.5) * 86);
    setFloaters((prev) => [...prev, { id, label, isHeart, offsetX }]);
    window.setTimeout(() => {
      setFloaters((prev) => prev.filter((f) => f.id !== id));
    }, 980);
  }

  // Emotional bonding ONLY — explicitly does NOT change XP, stats, or coins.
  function handlePetMe() {
    if (isSad && onCheerUp) onCheerUp();
    clearFrameTimers();
    setPetAnim('');
    window.requestAnimationFrame(() => setPetAnim('anim-pet-purr'));

    // Multi-frame hand-drawn expression cycle for Stage 1 Kitten
    if (stage === 1) {
      setReactionFrame(PET_REACTION_FRAMES[0]);
      const t1 = window.setTimeout(() => setReactionFrame(PET_REACTION_FRAMES[1]), 340);
      const t2 = window.setTimeout(() => setReactionFrame(PET_REACTION_FRAMES[2]), 760);
      const t3 = window.setTimeout(() => setReactionFrame(null), 1180);
      frameTimersRef.current = [t1, t2, t3];
    }

    const pick = PET_FLOAT_POOL[floaterIndexRef.current % PET_FLOAT_POOL.length];
    floaterIndexRef.current += 1;
    pushFloater(pick.label, pick.isHeart);

    const purrs = isSad
      ? [`${pet.name} perks up! Glad you're back.`]
      : [
          `${pet.name} leans into your hand and purrs.`,
          `${pet.name} squints happily. Feels good.`,
          `${pet.name} tilts in for another scratch.`,
        ];
    setMoodNote(purrs[Math.floor(Math.random() * purrs.length)]);
  }

  function handleFeedItem(item) {
    const result = onUseItem(item);
    setPetAnim('');
    window.requestAnimationFrame(() =>
      setPetAnim(result.evolved ? 'anim-evolve-pulse' : 'anim-feed-bounce'),
    );

    const boosts = [];
    if (item.statBoost.hp) boosts.push(`+${item.statBoost.hp} HP`);
    if (item.statBoost.agility) boosts.push(`+${item.statBoost.agility} AGI`);
    if (item.statBoost.power) boosts.push(`+${item.statBoost.power} PWR`);
    if (item.xpGain) boosts.push(`+${item.xpGain} XP`);
    pushFloater(boosts.join(' · '));
    pushFloater('', true);
    setMoodNote(`${pet.name} loved the ${item.name}.`);

    if (result.evolved) {
      setEvolveBanner({ stage: result.newStage, level: result.newLevel });
    }
  }

  return (
    <div className="scroll-area flex-1 px-5 pt-5 pb-28">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-medium text-[#A4AEA5]">Companion</span>
        <span className="tabular rounded-full border border-white/[0.1] bg-[#0E1410] px-3 py-1 text-[12px] font-semibold text-[#B7FF00]">
          {coins} coins
        </span>
      </div>

      <div className="mt-2">
        <h1 className="text-[34px] font-bold leading-[1.06] tracking-[-0.03em] text-[#F4F7F2]">
          {pet.name}
        </h1>
        <p className="tabular mt-1 text-[13px] text-[#A4AEA5]">
          Level {pet.level} · {stageName} (Stage {stage} of 5) · {pet.wins || 0}{' '}
          {pet.wins === 1 ? 'win' : 'wins'}
        </p>
      </div>

      <div className="relative my-2 flex flex-col items-center">
        <button
          type="button"
          onClick={handlePetMe}
          aria-label={`Tap ${pet.name} to pet`}
          className={`pet-sprite-wrap h-56 w-56 cursor-pointer transition-transform duration-150 active:scale-[0.95] focus:outline-none ${petAnim}`}
        >
          <img
            src={reactionFrame || getPetSpritePath(pet.level, isSad)}
            alt={isSad ? `${pet.name} missed you` : `${pet.name} stage ${stage} ${stageName}`}
            className="pet-sprite-img scale-[1.32] pointer-events-none select-none"
          />
        </button>

        <div className="pointer-events-none absolute top-4 inset-x-0 flex justify-center">
          {floaters.map((f) => (
            <div
              key={f.id}
              style={{ marginLeft: `${f.offsetX || 0}px` }}
              className="anim-float-up absolute flex items-center gap-1 rounded-full border border-[#B7FF00]/25 bg-[#0E1410]/92 px-3 py-1 text-[12px] font-bold text-[#B7FF00]"
            >
              {f.isHeart ? (
                <Heart size={14} strokeWidth={2} className="fill-[#B7FF00] text-[#B7FF00]" />
              ) : (
                <span className="tabular">{f.label}</span>
              )}
            </div>
          ))}
        </div>

        <p className="mt-1 text-center text-[12px] font-medium text-[#F4F7F2]/85">
          {moodNote || (isSad ? `Tap ${pet.name} to cheer up` : `Tap ${pet.name} to pet`)}
        </p>
        <p className="mt-0.5 text-center text-[11px] text-[#A4AEA5]">
          {isSad
            ? `Missed me? Away ${missedDays} days`
            : 'Bonding only · no XP, stats, or coins added'}
        </p>
      </div>

      <div className="gymmo-card mt-4 p-4">
        <div className="flex items-center justify-between gap-2 text-[12px]">
          <span className="font-semibold text-[#F4F7F2]">
            {nextEvoLevel
              ? `Evolves at Level ${nextEvoLevel} (+20 all stats)`
              : 'Max evolution reached'}
          </span>
          <span className="tabular text-[#A4AEA5]">
            {pet.xp} / {xpNeeded} XP
          </span>
        </div>
        <div className="mt-2 h-[4px] w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-[#B7FF00] transition-all duration-300"
            style={{ width: `${xpPct}%` }}
          />
        </div>

        <div className="mt-4 flex divide-x divide-white/[0.08] border-t border-white/[0.08] pt-3">
          <div className="flex-1 pr-2">
            <p className="text-[11px] text-[#A4AEA5]">HP</p>
            <p className="tabular text-[18px] font-bold text-[#F4F7F2]">{pet.stats.hp}</p>
          </div>
          <div className="flex-1 px-3">
            <p className="text-[11px] text-[#A4AEA5]">Agility</p>
            <p className="tabular text-[18px] font-bold text-[#F4F7F2]">
              {pet.stats.agility ?? pet.stats.speed ?? 15}
            </p>
          </div>
          <div className="flex-1 pl-3">
            <p className="text-[11px] text-[#A4AEA5]">Power</p>
            <p className="tabular text-[18px] font-bold text-[#F4F7F2]">{pet.stats.power}</p>
          </div>
        </div>
      </div>

      {/* 3-Tab Segmented Switch: Food Store / Moves / Inventory */}
      <div className="mt-6 flex items-center gap-1 rounded-[14px] border border-white/[0.09] bg-[#0E1410] p-1">
        <button
          type="button"
          onClick={() => setSubTab('store')}
          className="flex flex-1 items-center justify-center gap-1 rounded-[10px] py-2 text-[12px] font-semibold transition-colors cursor-pointer"
          style={{
            background: subTab === 'store' ? '#151F16' : 'transparent',
            color: subTab === 'store' ? '#B7FF00' : '#A4AEA5',
          }}
        >
          <ShoppingBag size={13} strokeWidth={1.75} />
          <span>Food</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('moves')}
          className="flex flex-1 items-center justify-center gap-1 rounded-[10px] py-2 text-[12px] font-semibold transition-colors cursor-pointer"
          style={{
            background: subTab === 'moves' ? '#151F16' : 'transparent',
            color: subTab === 'moves' ? '#B7FF00' : '#A4AEA5',
          }}
        >
          <Swords size={13} strokeWidth={1.75} />
          <span>Moves</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('inventory')}
          className="flex flex-1 items-center justify-center gap-1 rounded-[10px] py-2 text-[12px] font-semibold transition-colors cursor-pointer"
          style={{
            background: subTab === 'inventory' ? '#151F16' : 'transparent',
            color: subTab === 'inventory' ? '#B7FF00' : '#A4AEA5',
          }}
        >
          <PackageCheck size={13} strokeWidth={1.75} />
          <span className="tabular">Bag ({totalInvCount})</span>
        </button>
      </div>

      {subTab === 'store' ? (
        <div className="mt-4 space-y-5">
          {FOOD_GROUPS.map(({ key, title }) => {
            const groupItems = STORE_ITEMS.filter((i) => i.category === key);
            return (
              <div key={key}>
                <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-[#A4AEA5] uppercase">
                  {title}
                </p>
                <ul className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                  {groupItems.map((item) => {
                    const canAfford = coins >= item.cost;
                    return (
                      <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0">
                          <p className="text-[14px] font-semibold text-[#F4F7F2]">{item.name}</p>
                          <p className="tabular mt-0.5 text-[12px] text-[#A4AEA5]">
                            {item.shortDesc} · +{item.xpGain} XP
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onBuyItem(item)}
                          className="pill-lime tabular shrink-0"
                        >
                          {item.cost} coins
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      ) : subTab === 'moves' ? (
        <div className="mt-4">
          <MoveShopSection
            coins={coins}
            unlockedMoves={unlockedMoves}
            equippedMoves={equippedMoves}
            onBuyMove={onBuyMove}
            onEquipMove={onEquipMove}
          />
        </div>
      ) : inventory.length === 0 ? (
        <div className="mt-3 border-t border-white/[0.08] py-7">
          <p className="text-[13px] text-[#A4AEA5]">
            Your bag is empty. Check off workouts or win Arena battles to earn coins.
          </p>
        </div>
      ) : (
        <ul className="mt-3 divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {inventory.map(({ itemId, quantity }) => {
            const item = getStoreItem(itemId);
            if (!item) return null;
            return (
              <li key={itemId} className="flex items-center justify-between gap-3 py-3.5">
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-[#F4F7F2]">
                    {item.name}{' '}
                    <span className="tabular text-[12px] font-medium text-[#A4AEA5]">
                      ×{quantity}
                    </span>
                  </p>
                  <p className="tabular mt-0.5 text-[12px] text-[#A4AEA5]">
                    {item.shortDesc} · +{item.xpGain} XP
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleFeedItem(item)}
                  className="pill-lime shrink-0"
                >
                  Feed
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {evolveBanner && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050706]/88 px-6 min-[520px]:absolute min-[520px]:rounded-[36px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="gymmo-card w-full max-w-[340px] p-6 text-center anim-evolve-pulse">
            <p className="text-[11px] font-semibold tracking-wider text-[#B7FF00] uppercase">
              Evolution · Stage {evolveBanner.stage} of 5
            </p>
            <div className="pet-sprite-wrap mx-auto mt-3 h-44 w-44">
              <img
                src={getPetSpritePath(evolveBanner.level)}
                alt={`${pet.name} evolved`}
                className="pet-sprite-img"
              />
            </div>
            <h2 className="mt-2 text-[24px] font-bold text-[#F4F7F2]">
              {pet.name} evolved
            </h2>
            <p className="tabular mt-1.5 text-[13px] text-[#A4AEA5]">
              +20 HP · +20 Agility · +20 Power
            </p>
            <button
              type="button"
              onClick={() => setEvolveBanner(null)}
              className="btn-lime mt-5"
            >
              Keep going
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
