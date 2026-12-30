import { useState } from 'react';
import { ArrowLeft, Check, Pause, Play } from 'lucide-react';
import { ExerciseDemo } from './ExerciseDemo.jsx';

export function ExerciseDetailModal({ exercise, alreadyInPlan, onClose, onAddToPlan }) {
  const [playing, setPlaying] = useState(true);
  const [demoMode, setDemoMode] = useState('gif');
  const [justAdded, setJustAdded] = useState(false);

  function handleAdd() {
    onAddToPlan(exercise);
    setJustAdded(true);
  }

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

        <div className="scroll-area mt-4 flex-1 pb-4">
          <h1 className="text-[30px] font-bold leading-[1.08] tracking-[-0.03em] text-[#F4F7F2]">
            {exercise.name}
          </h1>

          <div className="gymmo-card relative mt-4 overflow-hidden p-1.5">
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
        </div>

        <div className="pt-3">
          {justAdded || alreadyInPlan ? (
            <button type="button" onClick={onClose} className="btn-secondary w-full min-h-[50px]">
              <Check size={16} strokeWidth={2.2} className="text-[#B7FF00]" />
              <span>Added to Today's Plan</span>
            </button>
          ) : (
            <button type="button" onClick={handleAdd} className="btn-lime">
              Add to Today's Plan
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
