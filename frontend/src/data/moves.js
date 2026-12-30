export const DEFAULT_UNLOCKED_MOVES = ['power_strike', 'swift_dash', 'guard'];
export const DEFAULT_EQUIPPED_MOVES = ['power_strike', 'swift_dash', 'guard'];

export const MOVES_CATALOG = [
  // Starter Moves (0 cooldown, unlocked by default)
  {
    id: 'power_strike',
    name: 'Power Strike',
    shortDesc: '1.3× PWR',
    effectSummary: '1.3× PWR damage, slight miss chance vs higher AGI.',
    cost: 0,
    cooldown: 0,
    starter: true,
  },
  {
    id: 'swift_dash',
    name: 'Swift Dash',
    shortDesc: 'Sure hit · crit',
    effectSummary: 'AGI + 0.6× PWR damage, guaranteed hit, higher crit chance.',
    cost: 0,
    cooldown: 0,
    starter: true,
  },
  {
    id: 'guard',
    name: 'Guard',
    shortDesc: '+18% HP · -50% dmg',
    effectSummary: 'Heals +18% Max HP and cuts next incoming damage by 50%.',
    cost: 0,
    cooldown: 0,
    starter: true,
  },

  // Purchasable Gym-Themed Moves
  {
    id: 'deadlift_slam',
    name: 'Deadlift Slam',
    shortDesc: '1.8× PWR · recoil',
    effectSummary: '1.8× PWR damage, user takes 10% Max HP recoil.',
    cost: 120,
    cooldown: 2,
    starter: false,
  },
  {
    id: 'preworkout_surge',
    name: 'Pre-Workout Surge',
    shortDesc: '+35% PWR & AGI',
    effectSummary: 'Buffs PWR and AGI by +35% for 2 turns.',
    cost: 100,
    cooldown: 3,
    starter: false,
  },
  {
    id: 'cardio_flurry',
    name: 'Cardio Flurry',
    shortDesc: '3× rapid hits',
    effectSummary: '3 rapid hits (0.45× AGI each), 25% crit chance per hit.',
    cost: 110,
    cooldown: 2,
    starter: false,
  },
  {
    id: 'iron_spotter',
    name: 'Iron Spotter',
    shortDesc: '-60% dmg · reflect',
    effectSummary: 'Cuts next hit by 60% and reflects 40% raw damage back.',
    cost: 90,
    cooldown: 2,
    starter: false,
  },
  {
    id: 'protein_drain',
    name: 'Protein Drain',
    shortDesc: '1.0× PWR · drain',
    effectSummary: '1.0× PWR damage and heals user for 50% of damage dealt.',
    cost: 140,
    cooldown: 2,
    starter: false,
  },
  {
    id: 'pr_roar',
    name: 'PR Roar',
    shortDesc: '0.5× PWR · -25% PWR',
    effectSummary: 'Deals 0.5× PWR damage and lowers opponent PWR by 25% for 2 turns.',
    cost: 80,
    cooldown: 2,
    starter: false,
  },
];

export function getMoveById(id) {
  return MOVES_CATALOG.find((m) => m.id === id) || MOVES_CATALOG[0];
}

export function normalizeEquippedMoves(equipped, unlocked) {
  const validUnlocked = Array.isArray(unlocked) && unlocked.length > 0
    ? unlocked.filter((id) => MOVES_CATALOG.some((m) => m.id === id))
    : [...DEFAULT_UNLOCKED_MOVES];

  const picked = [];
  for (const id of Array.isArray(equipped) ? equipped : []) {
    if (validUnlocked.includes(id) && !picked.includes(id) && picked.length < 3) {
      picked.push(id);
    }
  }
  for (const id of DEFAULT_EQUIPPED_MOVES) {
    if (picked.length >= 3) break;
    if (validUnlocked.includes(id) && !picked.includes(id)) {
      picked.push(id);
    }
  }
  for (const id of validUnlocked) {
    if (picked.length >= 3) break;
    if (!picked.includes(id)) picked.push(id);
  }
  return picked.slice(0, 3);
}

// Higher-level Arena opponents unlock 1–2 special gym moves so fights stay dynamic
export function getOpponentMoves(level) {
  const base = ['power_strike', 'swift_dash', 'guard'];
  if (level >= 8) return [...base, 'deadlift_slam', 'cardio_flurry'];
  if (level >= 6) return [...base, 'deadlift_slam', 'pr_roar'];
  if (level >= 4) return [...base, 'protein_drain', 'iron_spotter'];
  return base;
}
