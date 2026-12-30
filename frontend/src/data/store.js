export const STORE_ITEMS = [
  {
    id: 'protein-treat',
    name: 'Protein Treat',
    shortDesc: '+12 XP · +2 PWR',
    cost: 35,
    xpGain: 12,
    statBoost: { power: 2 },
    category: 'food',
  },
  {
    id: 'energy-milk',
    name: 'Energy Milk',
    shortDesc: '+10 XP · +2 SPD',
    cost: 40,
    xpGain: 10,
    statBoost: { speed: 2 },
    category: 'food',
  },
  {
    id: 'salmon-bowl',
    name: 'Salmon Bowl',
    shortDesc: '+18 XP · +3 HP',
    cost: 55,
    xpGain: 18,
    statBoost: { hp: 3 },
    category: 'food',
  },
  {
    id: 'mini-dumbbell',
    name: 'Mini Dumbbell',
    shortDesc: '+14 XP · +4 PWR',
    cost: 70,
    xpGain: 14,
    statBoost: { power: 4 },
    category: 'gear',
  },
  {
    id: 'running-wheel',
    name: 'Running Wheel',
    shortDesc: '+22 XP · +3 SPD · +2 HP',
    cost: 95,
    xpGain: 22,
    statBoost: { speed: 3, hp: 2 },
    category: 'gear',
  },
];

export function getStoreItem(id) {
  return STORE_ITEMS.find((item) => item.id === id);
}
