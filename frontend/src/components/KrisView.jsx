import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Check, Loader2 } from 'lucide-react';
import { GOAL_META } from '../lib/storage.js';
import { QUICK_CHIPS } from '../data/kris.js';

export function KrisView({ user, messages, sending, onSendMessage, onApplyPlan }) {
  const [draft, setDraft] = useState('');
  const [slowWait, setSlowWait] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    if (!sending) {
      setSlowWait(false);
      return;
    }
    const id = window.setTimeout(() => setSlowWait(true), 4000);
    return () => window.clearTimeout(id);
  }, [sending]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, sending]);

  function handleSubmit(e) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    setDraft('');
    onSendMessage(text);
  }

  const levelDesc = user.isBeginner ? 'beginner' : 'experienced';
  const goalDesc = GOAL_META[user.goal]?.krisHint || 'building consistency';
  const setupSummary = user.daysPerWeek ? `${user.daysPerWeek} days/wk` : 'Gym split';

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-center gap-3">
          <div className="pet-sprite-wrap h-10 w-10 shrink-0 rounded-full bg-[#050706]/60">
            <img src="/kris-coach.jpg" alt="Kris coach" className="pet-sprite-img" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[28px] font-bold leading-[1.04] tracking-[-0.03em] text-[#F4F7F2]">
              Kris
            </h1>
            <p className="mt-0.5 truncate text-[11px] text-[#A4AEA5]">
              {levelDesc} · {goalDesc} · {setupSummary}
            </p>
          </div>
        </div>

        <div className="h-scroll -mx-5 mt-3.5 flex gap-2 px-5 pb-1">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={sending}
              onClick={() => onSendMessage(chip)}
              className="shrink-0 rounded-full border border-white/[0.12] bg-[#0E1410] px-3.5 py-1.5 text-[12px] font-medium text-[#F4F7F2] transition-colors hover:border-[#B7FF00]/60 disabled:opacity-45 cursor-pointer"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      <div className="scroll-area flex-1 space-y-5 px-5 pt-2 pb-4">
        {messages.map((msg) => {
          if (msg.role === 'user') {
            return (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[82%] rounded-[16px] border border-white/[0.09] bg-[#151F16] px-4 py-2.5 text-[14px] leading-[1.4] text-[#F4F7F2]">
                  {msg.text}
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="flex flex-col items-start">
              <div className="mb-1.5 flex items-center gap-2">
                <span className="text-[11px] font-semibold tracking-wide text-[#A4AEA5] uppercase">
                  Kris
                </span>
                {msg.poweredBy === 'local' && (
                  <span className="rounded bg-white/[0.05] px-1.5 py-0.5 text-[9.5px] font-medium text-[#A4AEA5]">
                    offline fallback
                  </span>
                )}
              </div>
              <p className="max-w-[94%] text-[14px] leading-[1.5] text-[#F4F7F2]/92">
                {msg.text}
              </p>

              {msg.planItems && msg.planItems.length > 0 && (
                <div className="gymmo-card mt-3 w-full p-4">
                  <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-white/[0.08]">
                    <p className="text-[15px] font-bold text-[#F4F7F2]">
                      {msg.planTitle || 'Updated plan'}
                    </p>
                    {msg.planMinutes ? (
                      <span className="tabular text-[12px] text-[#A4AEA5]">
                        {msg.planMinutes} min
                      </span>
                    ) : null}
                  </div>

                  <ul className="divide-y divide-white/[0.07]">
                    {msg.planItems.map((item, idx) => (
                      <li
                        key={`${msg.id}-${idx}`}
                        className="flex items-center justify-between gap-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-[14px] font-semibold text-[#F4F7F2]">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-[#A4AEA5]">
                            {item.muscle} · {item.equipment}
                            {item.restTime ? ` · ${item.restTime}` : ''}
                          </p>
                        </div>
                        <span className="tabular shrink-0 text-[12px] font-semibold text-[#A4AEA5]">
                          {item.setsReps}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() =>
                      onApplyPlan(msg.id, msg.planTitle || 'Daily plan', msg.planItems)
                    }
                    className={
                      msg.sentToDashboard
                        ? 'btn-secondary mt-3 w-full min-h-[44px] text-[13px]'
                        : 'btn-lime mt-3 min-h-[44px] rounded-[12px] text-[13px]'
                    }
                  >
                    {msg.sentToDashboard ? (
                      <>
                        <Check size={15} strokeWidth={2.2} className="text-[#B7FF00]" />
                        <span>Dashboard Plan Updated</span>
                      </>
                    ) : (
                      'Update Dashboard Plan'
                    )}
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {sending && (
          <div className="flex items-center gap-2 text-[13px] text-[#A4AEA5]">
            <Loader2 size={14} strokeWidth={2} className="animate-spin text-[#B7FF00]" />
            <span>
              {slowWait ? 'Waking up Kris (first reply can take ~25s)...' : 'Kris is thinking...'}
            </span>
          </div>
        )}
        <div ref={endRef} className="h-2" />
      </div>

      <div className="px-5 pt-2 pb-[84px]">
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 rounded-[16px] border border-white/[0.1] bg-[#0E1410] p-1.5 pl-4"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            disabled={sending}
            placeholder="Swap an exercise, ask about food, or adjust..."
            className="min-w-0 flex-1 bg-transparent text-[14px] text-[#F4F7F2] placeholder:text-[#A4AEA5]/55 outline-none"
          />
          <button
            type="submit"
            disabled={!draft.trim() || sending}
            aria-label="Send message to Kris"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-[#B7FF00] text-[#101800] disabled:opacity-35 transition-opacity cursor-pointer"
          >
            <ArrowUp size={17} strokeWidth={2.25} />
          </button>
        </form>
      </div>
    </div>
  );
}
