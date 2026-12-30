export const STORAGE_KEY = 'gymmo_app_state_v1';

export const GOAL_META = {
  consistency: {
    label: 'Build consistency',
    subtitle: 'Show up a few days a week without burning out.',
    krisHint: 'building consistency',
  },
  lose_fat: {
    label: 'Lose fat',
    subtitle: 'Steady sessions that keep your energy up.',
    krisHint: 'losing fat steadily',
  },
  build_muscle: {
    label: 'Build muscle',
    subtitle: 'Simple compound moves with clean form.',
    krisHint: 'building muscle',
  },
  stay_active: {
    label: 'Stay active & fit',
    subtitle: 'Feel looser, stronger, and better day to day.',
    krisHint: 'staying active and fit',
  },
};

export const STAGE_NAMES = {
  1: 'Kitten',
  2: 'Scout',
  3: 'Steady Athlete',
  4: 'Strider',
  5: 'Guardian',
};

// Every 5 levels advances the cat to the next evolution stage (capped at Stage 5).
export function getEvolutionStage(level) {
  if (level >= 20) return 5;
  if (level >= 15) return 4;
  if (level >= 10) return 3;
  if (level >= 5) return 2;
  return 1;
}

export function getNextEvolutionLevel(level) {
  const stage = getEvolutionStage(level);
  if (stage >= 5) return null;
  return stage * 5;
}

export function getPetSpritePath(level) {
  const stage = getEvolutionStage(level);
  return `/cat-images/level-${stage}.jpg`;
}

export function xpRequiredForNextLevel(level) {
  return 18 + level * 7;
}

export function getTodayIso() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function applyXpAndEvolution(pet, xpDelta, pointsDelta = 0, statDelta) {
  let nextLevel = pet.level;
  let nextXp = Math.max(0, pet.xp + xpDelta);
  let nextStats = {
    hp: pet.stats.hp + (statDelta?.hp ?? 0),
    speed: pet.stats.speed + (statDelta?.speed ?? 0),
    power: pet.stats.power + (statDelta?.power ?? 0),
  };

  let leveledUp = false;
  let evolved = false;
  let lastEvo = pet.lastEvolutionLevel;

  while (nextXp >= xpRequiredForNextLevel(nextLevel)) {
    nextXp -= xpRequiredForNextLevel(nextLevel);
    nextLevel += 1;
    leveledUp = true;

    nextStats = {
      hp: nextStats.hp + 2,
      speed: nextStats.speed + 2,
      power: nextStats.power + 2,
    };

    // Evolution rule: every 5 levels, evolve + automatically +20 to HP, Speed, Power
    if (nextLevel % 5 === 0 && nextLevel > lastEvo && nextLevel <= 20) {
      evolved = true;
      lastEvo = nextLevel;
      nextStats = {
        hp: nextStats.hp + 20,
        speed: nextStats.speed + 20,
        power: nextStats.power + 20,
      };
    }
  }

  return {
    pet: {
      ...pet,
      level: nextLevel,
      xp: nextXp,
      points: Math.max(0, pet.points + pointsDelta),
      stats: nextStats,
      lastEvolutionLevel: lastEvo,
    },
    leveledUp,
    evolved,
    newStage: getEvolutionStage(nextLevel),
    newLevel: nextLevel,
  };
}

export function createInitialState() {
  const today = getTodayIso();
  return {
    user: {
      name: '',
      goal: 'consistency',
      isBeginner: true,
      onboarded: false,
      streakDays: 0,
      minutesLoggedToday: 0,
      lastActiveDate: today,
    },
    pet: {
      name: 'Miso',
      level: 1,
      xp: 0,
      points: 75,
      stats: { hp: 10, speed: 10, power: 10 },
      hatched: false,
      lastEvolutionLevel: 1,
    },
    todayPlan: [],
    planTitle: '',
    planDate: '',
    planSource: 'local',
    inventory: [{ itemId: 'protein-treat', quantity: 1 }],
    messages: [],
    activeStreakDates: [],
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const fallback = createInitialState();
    return {
      ...fallback,
      ...parsed,
      user: { ...fallback.user, ...(parsed.user || {}) },
      pet: {
        ...fallback.pet,
        ...(parsed.pet || {}),
        stats: { ...fallback.pet.stats, ...(parsed.pet?.stats || {}) },
      },
      todayPlan: Array.isArray(parsed.todayPlan) ? parsed.todayPlan : fallback.todayPlan,
      inventory: Array.isArray(parsed.inventory) ? parsed.inventory : fallback.inventory,
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      activeStreakDates: Array.isArray(parsed.activeStreakDates) ? parsed.activeStreakDates : [],
    };
  } catch {
    return createInitialState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return createInitialState();
}

export function getEncouragementLine(userName, completedCount, totalCount) {
  const name = userName.trim() || 'friend';
  if (totalCount === 0) return `Whenever you're ready, ${name}.`;
  if (completedCount === 0) return `You got this, ${name}. One set is enough to start.`;
  if (completedCount < totalCount) return `Good pace, ${name}. ${totalCount - completedCount} left today.`;
  return `Done for today, ${name}. Rest well.`;
}

export function formatShortDate(date = new Date()) {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}
