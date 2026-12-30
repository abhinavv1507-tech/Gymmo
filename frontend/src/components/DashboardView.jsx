import { useState } from 'react';
import { Check, ChevronRight, Loader2, RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  formatShortDate,
  getEncouragementLine,
  getEvolutionStage,
  getPetSpritePath,
  xpRequiredForNextLevel,
} from '../lib/storage.js';

const TIME_OPTIONS = ['10 mins', '20 mins', '30 mins', '45+ mins'];
const EQUIPMENT_OPTIONS = ['No Equipment (Home)', 'Dumbbells', 'Full Gym'];

export function DashboardView({
  user,
  pet,
  todayPlan,
  planTitle,
  planSource,
  hasPlanForToday,
  generatingPlan,
  onGeneratePlan,
  onToggleExercise,
  onOpenExercise,
  onAskKris,
  onOpenPet,
  onResetDemo,
}) {
  const [selectedTime, setSelectedTime] = useState(user.timeCommitment || '20 mins');
  const [selectedEquipment, setSelectedEquipment] = useState(
    user.equipment || (user.isBeginner ? 'No Equipment (Home)' : 'Dumbbells'),
  );
  const [showPromptOverride, setShowPromptOverride] = useState(false);

  const completedCount = todayPlan.filter((item) => item.completed).length;
  const totalCount = todayPlan.length;
  const totalEstimatedMin = todayPlan.reduce((acc, item) => acc + item.estimatedMinutes, 0);
  const xpNeeded = xpRequiredForNextLevel(pet.level);
  const xpPct = Math.min(100, Math.round((pet.xp / Math.max(1, xpNeeded)) * 100));
  const stage = getEvolutionStage(pet.level);
  const encouragement = getEncouragementLine(user.name, completedCount, totalCount);

  const shouldShowCommitmentPrompt = !hasPlanForToday || todayPlan.length === 0 || showPromptOverride;

  function handleBuildPlan() {
    setShowPromptOverride(false);
    onGeneratePlan(selectedTime, selectedEquipment);
  }

  return (
    <div className="scroll-area flex-1 px-5 pt-5 pb-28">
      <div className="flex items-center justify-between text-[12px] text-[#A4AEA5]">
        <span>{formatShortDate()}</span>
        <button
          type="button"
          onClick={onResetDemo}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#A4AEA5] hover:text-[#F4F7F2] transition-colors cursor-pointer"
        >
          <RotateCcw size={12} strokeWidth={1.75} />
          <span>Reset Demo</span>
        </button>
      </div>

      <div className="mt-4">
        <h1 className="tabular text-[36px] font-bold leading-[1.04] tracking-[-0.03em] text-[#F4F7F2]">
          {user.streakDays > 0
            ? `${user.streakDays} ${user.streakDays === 1 ? 'day' : 'days'} streak`
            : 'Ready to start'}
        </h1>
        <p className="mt-1.5 text-[13px] text-[#A4AEA5]">
          {user.minutesLoggedToday > 0
            ? `${user.minutesLoggedToday} min logged today — 10 is enough.`
            : 'Tell Kris what you have today and get one clear plan.'}
        </p>
      </div>

      <div className="gymmo-card mt-5 p-3.5">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={onOpenPet}
            aria-label={`Open ${pet.name}'s pet space`}
            className="pet-sprite-wrap h-24 w-24 shrink-0 rounded-[14px] bg-[#050706]/50 cursor-pointer"
          >
            <img
              src={getPetSpritePath(pet.level)}
              alt={`${pet.name} stage ${stage}`}
              className="pet-sprite-img"
            />
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <p className="truncate text-[16px] font-bold text-[#F4F7F2]">{pet.name}</p>
              <span className="tabular shrink-0 text-[12px] font-semibold text-[#B7FF00]">
                {pet.points} pts
              </span>
            </div>
            <p className="tabular text-[11px] font-medium text-[#A4AEA5]">
              Level {pet.level} · Stage {stage} of 5
            </p>
            <p className="mt-2 text-[13px] leading-[1.35] text-[#F4F7F2]/90">
              {encouragement}
            </p>
          </div>
        </div>

        <div className="mt-3.5 flex items-center divide-x divide-white/[0.08] border-t border-white/[0.08] pt-3">
          <div className="flex-1 pr-2">
            <span className="text-[11px] text-[#A4AEA5]">HP</span>
            <span className="tabular ml-2 text-[13px] font-bold text-[#F4F7F2]">
              {pet.stats.hp}
            </span>
          </div>
          <div className="flex-1 px-2.5">
            <span className="text-[11px] text-[#A4AEA5]">SPD</span>
            <span className="tabular ml-2 text-[13px] font-bold text-[#F4F7F2]">
              {pet.stats.speed}
            </span>
          </div>
          <div className="flex-1 pl-2.5">
            <span className="text-[11px] text-[#A4AEA5]">PWR</span>
            <span className="tabular ml-2 text-[13px] font-bold text-[#F4F7F2]">
              {pet.stats.power}
            </span>
          </div>
        </div>

        <div className="mt-2.5">
          <div className="mb-1 flex items-center justify-between text-[11px] text-[#A4AEA5]">
            <span>XP to Level {pet.level + 1}</span>
            <span className="tabular">
              {pet.xp} / {xpNeeded}
            </span>
          </div>
          <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[#B7FF00] transition-all duration-300"
              style={{ width: `${xpPct}%` }}
            />
          </div>
        </div>
      </div>

      {shouldShowCommitmentPrompt ? (
        <section className="gymmo-card mt-5 p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-wide text-[#B7FF00] uppercase">
              Kris · Daily setup
            </span>
            {hasPlanForToday && todayPlan.length > 0 && (
              <button
                type="button"
                onClick={() => setShowPromptOverride(false)}
                className="text-[12px] font-medium text-[#A4AEA5] hover:text-[#F4F7F2] cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>

          <h2 className="mt-1.5 text-[22px] font-bold leading-[1.12] tracking-[-0.02em] text-[#F4F7F2]">
            Build today's plan.
          </h2>
          <p className="mt-1.5 text-[13px] leading-[1.4] text-[#A4AEA5]">
            Two quick picks so Kris tailors today's workout to you.
          </p>

          <div className="mt-5">
            <p className="mb-2 text-[12px] font-semibold text-[#F4F7F2]">
              How much time can you commit today?
            </p>
            <div className="flex flex-wrap gap-2">
              {TIME_OPTIONS.map((option) => {
                const active = selectedTime === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSelectedTime(option)}
                    className="rounded-full px-3.5 py-2 text-[12px] font-semibold transition-colors cursor-pointer"
                    style={{
                      background: active ? '#B7FF00' : 'rgba(255,255,255,0.03)',
                      color: active ? '#101800' : '#F4F7F2',
                      border: active
                        ? '1px solid #B7FF00'
                        : '1px solid rgba(255,255,255,0.12)',
                    }}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5">
            <p className="mb-2 text-[12px] font-semibold text-[#F4F7F2]">
              Available equipment
            </p>
            <div className="flex flex-wrap gap-2">
              {EQUIPMENT_OPTIONS.map((option) => {
                const active = selectedEquipment === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSelectedEquipment(option)}
                    className="rounded-full px-3.5 py-2 text-[12px] font-semibold transition-colors cursor-pointer"
                    style={{
                      background: active ? '#B7FF00' : 'rgba(255,255,255,0.03)',
                      color: active ? '#101800' : '#F4F7F2',
                      border: active
                        ? '1px solid #B7FF00'
                        : '1px solid rgba(255,255,255,0.12)',
                    }}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            disabled={generatingPlan}
            onClick={handleBuildPlan}
            className="btn-lime mt-6"
          >
            {generatingPlan ? (
              <>
                <Loader2 size={17} strokeWidth={2.2} className="animate-spin" />
                <span>Building your plan...</span>
              </>
            ) : (
              'Generate My Plan'
            )}
          </button>
        </section>
      ) : (
        <section className="mt-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[18px] font-bold tracking-[-0.02em] text-[#F4F7F2]">
                Today's plan
              </h2>
              <p className="tabular mt-0.5 text-[12px] text-[#A4AEA5]">
                {planTitle} · {completedCount} of {totalCount} done · {totalEstimatedMin} min
              </p>
              <div className="mt-1.5 flex items-center gap-3 text-[11px] text-[#A4AEA5]">
                <span>{planSource === 'gemini' ? 'Tailored by Gemini' : 'Built by Kris'}</span>
                <button
                  type="button"
                  onClick={() => setShowPromptOverride(true)}
                  className="inline-flex items-center gap-1 hover:text-[#F4F7F2] transition-colors cursor-pointer"
                >
                  <SlidersHorizontal size={11} strokeWidth={1.75} />
                  <span>Change time / gear</span>
                </button>
              </div>
            </div>
            <button type="button" onClick={onAskKris} className="pill-lime mt-0.5">
              Ask Kris
            </button>
          </div>

          <ul className="mt-3 divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {todayPlan.map((item) => (
              <li key={item.id} className="flex items-center gap-3 py-3.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={item.completed}
                  aria-label={`Mark ${item.name} as ${item.completed ? 'incomplete' : 'complete'}`}
                  onClick={() => onToggleExercise(item.id)}
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[8px] transition-colors cursor-pointer"
                  style={{
                    background: item.completed ? '#B7FF00' : 'transparent',
                    border: item.completed
                      ? '1px solid #B7FF00'
                      : '1px solid rgba(255,255,255,0.22)',
                    color: '#101800',
                  }}
                >
                  {item.completed && <Check size={14} strokeWidth={2.75} />}
                </button>

                <button
                  type="button"
                  onClick={() => onOpenExercise(item)}
                  className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <p
                      className="truncate text-[15px] font-semibold transition-colors"
                      style={{
                        color: item.completed ? '#A4AEA5' : '#F4F7F2',
                        textDecoration: item.completed ? 'line-through' : 'none',
                      }}
                    >
                      {item.name}
                    </p>
                    <p className="tabular mt-0.5 text-[12px] text-[#A4AEA5]">
                      {item.setsReps}
                      {item.restTime ? ` · ${item.restTime}` : ''} · {item.muscle}
                    </p>
                  </div>
                  <ChevronRight
                    size={16}
                    strokeWidth={1.75}
                    className="shrink-0 text-[#A4AEA5]/65"
                  />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
