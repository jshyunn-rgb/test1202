import { useEffect, useRef, useState } from 'react';
import { Minus, Pause, Play, Plus, Volume1, Volume2, VolumeX } from 'lucide-react';

const DEFAULT_VOLUME = 0.35;

export function BackgroundMusicPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const userPausedRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [needsGesture, setNeedsGesture] = useState(false);
  const [volume, setVolume] = useState<number>(DEFAULT_VOLUME);
  const [isMuted, setIsMuted] = useState(false);
  const [volumeOpen, setVolumeOpen] = useState(false);

  // Initialize audio & attempt autoplay on mount
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = DEFAULT_VOLUME;
    audio.loop = true;

    let gestureListenersAttached = false;

    const removeGestureListeners = () => {
      if (!gestureListenersAttached) return;
      gestureListenersAttached = false;
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };

    const handleFirstGesture = (e: Event) => {
      const target = e.target as Node | null;
      if (target && containerRef.current?.contains(target)) {
        // Explicit click on the player itself is handled by its button
        removeGestureListeners();
        return;
      }
      if (userPausedRef.current) {
        removeGestureListeners();
        return;
      }
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setNeedsGesture(false);
          removeGestureListeners();
        })
        .catch(() => {
          // Keep awaiting valid user gesture
        });
    };

    const tryAutoplay = async () => {
      try {
        await audio.play();
        setIsPlaying(true);
        setNeedsGesture(false);
      } catch {
        setIsPlaying(false);
        setNeedsGesture(true);
        gestureListenersAttached = true;
        window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
        window.addEventListener('keydown', handleFirstGesture, { passive: true });
      }
    };

    void tryAutoplay();

    return () => {
      removeGestureListeners();
      audio.pause();
    };
  }, []);

  // Sync volume & mute state to <audio>
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = isMuted;
    audio.volume = volume;
  }, [volume, isMuted]);

  // Close volume panel on outside click or Escape
  useEffect(() => {
    if (!volumeOpen) return;
    const handleOutside = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setVolumeOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setVolumeOpen(false);
    };
    window.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [volumeOpen]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      userPausedRef.current = true;
      audio.pause();
      setIsPlaying(false);
      setVolumeOpen(false);
    } else {
      userPausedRef.current = false;
      try {
        await audio.play();
        setIsPlaying(true);
        setNeedsGesture(false);
      } catch {
        setNeedsGesture(true);
      }
    }
  };

  const updateVolume = (next: number) => {
    const clamped = Math.max(0, Math.min(1, Math.round(next * 100) / 100));
    setVolume(clamped);
    if (clamped > 0 && isMuted) {
      setIsMuted(false);
    } else if (clamped === 0) {
      setIsMuted(true);
    }
  };

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      if (volume === 0) setVolume(DEFAULT_VOLUME);
    } else {
      setIsMuted(true);
    }
  };

  const effectivePercent = isMuted ? 0 : Math.round(volume * 100);
  const VolumeIcon = isMuted || effectivePercent === 0 ? VolumeX : effectivePercent < 50 ? Volume1 : Volume2;

  return (
    <div
      ref={containerRef}
      className="fixed right-3 bottom-3 z-40 flex flex-col items-end gap-2 sm:right-5 sm:bottom-5"
    >
      <audio
        ref={audioRef}
        src="/audio/bgm.mp3"
        preload="auto"
        loop
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      {/* Expandable Volume Adjustment Popover (visible when playing & opened) */}
      {isPlaying && volumeOpen && (
        <div
          role="region"
          aria-label="배경음악 볼륨 조정"
          className="w-64 rounded-xl border border-slate-700 bg-[#1B2638]/95 p-3.5 shadow-2xl backdrop-blur-md"
        >
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-semibold text-white">볼륨 조정</span>
            <span className="font-mono text-xs font-semibold text-[#06B6D4] tabular-nums">
              {effectivePercent}%
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateVolume(effectivePercent / 100 - 0.1)}
              aria-label="볼륨 낮추기"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-600 bg-[#111827] text-[#CBD5E1] transition-colors hover:border-slate-400 hover:text-white"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>

            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={effectivePercent}
              onChange={(e) => updateVolume(Number(e.target.value) / 100)}
              aria-label="배경음악 볼륨 슬라이더"
              className="h-2 w-full cursor-pointer rounded-lg bg-[#111827] accent-[#06B6D4]"
            />

            <button
              type="button"
              onClick={() => updateVolume(effectivePercent / 100 + 0.1)}
              aria-label="볼륨 높이기"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-600 bg-[#111827] text-[#CBD5E1] transition-colors hover:border-slate-400 hover:text-white"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-700/80 pt-2.5">
            <button
              type="button"
              onClick={toggleMute}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-600 bg-[#111827] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-slate-400 hover:text-white"
            >
              <VolumeIcon className="h-3.5 w-3.5 text-[#06B6D4]" />
              <span className="whitespace-nowrap">{isMuted ? '음소거 해제' : '음소거'}</span>
            </button>
            <button
              type="button"
              onClick={() => setVolumeOpen(false)}
              className="min-h-[36px] rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:text-white"
            >
              닫기
            </button>
          </div>
        </div>
      )}

      {/* Compact Audio Control Bar */}
      <div className="flex items-center gap-1.5 rounded-xl border border-slate-700/90 bg-[#1B2638]/95 p-1.5 shadow-2xl backdrop-blur-md">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? '배경음악 일시정지' : '배경음악 재생'}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0891B2] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#06B6D4]"
        >
          {isPlaying ? (
            <>
              <Pause className="h-3.5 w-3.5 shrink-0" />
              <span className="whitespace-nowrap">음악 재생 중</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 shrink-0" />
              <span className="whitespace-nowrap">
                {needsGesture ? '음악 켜기 (터치/클릭 시 시작)' : '음악 재생'}
              </span>
            </>
          )}
        </button>

        {isPlaying && (
          <button
            type="button"
            onClick={() => setVolumeOpen((prev) => !prev)}
            aria-expanded={volumeOpen}
            aria-label="볼륨 조정 열기"
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
              volumeOpen
                ? 'border-[#06B6D4] bg-[#243247] text-white'
                : 'border-slate-600 bg-[#111827] text-[#CBD5E1] hover:border-slate-400 hover:text-white'
            }`}
          >
            <VolumeIcon className="h-4 w-4 shrink-0 text-[#06B6D4]" />
            <span className="whitespace-nowrap font-mono tabular-nums">
              볼륨 {effectivePercent}%
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
