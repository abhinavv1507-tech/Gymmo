import { useEffect, useState } from 'react';
import {
  applyXpAndEvolution,
  getTodayIso,
  loadState,
  resetState,
  saveState,
} from './lib/storage.js';
import { createWelcomeMessage } from './data/kris.js';
import { chatWithKrisGemini, generateDailyPlanWithGemini } from './lib/gemini.js';
import { BUILTIN_EXERCISES, findExerciseMatch, loadExerciseDataset } from './data/exercises.js';
import { OnboardingView } from './components/OnboardingView.jsx';
import { DashboardView } from './components/DashboardView.jsx';
import { KrisView } from './components/KrisView.jsx';
import { ExercisesView } from './components/ExercisesView.jsx';
import { PetView } from './components/PetView.jsx';
import { ExerciseDetailModal } from './components/ExerciseDetailModal.jsx';
import { BottomNav } from './components/BottomNav.jsx';

export default function App() {
  const [state, setState] = useState(() => loadState());
  const [activeTab, setActiveTab] = useState('dashboard');
  const [exercises, setExercises] = useState(BUILTIN_EXERCISES);
  const [sourceLabel, setSourceLabel] = useState('free-exercise-db starter set');
  const [loadingExercises, setLoadingExercises] = useState(true);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [krisSending, setKrisSending] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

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
    }, 2400);
  }

  function handleOnboardingComplete({ name, goal, isBeginner, petName }) {
    const today = getTodayIso();
    const user = {
      name,
      goal,
      isBeginner,
      onboarded: true,
      streakDays: 0,
      minutesLoggedToday: 0,
      lastActiveDate: today,
    };
    setState({
      user,
      pet: {
        name: petName,
        level: 1,
        xp: 0,
        points: 75,
        stats: { hp: 10, speed: 10, power: 10 },
        hatched: true,
        lastEvolutionLevel: 1,
      },
      todayPlan: [],
      planTitle: '',
      planDate: '',
      planSource: 'local',
      inventory: [{ itemId: 'protein-treat', quantity: 1 }],
      messages: [createWelcomeMessage(user)],
      activeStreakDates: [],
    });
    setActiveTab('dashboard');
  }

  async function handleGenerateCommitmentPlan(timeCommitment, equipment) {
    setGeneratingPlan(true);
    try {
      const updatedUser = { ...state.user, timeCommitment, equipment };
      const result = await generateDailyPlanWithGemini(updatedUser, timeCommitment, equipment);
      const today = getTodayIso();
      const planItems = result.exercises.map((item, idx) => ({
        ...item,
        id: `gen-${Date.now()}-${idx}`,
        completed: false,
      }));

      setState((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          timeCommitment,
          equipment,
          lastActiveDate: today,
        },
        todayPlan: planItems,
        planTitle: result.planTitle,
        planDate: today,
        planSource: result.source,
        messages: [
          ...prev.messages,
          {
            id: `k-init-${Date.now()}`,
            role: 'kris',
            text: result.introMessage,
            planTitle: result.planTitle,
            planMinutes: result.planMinutes,
            planItems: result.exercises,
            sentToDashboard: true,
            poweredBy: result.source,
            timestamp: Date.now(),
          },
        ],
      }));

      showToast(result.source === 'gemini' ? 'Plan ready via Gemini' : 'Plan ready from Kris');
    } finally {
      setGeneratingPlan(false);
    }
  }

  function handleResetDemo() {
    const fresh = resetState();
    setState(fresh);
    setSelectedExercise(null);
    setActiveTab('dashboard');
  }

  function handleToggleExercise(id) {
    setState((prev) => {
      const target = prev.todayPlan.find((item) => item.id === id);
      if (!target) return prev;
      const nowDone = !target.completed;
      const nextPlan = prev.todayPlan.map((item) =>
        item.id === id ? { ...item, completed: nowDone } : item,
      );

      const xpDelta = nowDone ? 9 : -9;
      const ptsDelta = nowDone ? 18 : -18;
      const minDelta = nowDone ? target.estimatedMinutes : -target.estimatedMinutes;

      const today = getTodayIso();
      const anyDone = nextPlan.some((p) => p.completed);
      const nextStreakDates = anyDone
        ? Array.from(new Set([...prev.activeStreakDates, today]))
        : prev.activeStreakDates.filter((d) => d !== today);

      const { pet: updatedPet, evolved } = applyXpAndEvolution(prev.pet, xpDelta, ptsDelta);

      if (nowDone) {
        showToast(evolved ? `${prev.pet.name} evolved!` : '+18 pts · +9 XP');
      }

      return {
        ...prev,
        pet: updatedPet,
        todayPlan: nextPlan,
        activeStreakDates: nextStreakDates,
        user: {
          ...prev.user,
          streakDays: nextStreakDates.length,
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
      const reply = await chatWithKrisGemini(nextHistory, text, state.user, state.planTitle);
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

    setState((prev) => ({
      ...prev,
      planTitle: title,
      planDate: today,
      todayPlan: planItems,
      messages: prev.messages.map((m) =>
        m.id === messageId ? { ...m, sentToDashboard: true } : m,
      ),
    }));
    showToast('Dashboard plan updated');
    setActiveTab('dashboard');
  }

  function handleOpenPlanExercise(item) {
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

  function handleAddExerciseToPlan(exercise) {
    const today = getTodayIso();
    setState((prev) => {
      const exists = prev.todayPlan.some(
        (p) => p.name.toLowerCase() === exercise.name.toLowerCase(),
      );
      if (exists) return prev;
      const newEntry = {
        id: `added-${Date.now()}`,
        exerciseId: exercise.id,
        name: exercise.name,
        setsReps: '3 × 10',
        restTime: '60s rest',
        muscle: exercise.muscle,
        equipment: exercise.equipment,
        estimatedMinutes: 4,
        completed: false,
        instructions: exercise.instructions,
        secondaryMuscles: exercise.secondaryMuscles,
        gifUrl: exercise.gifUrl,
        frameUrls: exercise.frameUrls,
      };
      return {
        ...prev,
        planDate: prev.planDate || today,
        planTitle: prev.planTitle || 'Custom plan',
        todayPlan: [...prev.todayPlan, newEntry],
      };
    });
    showToast(`${exercise.name} added to Today's Plan`);
  }

  function handleBuyItem(item) {
    setState((prev) => {
      if (prev.pet.points < item.cost) return prev;
      const existing = prev.inventory.find((i) => i.itemId === item.id);
      const nextInventory = existing
        ? prev.inventory.map((i) =>
            i.itemId === item.id ? { ...i, quantity: i.quantity + 1 } : i,
          )
        : [...prev.inventory, { itemId: item.id, quantity: 1 }];
      return {
        ...prev,
        pet: { ...prev.pet, points: prev.pet.points - item.cost },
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
      return {
        ...prev,
        pet: applyXpAndEvolution(prev.pet, item.xpGain, 0, item.statBoost).pet,
        inventory: nextInv,
      };
    });
    return result;
  }

  const today = getTodayIso();
  const hasPlanForToday = state.planDate === today && state.todayPlan.length > 0;
  const isSelectedInPlan = selectedExercise
    ? state.todayPlan.some(
        (p) => p.name.toLowerCase() === selectedExercise.name.toLowerCase(),
      )
    : false;

  return (
    <div className="app-backdrop">
      <div className="phone-frame">
        {!state.user.onboarded ? (
          <OnboardingView
            initialName={state.user.name}
            initialGoal={state.user.goal}
            initialIsBeginner={state.user.isBeginner}
            onComplete={handleOnboardingComplete}
          />
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <DashboardView
                user={state.user}
                pet={state.pet}
                todayPlan={state.todayPlan}
                planTitle={state.planTitle}
                planSource={state.planSource}
                hasPlanForToday={hasPlanForToday}
                generatingPlan={generatingPlan}
                onGeneratePlan={handleGenerateCommitmentPlan}
                onToggleExercise={handleToggleExercise}
                onOpenExercise={handleOpenPlanExercise}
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
                onSelectExercise={setSelectedExercise}
              />
            )}

            {activeTab === 'pet' && (
              <PetView
                pet={state.pet}
                inventory={state.inventory}
                onBuyItem={handleBuyItem}
                onUseItem={handleUseItem}
              />
            )}

            <BottomNav activeTab={activeTab} onChange={setActiveTab} />
          </>
        )}

        {selectedExercise && (
          <ExerciseDetailModal
            exercise={selectedExercise}
            alreadyInPlan={isSelectedInPlan}
            onClose={() => setSelectedExercise(null)}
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
