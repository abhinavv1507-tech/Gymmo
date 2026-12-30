import {
  DEFAULT_EQUIPPED_MOVES,
  DEFAULT_UNLOCKED_MOVES,
  normalizeEquippedMoves,
} from '../data/moves.js';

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

export function getPetSpritePath(level, isSad = false) {
  if (isSad) return '/cat-images/sad.jpg';
  const stage = getEvolutionStage(level);
  return `/cat-images/level-${stage}.jpg`;
}

// Compute whole calendar days between two YYYY-MM-DD strings (timezone-safe).
export function daysBetweenIso(fromIso, toIso) {
  if (!fromIso || !toIso) return 0;
  const [fy, fm, fd] = String(fromIso).split('-').map(Number);
  const [ty, tm, td] = String(toIso).split('-').map(Number);
  if (!fy || !fm || !fd || !ty || !tm || !td) return 0;
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((toUtc - fromUtc) / 86400000);
}

// Daily login streak multiplier: Day 1 = 1.0×, +0.1× per consecutive day, capped at 2.0×.
export function getStreakMultiplier(loginStreak) {
  const days = Math.max(1, Math.round(Number(loginStreak) || 1));
  return Math.min(2, Number((1 + Math.min(days - 1, 10) * 0.1).toFixed(1)));
}

// Evaluate daily visit ("login") streak and detect 2+ missed days for sad cat mode.
export function evaluateLoginStreak(user, todayIso = getTodayIso()) {
  if (!user?.onboarded) return { user, changed: false, streakEvent: null };
  const lastDate = user.lastLoginDate || user.lastActiveDate || todayIso;
  const currentStreak = Math.max(1, Number(user.loginStreak) || 1);
  const diff = daysBetweenIso(lastDate, todayIso);

  if (diff <= 0) {
    if (!user.lastLoginDate || !user.loginStreak) {
      return {
        user: {
          ...user,
          lastLoginDate: todayIso,
          loginStreak: currentStreak,
          missedDays: user.missedDays || 0,
          sadActive: Boolean(user.sadActive),
        },
        changed: true,
        streakEvent: null,
      };
    }
    return { user, changed: false, streakEvent: null };
  }

  if (diff === 1) {
    const nextStreak = currentStreak + 1;
    return {
      user: {
        ...user,
        lastLoginDate: todayIso,
        loginStreak: nextStreak,
        streakDays: nextStreak,
        missedDays: 0,
        sadActive: false,
      },
      changed: true,
      streakEvent: { type: 'extended', streak: nextStreak, multiplier: getStreakMultiplier(nextStreak) },
    };
  }

  // diff >= 2 means at least 1 full calendar day was skipped.
  const missedDays = diff - 1;
  const isSad = missedDays >= 2;
  return {
    user: {
      ...user,
      lastLoginDate: todayIso,
      loginStreak: 1,
      streakDays: 1,
      missedDays,
      sadActive: isSad,
    },
    changed: true,
    streakEvent: { type: isSad ? 'sad' : 'reset', missedDays },
  };
}

// Total XP threshold per level step (simple and rewarding with workouts + Arena wins)
export function xpRequiredForNextLevel(level) {
  return 60 + (Math.max(1, level) - 1) * 25;
}

export function getTodayIso() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function applyXpAndEvolution(pet, xpDelta, coinsDelta = 0, statDelta, winsDelta = 0) {
  let nextLevel = pet.level || 1;
  let nextXp = Math.max(0, (pet.xp || 0) + xpDelta);
  let nextTotalXp = Math.max(0, (pet.totalXp ?? pet.xp ?? 0) + xpDelta);

  const baseHp = pet.stats?.hp ?? 100;
  const baseAgi = pet.stats?.agility ?? pet.stats?.speed ?? 15;
  const basePwr = pet.stats?.power ?? 15;

  let nextStats = {
    hp: baseHp + (statDelta?.hp ?? 0),
    agility: baseAgi + (statDelta?.agility ?? statDelta?.speed ?? 0),
    power: basePwr + (statDelta?.power ?? 0),
  };

  let leveledUp = false;
  let evolved = false;
  let lastEvo = pet.lastEvolutionLevel || 1;

  while (nextXp >= xpRequiredForNextLevel(nextLevel)) {
    nextXp -= xpRequiredForNextLevel(nextLevel);
    nextLevel += 1;
    leveledUp = true;

    nextStats = {
      hp: nextStats.hp + 4,
      agility: nextStats.agility + 2,
      power: nextStats.power + 2,
    };

    // Evolution rule: every 5 levels, evolve + automatically +20 to HP, Agility, Power
    if (nextLevel % 5 === 0 && nextLevel > lastEvo && nextLevel <= 20) {
      evolved = true;
      lastEvo = nextLevel;
      nextStats = {
        hp: nextStats.hp + 20,
        agility: nextStats.agility + 20,
        power: nextStats.power + 20,
      };
    }
  }

  const nextCoins = Math.max(0, (pet.coins ?? pet.points ?? 0) + coinsDelta);

  return {
    pet: {
      ...pet,
      level: nextLevel,
      xp: nextXp,
      totalXp: nextTotalXp,
      coins: nextCoins,
      points: nextCoins, // keep alias synced for safety
      wins: Math.max(0, (pet.wins || 0) + winsDelta),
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
      loginStreak: 1,
      lastLoginDate: today,
      missedDays: 0,
      sadActive: false,
      minutesLoggedToday: 0,
      lastActiveDate: today,
      daysPerWeek: 4,
      arenaUsername: '',
      syncedToSupabase: false,
    },
    pet: {
      name: 'Miso',
      level: 1,
      xp: 0,
      totalXp: 0,
      coins: 95,
      points: 95,
      wins: 0,
      stats: { hp: 100, agility: 15, power: 15 },
      hatched: false,
      lastEvolutionLevel: 1,
    },
    weeklyPlan: [],
    activeDayIndex: 0,
    todayPlan: [],
    planTitle: '',
    planDate: '',
    planSource: 'local',
    inventory: [{ itemId: 'bone-broth', quantity: 1 }],
    unlockedMoves: [...DEFAULT_UNLOCKED_MOVES],
    equippedMoves: [...DEFAULT_EQUIPPED_MOVES],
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

    // Seamless migration from older speed/points fields to agility/coins/hp:100
    const rawStats = parsed.pet?.stats || {};
    const migratedHp = rawStats.hp && rawStats.hp >= 60 ? rawStats.hp : 100;
    const migratedAgi = rawStats.agility ?? rawStats.speed ?? 15;
    const migratedPwr = rawStats.power ?? 15;
    const migratedCoins = parsed.pet?.coins ?? parsed.pet?.points ?? 95;
    const migratedTotalXp = parsed.pet?.totalXp ?? parsed.pet?.xp ?? 0;

    return {
      ...fallback,
      ...parsed,
      user: { ...fallback.user, ...(parsed.user || {}) },
      pet: {
        ...fallback.pet,
        ...(parsed.pet || {}),
        coins: migratedCoins,
        points: migratedCoins,
        totalXp: migratedTotalXp,
        wins: parsed.pet?.wins ?? 0,
        stats: {
          hp: migratedHp,
          agility: migratedAgi,
          power: migratedPwr,
        },
      },
      weeklyPlan: Array.isArray(parsed.weeklyPlan) ? parsed.weeklyPlan : [],
      activeDayIndex: typeof parsed.activeDayIndex === 'number' ? parsed.activeDayIndex : 0,
      todayPlan: Array.isArray(parsed.todayPlan) ? parsed.todayPlan : fallback.todayPlan,
      inventory: Array.isArray(parsed.inventory) ? parsed.inventory : fallback.inventory,
      unlockedMoves: Array.isArray(parsed.unlockedMoves) && parsed.unlockedMoves.length
        ? Array.from(new Set([...DEFAULT_UNLOCKED_MOVES, ...parsed.unlockedMoves]))
        : [...DEFAULT_UNLOCKED_MOVES],
      equippedMoves: normalizeEquippedMoves(
        parsed.equippedMoves,
        Array.isArray(parsed.unlockedMoves) && parsed.unlockedMoves.length
          ? Array.from(new Set([...DEFAULT_UNLOCKED_MOVES, ...parsed.unlockedMoves]))
          : [...DEFAULT_UNLOCKED_MOVES],
      ),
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

export function getEncouragementLine(userName, completedCount, totalCount, isSad = false, missedDays = 0) {
  const name = (userName || '').trim() || 'friend';
  if (isSad) {
    return missedDays >= 2
      ? `Missed me, ${name}? Away ${missedDays} days.`
      : `Missed me, ${name}?`;
  }
  if (totalCount === 0) return 'One set is enough to start.';
  if (completedCount === 0) return `You got this, ${name}. Start light.`;
  if (completedCount < totalCount) return `${totalCount - completedCount} left today, ${name}.`;
  return `Done for today, ${name}. Rest well.`;
}

export function formatShortDate(date = new Date()) {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}
