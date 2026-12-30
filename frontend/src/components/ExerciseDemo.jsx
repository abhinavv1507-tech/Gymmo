import { useEffect, useState } from 'react';
import { Dumbbell } from 'lucide-react';

export function ExerciseDemo({
  name,
  gifUrl,
  frameUrls,
  playing = true,
  className = '',
  compact = false,
  onModeChange,
}) {
  const [gifFailed, setGifFailed] = useState(false);
  const [framesFailed, setFramesFailed] = useState({});
  const [frameIndex, setFrameIndex] = useState(0);

  const validFrames = (frameUrls || []).filter((u, idx) => Boolean(u) && !framesFailed[idx]);

  useEffect(() => {
    setGifFailed(false);
    setFramesFailed({});
    setFrameIndex(0);
  }, [gifUrl, name]);

  const useGif = Boolean(gifUrl) && !gifFailed;
  const useFrames = !useGif && validFrames.length > 0;

  useEffect(() => {
    if (useGif) onModeChange?.('gif');
    else if (useFrames) onModeChange?.('frames');
    else onModeChange?.('fallback');
  }, [useGif, useFrames, onModeChange]);

  // Cycle start/peak images every 800ms when using fallback image frames
  useEffect(() => {
    if (!useFrames || validFrames.length < 2 || !playing) return;
    const id = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % validFrames.length);
    }, 800);
    return () => window.clearInterval(id);
  }, [useFrames, validFrames.length, playing]);

  const activeFrameUrl = validFrames[frameIndex % Math.max(1, validFrames.length)];

  if (useGif && gifUrl) {
    return (
      <div className={`relative flex items-center justify-center overflow-hidden bg-[#0E1410] ${className}`}>
        <img
          src={gifUrl}
          alt={`${name} demonstration`}
          loading="lazy"
          onError={() => setGifFailed(true)}
          className="h-full w-full object-contain"
          style={{
            filter: playing ? 'contrast(1.04) brightness(0.96)' : 'contrast(0.92) brightness(0.7)',
          }}
        />
      </div>
    );
  }

  if (useFrames && activeFrameUrl) {
    return (
      <div className={`relative flex items-center justify-center overflow-hidden bg-[#0E1410] ${className}`}>
        <img
          src={activeFrameUrl}
          alt={`${name} demonstration frame ${frameIndex + 1}`}
          loading="lazy"
          onError={() => {
            const origIdx = (frameUrls || []).indexOf(activeFrameUrl);
            if (origIdx >= 0) {
              setFramesFailed((prev) => ({ ...prev, [origIdx]: true }));
            }
          }}
          className="h-full w-full object-cover transition-opacity duration-200"
          style={{
            filter: playing ? 'contrast(1.04) brightness(0.94)' : 'grayscale(0.2) brightness(0.75)',
          }}
        />
        {!compact && validFrames.length > 1 && (
          <div className="pointer-events-none absolute top-3 right-3 flex items-center gap-1 rounded-full bg-[#050706]/70 px-2 py-1">
            {validFrames.map((_, i) => (
              <span
                key={i}
                className="h-1.5 rounded-full transition-all"
                style={{
                  width: i === frameIndex % validFrames.length ? '14px' : '5px',
                  background: i === frameIndex % validFrames.length ? '#B7FF00' : 'rgba(255,255,255,0.28)',
                }}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center gap-1.5 bg-[#0E1410] text-[#A4AEA5] ${className}`}
      aria-label={`${name} preview unavailable offline`}
    >
      <Dumbbell size={compact ? 18 : 28} strokeWidth={1.75} className="opacity-65" />
      {!compact && (
        <span className="text-[11px] font-medium text-[#A4AEA5]">Demo loads when online</span>
      )}
    </div>
  );
}
