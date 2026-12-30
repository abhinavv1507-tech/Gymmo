export const STORE_ITEMS = [
  // HP Foods
  {
    id: 'salmon-bowl',
    name: 'Salmon Bowl',
    shortDesc: '+15 Max HP',
    cost: 45,
    xpGain: 12,
    statBoost: { hp: 15 },
    category: 'hp',
    groupLabel: 'HP',
  },
  {
    id: 'bone-broth',
    name: 'Bone Broth',
    shortDesc: '+8 Max HP',
    cost: 28,
    xpGain: 8,
    statBoost: { hp: 8 },
    category: 'hp',
    groupLabel: 'HP',
  },
  // Agility Foods
  {
    id: 'matcha-milk',
    name: 'Matcha Milk',
    shortDesc: '+5 Agility',
    cost: 42,
    xpGain: 10,
    statBoost: { agility: 5 },
    category: 'agility',
    groupLabel: 'AGI',
  },
  {
    id: 'berry-boost',
    name: 'Berry Boost',
    shortDesc: '+3 Agility',
    cost: 26,
    xpGain: 7,
    statBoost: { agility: 3 },
    category: 'agility',
    groupLabel: 'AGI',
  },
  // Power Foods
  {
    id: 'protein-shake',
    name: 'Protein Shake',
    shortDesc: '+5 Power',
    cost: 42,
    xpGain: 10,
    statBoost: { power: 5 },
    category: 'power',
    groupLabel: 'PWR',
  },
  {
    id: 'chicken-rice',
    name: 'Chicken & Rice',
    shortDesc: '+3 Power',
    cost: 26,
    xpGain: 7,
    statBoost: { power: 3 },
    category: 'power',
    groupLabel: 'PWR',
  },
];

export function getStoreItem(id) {
  return STORE_ITEMS.find((item) => item.id === id);
}
