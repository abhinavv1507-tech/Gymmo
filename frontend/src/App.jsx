import { useEffect, useRef, useState } from 'react';
import {
  applyXpAndEvolution,
  evaluateLoginStreak,
  getStreakMultiplier,
  getTodayIso,
  loadState,
  normalizeExerciseKey,
  resetState,
  saveState,
} from './lib/storage.js';
import { createWelcomeMessage } from './data/kris.js';
import {
  chatWithKrisGemini,
  generateWeeklyPlanWithGemini,
  warmupBackend,
} from './lib/gemini.js';
import { BUILTIN_EXERCISES, findExerciseMatch, loadExerciseDataset } from './data/exercises.js';
import {
  DEFAULT_EQUIPPED_MOVES,
  DEFAULT_UNLOCKED_MOVES,
  normalizeEquippedMoves,
} from './data/moves.js';
import { fetchOpponentProfile, upsertCatProfile } from './lib/supabase.js';
import { OnboardingView } from './components/OnboardingView.jsx';
import { DashboardView } from './components/DashboardView.jsx';
import { KrisView } from './components/KrisView.jsx';
import { ExercisesView } from './components/ExercisesView.jsx';
import { PetView } from './components/PetView.jsx';
import { ArenaView } from './components/ArenaView.jsx';
import { ArenaBattle } from './components/ArenaBattle.jsx';
import { ExerciseDetailModal } from './components/ExerciseDetailModal.jsx';
import { HistoryModal } from './components/HistoryModal.jsx';
import { BottomNav } from './components/BottomNav.jsx';

function hydrateWeeklyDays(rawDays) {
  const stamp = Date.now();
  return (rawDays || []).map((day, dIdx) => ({
    ...day,
    dayNumber: day.dayNumber || dIdx + 1,
    dayLabel: day.dayLabel || `Day ${dIdx + 1}`,
    exercises: (day.exercises || []).map((item, eIdx) => ({
      ...item,
      id: `wk-${stamp}-${dIdx}-${eIdx}`,
      completed: false,
    })),
  }));
}

export default function App() {
  const [state, setState] = useState(() => loadState());
  const [activeTab, setActiveTab] = useState('dashboard');
  const [exercises, setExercises] = useState(BUILTIN_EXERCISES);
  const [sourceLabel, setSourceLabel] = useState('free-exercise-db starter set');
  const [loadingExercises, setLoadingExercises] = useState(true);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [selectedPlanItem, setSelectedPlanItem] = useState(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [activeOpponent, setActiveOpponent] = useState(null);
  const [petInitialTab, setPetInitialTab] = useState('store');
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [krisSending, setKrisSending] = useState(false);
  const [toast, setToast] = useState(null);

  const pendingPlanRef = useRef(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  // Wake up Render free-tier backend immediately on app open so Gemini is warm
  // before the user finishes onboarding or messages Kris.
  useEffect(() => {
    warmupBackend();
  }, []);

  // Proportionally scale the 420x860 phone frame on desktop/laptop viewports
  // so 100% browser zoom shows the full phone silhouette without clipping.
  useEffect(() => {
    function updatePhoneScale() {
      if (window.innerWidth < 520) {
        document.documentElement.style.setProperty('--phone-scale', '1');
        return;
      }
      const scaleH = (window.innerHeight - 28) / 860;
      const scaleW = (window.innerWidth - 28) / 420;
      const next = Math.min(1, Math.max(0.45, Math.min(scaleH, scaleW)));
      document.documentElement.style.setProperty('--phone-scale', String(next));
    }
    updatePhoneScale();
    window.addEventListener('resize', updatePhoneScale);
    return () => window.removeEventListener('resize', updatePhoneScale);
  }, []);

  // Evaluate daily login streak once on app open (multiplies XP & coins, triggers sad cat after 2+ missed days)
  useEffect(() => {
    if (!state.user.onboarded) return;
    const { user: nextUser, changed, streakEvent } = evaluateLoginStreak(state.user);
    if (!changed) return;
    setState((prev) => ({
      ...prev,
      user: nextUser,
    }));
    if (streakEvent?.type === 'extended') {
      showToast(`Day ${streakEvent.streak} streak · ${streakEvent.multiplier}× rewards`);
    } else if (streakEvent?.type === 'sad') {
      showToast(`${state.pet.name} missed you (${streakEvent.missedDays} days away)`);
    }
  }, [state.user.onboarded]);

  useEffect(() => {
    let mounted = true;
    loadExerciseDataset().then(({ items, sourceLabel: label }) => {
      if (!mounted) return;
      setExercises(items);
      setSourceLabel(label);
      setLoadingExercises(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  function showToast(msg) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  }

  function syncPetIfLinked(nextPet, username) {
    if (!username) return;
    upsertCatProfile({
      username,
      cat_name: nextPet.name,
      level: nextPet.level,
      hp: nextPet.stats.hp,
      agility: nextPet.stats.agility,
      power: nextPet.stats.power,
      xp: nextPet.totalXp ?? nextPet.xp ?? 0,
      wins: nextPet.wins || 0,
    });
  }

  function handleStartPlanGeneration({ name, goal, isBeginner, daysPerWeek }) {
    const draftUser = { name, goal, isBeginner, daysPerWeek };
    pendingPlanRef.current = generateWeeklyPlanWithGemini(draftUser, daysPerWeek);
  }

  async function handleOnboardingComplete({ name, goal, isBeginner, daysPerWeek, petName }) {
    const today = getTodayIso();
    const user = {
      name,
      goal,
      isBeginner,
      onboarded: true,
      streakDays: 1,
      loginStreak: 1,
      lastLoginDate: today,
      missedDays: 0,
      sadActive: false,
      minutesLoggedToday: 0,
      lastActiveDate: today,
      daysPerWeek,
      arenaUsername: '',
      syncedToSupabase: false,
      weightUnit: 'kg',
    };

    const planPromise =
      pendingPlanRef.current || generateWeeklyPlanWithGemini(user, daysPerWeek);
    pendingPlanRef.current = null;

    const result = await planPromise;
    const hydratedDays = hydrateWeeklyDays(result.days);

    setState({
      user,
      pet: {
        name: petName,
        level: 1,
        xp: 0,
        totalXp: 0,
        coins: 95,
        points: 95,
        wins: 0,
        stats: { hp: 100, agility: 15, power: 15 },
        hatched: true,
        lastEvolutionLevel: 1,
      },
      weeklyPlan: hydratedDays,
      activeDayIndex: 0,
      todayPlan: hydratedDays[0]?.exercises || [],
      planTitle: result.planName || `${daysPerWeek}-day gym split`,
      planDate: today,
      planSource: result.source,
      inventory: [{ itemId: 'bone-broth', quantity: 1 }],
      unlockedMoves: [...DEFAULT_UNLOCKED_MOVES],
      equippedMoves: [...DEFAULT_EQUIPPED_MOVES],
      messages: [
        createWelcomeMessage(user),
        {
          id: `k-week-${Date.now()}`,
          role: 'kris',
          text:
            result.overview ||
            `Your ${daysPerWeek}-day gym split is ready on the Dashboard, targeting 1–2 body parts each day.`,
          poweredBy: result.source,
          timestamp: Date.now(),
        },
      ],
      activeStreakDates: [],
      workoutHistory: [],
      exerciseLogs: {},
    });

    setActiveTab('dashboard');
    showToast(
      result.source === 'gemini' ? 'Weekly plan built via Gemini' : 'Weekly plan ready from Kris',
    );
  }

  async function handleRegenerateWeeklyPlan(daysPerWeek) {
    setGeneratingPlan(true);
    try {
      const updatedUser = { ...state.user, daysPerWeek };
      const result = await generateWeeklyPlanWithGemini(updatedUser, daysPerWeek);
      const hydratedDays = hydrateWeeklyDays(result.days);
      const today = getTodayIso();

      setState((prev) => ({
        ...prev,
        user: { ...prev.user, daysPerWeek, lastActiveDate: today },
        weeklyPlan: hydratedDays,
        activeDayIndex: 0,
        todayPlan: hydratedDays[0]?.exercises || [],
        planTitle: result.planName || `${daysPerWeek}-day gym split`,
        planDate: today,
        planSource: result.source,
        messages: [
          ...prev.messages,
          {
            id: `k-week-upd-${Date.now()}`,
            role: 'kris',
            text: result.overview,
            poweredBy: result.source,
            timestamp: Date.now(),
          },
        ],
      }));

      showToast(
        result.source === 'gemini' ? 'Weekly plan updated via Gemini' : 'Weekly plan updated',
      );
    } finally {
      setGeneratingPlan(false);
    }
  }

  function handleSelectDay(dayIndex) {
    setState((prev) => ({
      ...prev,
      activeDayIndex: dayIndex,
      todayPlan: prev.weeklyPlan[dayIndex]?.exercises || [],
    }));
  }

  function handleResetDemo() {
    pendingPlanRef.current = null;
    const fresh = resetState();
    setState(fresh);
    setSelectedExercise(null);
    setSelectedPlanItem(null);
    setHistoryOpen(false);
    setActiveOpponent(null);
    setActiveTab('dashboard');
  }

  function handleToggleExercise(id) {
    setState((prev) => {
      const hasWeekly = prev.weeklyPlan && prev.weeklyPlan.length > 0;
      const dayIdx = hasWeekly ? Math.min(prev.activeDayIndex || 0, prev.weeklyPlan.length - 1) : 0;
      const currentList = hasWeekly ? prev.weeklyPlan[dayIdx].exercises : prev.todayPlan;

      const target = currentList.find((item) => item.id === id);
      if (!target) return prev;
      const nowDone = !target.completed;
      const updatedList = currentList.map((item) =>
        item.id === id ? { ...item, completed: nowDone } : item,
      );

      const nextWeekly = hasWeekly
        ? prev.weeklyPlan.map((d, idx) => (idx === dayIdx ? { ...d, exercises: updatedList } : d))
        : prev.weeklyPlan;

      const multiplier = getStreakMultiplier(prev.user.loginStreak || prev.user.streakDays || 1);
      const earnedXp = Math.round(18 * multiplier);
      const earnedCoins = Math.round(22 * multiplier);
      const xpDelta = nowDone ? earnedXp : -earnedXp;
      const coinsDelta = nowDone ? earnedCoins : -earnedCoins;
      const minDelta = nowDone ? target.estimatedMinutes || 5 : -(target.estimatedMinutes || 5);

      const today = getTodayIso();
      const anyDone =
        nextWeekly.some((d) => d.exercises.some((p) => p.completed)) ||
        updatedList.some((p) => p.completed);
      const nextStreakDates = anyDone
        ? Array.from(new Set([...prev.activeStreakDates, today]))
        : prev.activeStreakDates.filter((d) => d !== today);

      const { pet: updatedPet, evolved } = applyXpAndEvolution(prev.pet, xpDelta, coinsDelta);

      const exKey = normalizeExerciseKey(target.name);
      const prevHistory = Array.isArray(prev.workoutHistory) ? prev.workoutHistory : [];
      const nextHistory = nowDone
        ? [
            ...prevHistory.filter(
              (h) => !(h.type === 'exercise' && h.date === today && normalizeExerciseKey(h.name) === exKey),
            ),
            {
              id: `log-${Date.now()}`,
              type: 'exercise',
              date: today,
              timestamp: Date.now(),
              name: target.name,
              muscle: target.muscle || 'Full Body',
              setsReps: target.setsReps || '3 × 10',
              sets: [],
              totalVolume: 0,
              unit: prev.user.weightUnit || 'kg',
              durationMin: target.estimatedMinutes || 5,
            },
          ]
        : prevHistory.filter(
            (h) => !(h.type === 'exercise' && h.date === today && normalizeExerciseKey(h.name) === exKey),
          );

      if (nowDone) {
        const multTag = multiplier > 1 ? ` (${multiplier}×)` : '';
        showToast(
          evolved
            ? `${prev.pet.name} evolved!`
            : `+${earnedCoins} coins · +${earnedXp} XP${multTag}`,
        );
      }

      if (prev.user.arenaUsername) {
        syncPetIfLinked(updatedPet, prev.user.arenaUsername);
      }

      return {
        ...prev,
        pet: updatedPet,
        weeklyPlan: nextWeekly,
        todayPlan: updatedList,
        activeStreakDates: nextStreakDates,
        workoutHistory: nextHistory,
        user: {
          ...prev.user,
          streakDays: Math.max(prev.user.loginStreak || 1, nextStreakDates.length),
          sadActive: nowDone ? false : prev.user.sadActive,
          missedDays: nowDone ? 0 : prev.user.missedDays,
          minutesLoggedToday: Math.max(0, prev.user.minutesLoggedToday + minDelta),
          lastActiveDate: today,
        },
      };
    });
  }

  async function handleSendMessage(text) {
    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      timestamp: Date.now(),
    };
    const nextHistory = [...state.messages, userMsg];
    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, userMsg],
    }));

    setKrisSending(true);
    try {
      const activeDay = state.weeklyPlan?.[state.activeDayIndex || 0];
      const summary = state.planTitle
        ? `${state.planTitle} (viewing ${activeDay?.dayLabel || 'Day 1'}: ${activeDay?.focus || ''})`
        : '';
      const activeExercises = activeDay?.exercises || state.todayPlan || [];
      const reply = await chatWithKrisGemini(
        nextHistory,
        text,
        state.user,
        summary,
        activeExercises,
      );
      const krisMsg = {
        id: `k-${Date.now() + 1}`,
        role: 'kris',
        text: reply.text,
        planTitle: reply.planTitle,
        planMinutes: reply.planMinutes,
        planItems: reply.planItems,
        sentToDashboard: false,
        poweredBy: reply.source,
        timestamp: Date.now() + 1,
      };
      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, krisMsg],
      }));
    } finally {
      setKrisSending(false);
    }
  }

  function handleApplyPlan(messageId, title, items) {
    const today = getTodayIso();
    const planItems = items.map((item, idx) => ({
      ...item,
      id: `plan-${Date.now()}-${idx}`,
      completed: false,
    }));

    setState((prev) => {
      const hasWeekly = prev.weeklyPlan && prev.weeklyPlan.length > 0;
      const dayIdx = hasWeekly ? Math.min(prev.activeDayIndex || 0, prev.weeklyPlan.length - 1) : 0;
      const nextWeekly = hasWeekly
        ? prev.weeklyPlan.map((d, idx) =>
            idx === dayIdx ? { ...d, focus: title || d.focus, exercises: planItems } : d,
          )
        : [
            {
              dayNumber: 1,
              dayLabel: 'Day 1',
              focus: title || 'Custom gym day',
              muscleGroups: Array.from(new Set(planItems.map((p) => p.muscle))).slice(0, 3),
              estimatedMinutes: planItems.reduce((s, e) => s + (e.estimatedMinutes || 5), 0),
              exercises: planItems,
            },
          ];

      return {
        ...prev,
        weeklyPlan: nextWeekly,
        activeDayIndex: dayIdx,
        todayPlan: planItems,
        planDate: today,
        messages: prev.messages.map((m) =>
          m.id === messageId ? { ...m, sentToDashboard: true } : m,
        ),
      };
    });
    showToast('Dashboard day updated');
    setActiveTab('dashboard');
  }

  function handleOpenPlanExercise(item) {
    setSelectedPlanItem(item);
    const match = findExerciseMatch(item.name, exercises);
    if (match) {
      setSelectedExercise(match);
      return;
    }
    setSelectedExercise({
      id: item.exerciseId || item.id,
      name: item.name,
      muscle: item.muscle || 'Full Body',
      rawTarget: item.muscle,
      secondaryMuscles: item.secondaryMuscles || [],
      equipment: item.equipment,
      level: state.user.isBeginner ? 'Beginner' : 'Intermediate',
      instructions: item.instructions || ['Move slowly with steady breathing and full control.'],
      gifUrl: item.gifUrl,
      frameUrls: item.frameUrls,
      source: 'builtin',
    });
  }

  function handleChangeWeightUnit(nextUnit) {
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, weightUnit: nextUnit === 'lb' ? 'lb' : 'kg' },
    }));
  }

  function handleSaveSetLog(planItem, sets, totalVolume, unit) {
    const today = getTodayIso();
    const exKey = normalizeExerciseKey(planItem.name);

    setState((prev) => {
      const hasWeekly = prev.weeklyPlan && prev.weeklyPlan.length > 0;
      const dayIdx = hasWeekly ? Math.min(prev.activeDayIndex || 0, prev.weeklyPlan.length - 1) : 0;
      const currentList = hasWeekly ? prev.weeklyPlan[dayIdx].exercises : prev.todayPlan;
      const target = currentList.find((item) => item.id === planItem.id);
      const wasCompleted = Boolean(target?.completed);

      const updatedList = currentList.map((item) =>
        item.id === planItem.id ? { ...item, completed: true } : item,
      );
      const nextWeekly = hasWeekly
        ? prev.weeklyPlan.map((d, idx) => (idx === dayIdx ? { ...d, exercises: updatedList } : d))
        : prev.weeklyPlan;

      const multiplier = getStreakMultiplier(prev.user.loginStreak || prev.user.streakDays || 1);
      const xpDelta = wasCompleted ? 0 : Math.round(18 * multiplier);
      const coinsDelta = wasCompleted ? 0 : Math.round(22 * multiplier);

      const { pet: updatedPet, evolved } =
        xpDelta > 0 || coinsDelta > 0
          ? applyXpAndEvolution(prev.pet, xpDelta, coinsDelta)
          : { pet: prev.pet, evolved: false };

      if (!wasCompleted) {
        const multTag = multiplier > 1 ? ` (${multiplier}×)` : '';
        showToast(
          evolved
            ? `${prev.pet.name} evolved!`
            : `Saved · +${coinsDelta} coins · +${xpDelta} XP${multTag}`,
        );
      } else {
        showToast(`Updated ${planItem.name} log`);
      }

      if (!wasCompleted && prev.user.arenaUsername) {
        syncPetIfLinked(updatedPet, prev.user.arenaUsername);
      }

      const prevHistory = Array.isArray(prev.workoutHistory) ? prev.workoutHistory : [];
      const durationMin = Math.max(3, sets.length * 2);
      const nextHistory = [
        ...prevHistory.filter(
          (h) => !(h.type === 'exercise' && h.date === today && normalizeExerciseKey(h.name) === exKey),
        ),
        {
          id: `log-${Date.now()}`,
          type: 'exercise',
          date: today,
          timestamp: Date.now(),
          name: planItem.name,
          muscle: planItem.muscle || 'Full Body',
          setsReps: `${sets.length} sets`,
          sets,
          totalVolume,
          unit,
          durationMin,
        },
      ];

      const nextStreakDates = Array.from(new Set([...prev.activeStreakDates, today]));

      return {
        ...prev,
        pet: updatedPet,
        weeklyPlan: nextWeekly,
        todayPlan: updatedList,
        activeStreakDates: nextStreakDates,
        workoutHistory: nextHistory,
        exerciseLogs: {
          ...(prev.exerciseLogs || {}),
          [exKey]: { updatedAt: today, unit, sets },
        },
        user: {
          ...prev.user,
          streakDays: Math.max(prev.user.loginStreak || 1, nextStreakDates.length),
          sadActive: false,
          missedDays: 0,
          minutesLoggedToday:
            prev.user.minutesLoggedToday + (wasCompleted ? 0 : durationMin),
          lastActiveDate: today,
        },
      };
    });
  }

  function handleAddExerciseToPlan(exercise) {
    setState((prev) => {
      const hasWeekly = prev.weeklyPlan && prev.weeklyPlan.length > 0;
      const dayIdx = hasWeekly ? Math.min(prev.activeDayIndex || 0, prev.weeklyPlan.length - 1) : 0;
      const activeList = hasWeekly ? prev.weeklyPlan[dayIdx].exercises : prev.todayPlan;

      if (activeList.some((p) => p.name.toLowerCase() === exercise.name.toLowerCase())) {
        return prev;
      }

      const newEntry = {
        id: `added-${Date.now()}`,
        exerciseId: exercise.id,
        name: exercise.name,
        setsReps: '3 × 10',
        restTime: '60s rest',
        restSeconds: 60,
        muscle: exercise.muscle,
        equipment: exercise.equipment,
        estimatedMinutes: 5,
        completed: false,
        instructions: exercise.instructions,
        secondaryMuscles: exercise.secondaryMuscles,
        gifUrl: exercise.gifUrl,
        frameUrls: exercise.frameUrls,
      };

      const nextList = [...activeList, newEntry];
      const nextWeekly = hasWeekly
        ? prev.weeklyPlan.map((d, idx) => (idx === dayIdx ? { ...d, exercises: nextList } : d))
        : prev.weeklyPlan;

      return {
        ...prev,
        weeklyPlan: nextWeekly,
        todayPlan: nextList,
      };
    });
    showToast(`${exercise.name} added to active day`);
  }

  function handleBuyItem(item) {
    setState((prev) => {
      const coins = prev.pet.coins ?? prev.pet.points ?? 0;
      if (coins < item.cost) return prev;
      const existing = prev.inventory.find((i) => i.itemId === item.id);
      const nextInventory = existing
        ? prev.inventory.map((i) =>
            i.itemId === item.id ? { ...i, quantity: i.quantity + 1 } : i,
          )
        : [...prev.inventory, { itemId: item.id, quantity: 1 }];
      const nextCoins = coins - item.cost;
      return {
        ...prev,
        pet: { ...prev.pet, coins: nextCoins, points: nextCoins },
        inventory: nextInventory,
      };
    });
    showToast(`Bought ${item.name}`);
  }

  function handleUseItem(item) {
    const result = applyXpAndEvolution(state.pet, item.xpGain, 0, item.statBoost);
    setState((prev) => {
      const nextInv = prev.inventory
        .map((i) => (i.itemId === item.id ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0);
      const nextApplied = applyXpAndEvolution(prev.pet, item.xpGain, 0, item.statBoost).pet;
      if (prev.user.arenaUsername) {
        syncPetIfLinked(nextApplied, prev.user.arenaUsername);
      }
      return {
        ...prev,
        pet: nextApplied,
        inventory: nextInv,
        user: {
          ...prev.user,
          sadActive: false,
          missedDays: 0,
        },
      };
    });
    return result;
  }

  function handleBuyMove(move) {
    setState((prev) => {
      const coins = prev.pet.coins ?? prev.pet.points ?? 0;
      const unlocked = prev.unlockedMoves || DEFAULT_UNLOCKED_MOVES;
      if (coins < move.cost || unlocked.includes(move.id)) return prev;
      const nextCoins = coins - move.cost;
      return {
        ...prev,
        pet: { ...prev.pet, coins: nextCoins, points: nextCoins },
        unlockedMoves: [...unlocked, move.id],
      };
    });
    showToast(`Unlocked ${move.name}`);
  }

  function handleEquipMove(moveId, slotIndex = 0) {
    setState((prev) => {
      const unlocked = prev.unlockedMoves || DEFAULT_UNLOCKED_MOVES;
      if (!unlocked.includes(moveId)) return prev;
      const current = normalizeEquippedMoves(prev.equippedMoves, unlocked);
      if (current.includes(moveId)) return prev;
      const next = [...current];
      next[Math.min(2, Math.max(0, slotIndex))] = moveId;
      return {
        ...prev,
        equippedMoves: normalizeEquippedMoves(next, unlocked),
      };
    });
    showToast('Battle loadout updated');
  }

  function handleOpenMoveShop() {
    setPetInitialTab('moves');
    setActiveTab('pet');
  }

  function handleSyncSuccess(username, isLive) {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        arenaUsername: username,
        syncedToSupabase: isLive,
      },
    }));
    showToast(isLive ? `Synced @${username} live` : `Saved @${username} locally`);
  }

  async function handleStartBattle(opponentRow) {
    const fresh = await fetchOpponentProfile(opponentRow.username);
    setActiveOpponent(fresh || opponentRow);
  }

  function handleCheerUpPet() {
    setState((prev) =>
      prev.user.sadActive
        ? { ...prev, user: { ...prev.user, sadActive: false, missedDays: 0 } }
        : prev,
    );
  }

  function handleBattleFinish(didWin) {
    const baseXp = didWin ? 60 : 15;
    const baseCoins = didWin ? 35 : 10;
    const winsGain = didWin ? 1 : 0;

    setState((prev) => {
      const multiplier = getStreakMultiplier(prev.user.loginStreak || prev.user.streakDays || 1);
      const xpGain = Math.round(baseXp * multiplier);
      const coinsGain = Math.round(baseCoins * multiplier);
      const multTag = multiplier > 1 ? ` (${multiplier}×)` : '';

      const { pet: nextPet, evolved } = applyXpAndEvolution(
        prev.pet,
        xpGain,
        coinsGain,
        undefined,
        winsGain,
      );
      if (prev.user.arenaUsername) {
        syncPetIfLinked(nextPet, prev.user.arenaUsername);
      }
      showToast(
        evolved
          ? `${prev.pet.name} evolved to Lv ${nextPet.level}!`
          : didWin
            ? `+${xpGain} XP · +${coinsGain} coins${multTag} · +1 win`
            : `+${xpGain} XP · +${coinsGain} coins${multTag}`,
      );
      return {
        ...prev,
        pet: nextPet,
        user: {
          ...prev.user,
          sadActive: false,
          missedDays: 0,
        },
      };
    });
    setActiveOpponent(null);
  }

  const activeDay = state.weeklyPlan?.[state.activeDayIndex || 0];
  const activeExercises = activeDay?.exercises || state.todayPlan || [];
  const isSelectedInPlan = selectedExercise
    ? activeExercises.some((p) => p.name.toLowerCase() === selectedExercise.name.toLowerCase())
    : false;

  return (
    <div className="app-backdrop">
      <div className="phone-frame">
        {!state.user.onboarded ? (
          <OnboardingView
            initialName={state.user.name}
            initialGoal={state.user.goal}
            initialIsBeginner={state.user.isBeginner}
            onStartPlanGeneration={handleStartPlanGeneration}
            onComplete={handleOnboardingComplete}
          />
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <DashboardView
                user={state.user}
                pet={state.pet}
                weeklyPlan={state.weeklyPlan}
                activeDayIndex={state.activeDayIndex || 0}
                planTitle={state.planTitle}
                planSource={state.planSource}
                generatingPlan={generatingPlan}
                onSelectDay={handleSelectDay}
                onGenerateWeeklyPlan={handleRegenerateWeeklyPlan}
                onToggleExercise={handleToggleExercise}
                onOpenExercise={handleOpenPlanExercise}
                onOpenHistory={() => setHistoryOpen(true)}
                onAskKris={() => setActiveTab('kris')}
                onOpenPet={() => setActiveTab('pet')}
                onResetDemo={handleResetDemo}
              />
            )}

            {activeTab === 'kris' && (
              <KrisView
                user={state.user}
                messages={
                  state.messages.length ? state.messages : [createWelcomeMessage(state.user)]
                }
                sending={krisSending}
                onSendMessage={handleSendMessage}
                onApplyPlan={handleApplyPlan}
              />
            )}

            {activeTab === 'exercises' && (
              <ExercisesView
                exercises={exercises}
                sourceLabel={sourceLabel}
                loading={loadingExercises}
                onSelectExercise={(ex) => {
                  setSelectedPlanItem(null);
                  setSelectedExercise(ex);
                }}
              />
            )}

            {activeTab === 'pet' && (
              <PetView
                key={`pet-${petInitialTab}`}
                user={state.user}
                pet={state.pet}
                inventory={state.inventory}
                unlockedMoves={state.unlockedMoves || DEFAULT_UNLOCKED_MOVES}
                equippedMoves={normalizeEquippedMoves(
                  state.equippedMoves,
                  state.unlockedMoves || DEFAULT_UNLOCKED_MOVES,
                )}
                initialSubTab={petInitialTab}
                onBuyItem={handleBuyItem}
                onUseItem={handleUseItem}
                onBuyMove={handleBuyMove}
                onEquipMove={handleEquipMove}
                onCheerUp={handleCheerUpPet}
              />
            )}

            {activeTab === 'arena' && (
              <ArenaView
                user={state.user}
                pet={state.pet}
                onOpenMoveShop={handleOpenMoveShop}
                onSyncSuccess={handleSyncSuccess}
                onStartBattle={handleStartBattle}
              />
            )}

            <BottomNav
              activeTab={activeTab}
              onChange={(tab) => {
                if (tab === 'pet') setPetInitialTab('store');
                setActiveTab(tab);
              }}
            />
          </>
        )}

        {activeOpponent && (
          <ArenaBattle
            playerPet={state.pet}
            equippedMoves={normalizeEquippedMoves(
              state.equippedMoves,
              state.unlockedMoves || DEFAULT_UNLOCKED_MOVES,
            )}
            opponent={activeOpponent}
            onFinish={handleBattleFinish}
            onExit={() => setActiveOpponent(null)}
          />
        )}

        {historyOpen && (
          <HistoryModal
            workoutHistory={state.workoutHistory || []}
            streakDays={state.user.loginStreak || state.user.streakDays || 1}
            weightUnit={state.user.weightUnit || 'kg'}
            onClose={() => setHistoryOpen(false)}
          />
        )}

        {selectedExercise && (
          <ExerciseDetailModal
            exercise={selectedExercise}
            planItem={selectedPlanItem}
            lastLog={
              selectedPlanItem
                ? state.exerciseLogs?.[normalizeExerciseKey(selectedPlanItem.name)] || null
                : null
            }
            weightUnit={state.user.weightUnit || 'kg'}
            alreadyInPlan={isSelectedInPlan}
            onChangeWeightUnit={handleChangeWeightUnit}
            onSaveSetLog={handleSaveSetLog}
            onClose={() => {
              setSelectedExercise(null);
              setSelectedPlanItem(null);
            }}
            onAddToPlan={handleAddExerciseToPlan}
          />
        )}

        {toast && (
          <div className="pointer-events-none absolute top-4 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#B7FF00]/40 bg-[#0E1410]/95 px-4 py-1.5 text-[12px] font-semibold text-[#F4F7F2]">
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}
