import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Clock, Pause, Play, Plus, X } from 'lucide-react';
import { parsePlannedSetsReps } from '../lib/storage.js';
import { ExerciseDemo } from './ExerciseDemo.jsx';

function parseRestSeconds(item) {
  if (typeof item?.restSeconds === 'number' && item.restSeconds >= 10) return item.restSeconds;
  const match = String(item?.restTime || '').match(/(\d+)/);
  if (match) {
    const val = Number(match[1]);
    if (val >= 10 && val <= 300) return val;
  }
  return 60;
}

function formatTimer(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

function buildInitialSets(planItem, lastLog) {
  if (Array.isArray(lastLog?.sets) && lastLog.sets.length > 0) {
    return lastLog.sets.map((s, idx) => ({
      id: `set-${idx}-${Date.now()}`,
      weight: s.weight ?? '',
      reps: s.reps ?? 10,
      done: Boolean(planItem?.completed),
    }));
  }
  const parsed = parsePlannedSetsReps(planItem?.setsReps);
  return Array.from({ length: parsed.sets }, (_, idx) => ({
    id: `set-${idx}-${Date.now()}`,
    weight: '',
    reps: parsed.reps,
    done: Boolean(planItem?.completed),
  }));
}

export function ExerciseDetailModal({
  exercise,
  planItem = null,
  lastLog = null,
  weightUnit = 'kg',
  alreadyInPlan,
  onChangeWeightUnit,
  onSaveSetLog,
  onClose,
  onAddToPlan,
}) {
  const isLoggingMode = Boolean(planItem && onSaveSetLog);
  const [modalTab, setModalTab] = useState(isLoggingMode ? 'log' : 'demo');
  const [playing, setPlaying] = useState(true);
  const [demoMode, setDemoMode] = useState('gif');
  const [justAdded, setJustAdded] = useState(false);

  const defaultRest = parseRestSeconds(planItem);
  const [sets, setSets] = useState(() => (isLoggingMode ? buildInitialSets(planItem, lastLog) : []));
  const [restLeft, setRestLeft] = useState(0);
  const [restRunning, setRestRunning] = useState(false);

  useEffect(() => {
    if (!restRunning || restLeft <= 0) return;
    const id = window.setInterval(() => {
      setRestLeft((prev) => {
        if (prev <= 1) {
          setRestRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [restRunning, restLeft > 0]);

  function handleAdd() {
    onAddToPlan(exercise);
    setJustAdded(true);
  }

  function updateSetField(idx, field, rawValue) {
    const clean = rawValue === '' ? '' : rawValue.replace(/[^\d.]/g, '');
    setSets((prev) => prev.map((s, i) => (i === idx ? { ...s, [field]: clean } : s)));
  }

  function toggleSetDone(idx) {
    setSets((prev) => {
      const target = prev[idx];
      if (!target) return prev;
      const nextDone = !target.done;
      if (nextDone) {
        setRestLeft(defaultRest);
        setRestRunning(true);
      }
      return prev.map((s, i) => (i === idx ? { ...s, done: nextDone } : s));
    });
  }

  function addSetRow() {
    setSets((prev) => {
      const last = prev[prev.length - 1];
      return [
        ...prev,
        {
          id: `set-${prev.length}-${Date.now()}`,
          weight: last ? last.weight : '',
          reps: last ? last.reps : 10,
          done: false,
        },
      ];
    });
  }

  function removeSetRow(idx) {
    setSets((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== idx)));
  }

  function handleSaveLog() {
    const cleaned = sets.map((s) => ({
      weight: Math.max(0, Number(s.weight) || 0),
      reps: Math.max(1, Math.round(Number(s.reps) || 10)),
      done: true,
    }));
    const totalVolume = cleaned.reduce((sum, s) => sum + s.weight * s.reps, 0);
    onSaveSetLog(planItem, cleaned, Math.round(totalVolume), weightUnit);
    onClose();
  }

  const completedSetsCount = sets.filter((s) => s.done).length;
  const liveVolume = Math.round(
    sets.reduce((sum, s) => {
      const w = Number(s.weight) || 0;
      const r = Number(s.reps) || 0;
      return s.done ? sum + w * r : sum;
    }, 0),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center bg-[#050706]/95 min-[520px]:absolute min-[520px]:rounded-[36px]"
      role="dialog"
      aria-modal="true"
      aria-label={exercise.name}
    >
      <div
        className="flex h-full w-full max-w-[420px] flex-col px-5 pt-5 pb-6"
        style={{
          background:
            'radial-gradient(ellipse 95% 42% at 50% -4%, #101A10 0%, rgba(16,26,16,0.22) 45%, #050706 78%), #050706',
        }}
      >
        <div className="flex items-center justify-between text-[12px] text-[#A4AEA5]">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-[#F4F7F2] hover:opacity-80 transition-opacity cursor-pointer"
          >
            <ArrowLeft size={18} strokeWidth={1.75} />
            <span className="text-[13px] font-medium">Back</span>
          </button>
          <span>
            {exercise.equipment} · {exercise.muscle}
          </span>
        </div>

        <div className="mt-4 flex items-start justify-between gap-3">
          <h1 className="text-[26px] font-bold leading-[1.08] tracking-[-0.03em] text-[#F4F7F2]">
            {exercise.name}
          </h1>
          {isLoggingMode && onChangeWeightUnit && (
            <button
              type="button"
              onClick={() => onChangeWeightUnit(weightUnit === 'kg' ? 'lb' : 'kg')}
              className="tabular shrink-0 rounded-full border border-white/[0.12] bg-[#0E1410] px-2.5 py-1 text-[11px] font-semibold text-[#F4F7F2] hover:border-[#B7FF00]/60 cursor-pointer"
            >
              {weightUnit}
            </button>
          )}
        </div>

        {isLoggingMode && (
          <div className="mt-3.5 flex items-center gap-1 rounded-[14px] border border-white/[0.09] bg-[#0E1410] p-1">
            <button
              type="button"
              onClick={() => setModalTab('log')}
              className="flex-1 rounded-[10px] py-2 text-[12px] font-semibold transition-colors cursor-pointer"
              style={{
                background: modalTab === 'log' ? '#151F16' : 'transparent',
                color: modalTab === 'log' ? '#B7FF00' : '#A4AEA5',
              }}
            >
              Log Sets
            </button>
            <button
              type="button"
              onClick={() => setModalTab('demo')}
              className="flex-1 rounded-[10px] py-2 text-[12px] font-semibold transition-colors cursor-pointer"
              style={{
                background: modalTab === 'demo' ? '#151F16' : 'transparent',
                color: modalTab === 'demo' ? '#B7FF00' : '#A4AEA5',
              }}
            >
              Form & Demo
            </button>
          </div>
        )}

        <div className="scroll-area mt-4 flex-1 pb-4">
          {modalTab === 'log' && isLoggingMode ? (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between text-[12px] text-[#A4AEA5]">
                <span>Target: {planItem.setsReps || '3 × 10'}</span>
                <span className="tabular">
                  {lastLog?.sets?.length ? 'Pre-filled from last log' : `Rest: ${defaultRest}s`}
                </span>
              </div>

              <div className="gymmo-card overflow-hidden p-3">
                <div className="grid grid-cols-[28px_1fr_1fr_36px_26px] items-center gap-2 pb-2 text-[10px] font-semibold tracking-wide text-[#A4AEA5] uppercase">
                  <span>Set</span>
                  <span>Weight ({weightUnit})</span>
                  <span>Reps</span>
                  <span className="text-center">Done</span>
                  <span />
                </div>

                <div className="divide-y divide-white/[0.06]">
                  {sets.map((s, idx) => (
                    <div
                      key={s.id}
                      className="grid grid-cols-[28px_1fr_1fr_36px_26px] items-center gap-2 py-2"
                    >
                      <span className="tabular text-[12px] font-bold text-[#A4AEA5]">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        inputMode="decimal"
                        placeholder="0"
                        value={s.weight}
                        onChange={(e) => updateSetField(idx, 'weight', e.target.value)}
                        className="tabular h-9 w-full rounded-[10px] border border-white/[0.1] bg-[#050706]/80 px-2.5 text-[13px] font-semibold text-[#F4F7F2] placeholder:text-[#A4AEA5]/40 outline-none focus:border-[#B7FF00]/70"
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="10"
                        value={s.reps}
                        onChange={(e) => updateSetField(idx, 'reps', e.target.value)}
                        className="tabular h-9 w-full rounded-[10px] border border-white/[0.1] bg-[#050706]/80 px-2.5 text-[13px] font-semibold text-[#F4F7F2] placeholder:text-[#A4AEA5]/40 outline-none focus:border-[#B7FF00]/70"
                      />
                      <button
                        type="button"
                        onClick={() => toggleSetDone(idx)}
                        aria-label={`Mark set ${idx + 1} complete`}
                        className="mx-auto flex h-8 w-8 items-center justify-center rounded-[8px] transition-colors cursor-pointer"
                        style={{
                          backgroundColor: s.done ? '#B7FF00' : 'transparent',
                          border: s.done
                            ? '1.5px solid #B7FF00'
                            : '1.5px solid rgba(164, 174, 165, 0.5)',
                          color: '#101800',
                        }}
                      >
                        {s.done && <Check size={14} strokeWidth={2.75} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSetRow(idx)}
                        disabled={sets.length <= 1}
                        aria-label={`Remove set ${idx + 1}`}
                        className="flex h-6 w-6 items-center justify-center rounded-full text-[#A4AEA5]/60 hover:text-[#F4F7F2] disabled:opacity-25 cursor-pointer"
                      >
                        <X size={13} strokeWidth={2} />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={addSetRow}
                  className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-[10px] border border-dashed border-white/[0.14] py-2 text-[12px] font-semibold text-[#A4AEA5] transition-colors hover:border-[#B7FF00]/50 hover:text-[#F4F7F2] cursor-pointer"
                >
                  <Plus size={14} strokeWidth={2} />
                  <span>Add Set</span>
                </button>
              </div>

              {/* Per-set rest countdown bar */}
              {restRunning && restLeft > 0 ? (
                <div className="flex items-center justify-between rounded-[14px] border border-[#B7FF00]/35 bg-[#101A10] px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <Clock size={14} strokeWidth={2} className="text-[#B7FF00]" />
                    <span className="tabular text-[13px] font-bold text-[#F4F7F2]">
                      Rest · {formatTimer(restLeft)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRestLeft((prev) => prev + 15)}
                      className="tabular rounded-full border border-white/[0.14] px-2.5 py-1 text-[11px] font-semibold text-[#F4F7F2] cursor-pointer"
                    >
                      +15s
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRestRunning(false);
                        setRestLeft(0);
                      }}
                      className="text-[11px] font-semibold text-[#A4AEA5] hover:text-[#F4F7F2] cursor-pointer"
                    >
                      Skip
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between px-1 text-[12px] text-[#A4AEA5]">
                  <span className="tabular">
                    {completedSetsCount} / {sets.length} sets checked
                  </span>
                  <span className="tabular font-semibold text-[#F4F7F2]">
                    {liveVolume > 0 ? `${liveVolume.toLocaleString()} ${weightUnit} volume` : 'Bodyweight / 0 vol'}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="gymmo-card relative overflow-hidden p-1.5">
                <ExerciseDemo
                  name={exercise.name}
                  gifUrl={exercise.gifUrl}
                  frameUrls={exercise.frameUrls}
                  playing={playing}
                  onModeChange={setDemoMode}
                  className="aspect-[4/3] w-full rounded-[15px]"
                />
                <div className="mt-1.5 flex items-center justify-between px-2.5 py-1.5">
                  <span className="text-[11px] font-medium text-[#A4AEA5]">
                    {demoMode === 'gif'
                      ? 'Looping open-dataset GIF'
                      : demoMode === 'frames'
                        ? 'Looping demo · 0.8s cycle'
                        : 'Offline preview'}
                  </span>
                  {demoMode !== 'fallback' && (
                    <button
                      type="button"
                      onClick={() => setPlaying((p) => !p)}
                      aria-label={playing ? 'Pause demo' : 'Play demo'}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-white/[0.12] bg-[#050706]/80 text-[#F4F7F2] cursor-pointer"
                    >
                      {playing ? (
                        <Pause size={12} strokeWidth={2} />
                      ) : (
                        <Play size={12} strokeWidth={2} className="ml-0.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 flex divide-x divide-white/[0.08] border-y border-white/[0.08] py-3">
                <div className="flex-1 pr-2">
                  <p className="text-[10px] font-semibold tracking-wide text-[#A4AEA5] uppercase">
                    Target
                  </p>
                  <p className="mt-0.5 text-[13px] font-semibold text-[#F4F7F2]">
                    {exercise.rawTarget}
                  </p>
                </div>
                <div className="flex-1 px-2.5">
                  <p className="text-[10px] font-semibold tracking-wide text-[#A4AEA5] uppercase">
                    Also
                  </p>
                  <p className="mt-0.5 truncate text-[13px] font-semibold text-[#F4F7F2]">
                    {exercise.secondaryMuscles?.length
                      ? exercise.secondaryMuscles.join(', ')
                      : 'Stabilizers'}
                  </p>
                </div>
                <div className="flex-1 pl-2.5">
                  <p className="text-[10px] font-semibold tracking-wide text-[#A4AEA5] uppercase">
                    Level
                  </p>
                  <p className="mt-0.5 text-[13px] font-semibold text-[#F4F7F2]">
                    {exercise.level || 'Beginner'}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <h2 className="text-[13px] font-semibold tracking-wide text-[#A4AEA5] uppercase">
                  Form cues
                </h2>
                <ol className="mt-3 space-y-3.5">
                  {(exercise.instructions || []).slice(0, 6).map((cue, idx) => (
                    <li key={idx} className="flex gap-3">
                      <span className="tabular mt-0.5 shrink-0 text-[12px] font-bold text-[#B7FF00]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <p className="text-[14px] leading-[1.45] text-[#F4F7F2]/90">{cue}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </>
          )}
        </div>

        <div className="pt-3">
          {isLoggingMode ? (
            <button type="button" onClick={handleSaveLog} className="btn-lime">
              {planItem.completed ? 'Update Set Log' : 'Save & Complete Exercise'}
            </button>
          ) : justAdded || alreadyInPlan ? (
            <button type="button" onClick={onClose} className="btn-secondary w-full min-h-[50px]">
              <Check size={16} strokeWidth={2.2} className="text-[#B7FF00]" />
              <span>Added to Today&apos;s Plan</span>
            </button>
          ) : (
            <button type="button" onClick={handleAdd} className="btn-lime">
              Add to Today&apos;s Plan
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
