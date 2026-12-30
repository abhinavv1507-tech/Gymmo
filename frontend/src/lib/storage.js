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

// Two-phase XP curve:
// - Lv 1–4 (fast first evolution at Lv 5 to build early momentum)
// - Lv 5–9 (steady climb so Stage 3 feels earned)
// - Lv 10+ (longer progression toward Stages 4 & 5)
export function xpRequiredForNextLevel(level) {
  const lvl = Math.max(1, Math.round(Number(level) || 1));
  if (lvl <= 4) {
    return 80 + (lvl - 1) * 35; // 80, 115, 150, 185 (total 530 XP to Stage 2)
  }
  if (lvl <= 9) {
    return 280 + (lvl - 5) * 75; // 280, 355, 430, 505, 580
  }
  return 680 + (lvl - 10) * 110; // 680, 790, ... 1670 at Lv 19->20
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
      weightUnit: 'kg',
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
    workoutHistory: [],
    exerciseLogs: {},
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
      workoutHistory: Array.isArray(parsed.workoutHistory) ? parsed.workoutHistory : [],
      exerciseLogs:
        parsed.exerciseLogs && typeof parsed.exerciseLogs === 'object' ? parsed.exerciseLogs : {},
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

export function normalizeExerciseKey(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

// Parse "3 × 10", "3 sets of 12 reps", "2 x 8 each", or "15 min" into starter set count & reps.
export function parsePlannedSetsReps(setsReps) {
  const raw = String(setsReps || '').trim();
  const pairMatch = raw.match(/(\d+)\s*(?:x|×|sets?\s*of)\s*(\d+)/i);
  if (pairMatch) {
    return {
      sets: Math.min(8, Math.max(1, Number(pairMatch[1]) || 3)),
      reps: Math.min(100, Math.max(1, Number(pairMatch[2]) || 10)),
    };
  }
  const singleSet = raw.match(/(\d+)\s*sets?/i);
  if (singleSet) {
    return { sets: Math.min(8, Math.max(1, Number(singleSet[1]) || 3)), reps: 10 };
  }
  return { sets: 3, reps: 10 };
}

function addDaysIso(baseIso, deltaDays) {
  const [y, m, d] = String(baseIso).split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

// Aggregate workout history into stats, a 28-day heatmap, and 4 weekly trend buckets.
export function computeHistoryStats(workoutHistory = [], todayIso = getTodayIso()) {
  const safeList = Array.isArray(workoutHistory) ? workoutHistory : [];
  const byDate = {};
  let totalMinutes = 0;
  let totalVolume = 0;

  for (const entry of safeList) {
    if (!entry?.date) continue;
    if (!byDate[entry.date]) byDate[entry.date] = { count: 0, minutes: 0, entries: [] };
    const mins = Math.max(0, Number(entry.durationMin) || 0);
    byDate[entry.date].count += 1;
    byDate[entry.date].minutes += mins;
    byDate[entry.date].entries.push(entry);
    totalMinutes += mins;
    totalVolume += Math.max(0, Number(entry.totalVolume) || 0);
  }

  // 28-day heatmap ending today (oldest -> newest)
  const heatmap = [];
  for (let offset = 27; offset >= 0; offset -= 1) {
    const date = addDaysIso(todayIso, -offset);
    const dayData = byDate[date] || { count: 0, minutes: 0 };
    heatmap.push({
      date,
      dayNum: Number(date.slice(8, 10)),
      count: dayData.count,
      minutes: dayData.minutes,
      isToday: offset === 0,
    });
  }

  // 4 weekly buckets (W-3, W-2, Last, This wk)
  const weeklyBuckets = [];
  for (let w = 3; w >= 0; w -= 1) {
    const startOffset = w * 7 + 6;
    const endOffset = w * 7;
    let minutes = 0;
    let logs = 0;
    let activeDays = 0;
    for (let o = startOffset; o >= endOffset; o -= 1) {
      const d = addDaysIso(todayIso, -o);
      if (byDate[d]) {
        minutes += byDate[d].minutes;
        logs += byDate[d].count;
        activeDays += 1;
      }
    }
    weeklyBuckets.push({
      label: w === 0 ? 'This wk' : w === 1 ? 'Last wk' : `${w}w ago`,
      minutes: Math.round(minutes),
      logs,
      activeDays,
    });
  }

  const timeline = Object.keys(byDate)
    .sort((a, b) => (a < b ? 1 : -1))
    .map((date) => ({
      date,
      minutes: Math.round(byDate[date].minutes),
      entries: [...byDate[date].entries].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)),
    }));

  const uniqueDates = Object.keys(byDate).length;

  return {
    totalLogs: safeList.length,
    totalSessions: uniqueDates,
    totalMinutes: Math.round(totalMinutes),
    totalVolume: Math.round(totalVolume),
    heatmap,
    weeklyBuckets,
    timeline,
  };
}
