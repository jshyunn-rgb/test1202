import { useRef, useState } from 'react';
import { ArrowRight, ImageOff, MoveHorizontal } from 'lucide-react';

interface BeforeAfterShowcaseProps {
  onConsult: () => void;
}

export function BeforeAfterShowcase({ onConsult }: BeforeAfterShowcaseProps) {
  const [split, setSplit] = useState<number>(50);
  const [isDragging, setIsDragging] = useState(false);
  const [beforeFailed, setBeforeFailed] = useState(false);
  const [afterFailed, setAfterFailed] = useState(false);

  const frameRef = useRef<HTMLDivElement>(null);

  const clampSplit = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

  const updateFromClientX = (clientX: number) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = ((clientX - rect.left) / rect.width) * 100;
    setSplit(clampSplit(ratio));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleSliderKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSplit((prev) => clampSplit(prev - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSplit((prev) => clampSplit(prev + 5));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSplit(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setSplit(100);
    }
  };

  const quickButtons = [
    { label: '디지털압력계만', value: 100 },
    { label: '50 : 50 비교', value: 50 },
    { label: '디지털차압계만', value: 0 },
  ];

  const specs = [
    { label: '소재', value: '원목 / 스틸' },
    { label: '치수', value: 'W 1200 × D 600 × H 750 mm', mono: true },
    { label: '제작 기간', value: '약 2~3주' },
  ];

  return (
    <section
      aria-labelledby="before-after-heading"
      className="rounded-xl border border-slate-700/80 bg-[#243247] p-4 sm:p-6"
    >
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b border-slate-700/80 pb-4">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#06B6D4]">SENS I · 제품 비교</p>
          <h2 id="before-after-heading" className="mt-1 text-lg font-bold text-white sm:text-xl">
            디지털압력계 · 디지털차압계
          </h2>
        </div>
        <div className="text-xs font-medium text-[#CBD5E1] tabular-nums sm:text-sm">
          분할 비율{' '}
          <span className="font-mono font-semibold text-[#06B6D4]">{split}%</span>
        </div>
      </div>

      {/* Interactive Before / After Frame */}
      <div
        ref={frameRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        aria-label="Before After 비교 프레임"
        className="relative aspect-[16/10] w-full cursor-ew-resize select-none overflow-hidden rounded-xl border border-slate-700 bg-[#111827] touch-none"
      >
        {/* After Layer (Background) */}
        <div className="absolute inset-0 h-full w-full bg-gradient-to-b from-[#CDCDCD] to-[#C2C2C2]">
          {!afterFailed ? (
            <img
              src="/images/ba2_after.jpeg"
              alt="디지털차압계"
              draggable={false}
              referrerPolicy="no-referrer"
              onError={() => setAfterFailed(true)}
              className="pointer-events-none h-full w-full select-none object-contain"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#1B2638] p-4 text-center text-[#CBD5E1]">
              <ImageOff className="h-8 w-8 text-slate-400" />
              <p className="text-sm font-medium">이미지를 불러오지 못했습니다</p>
            </div>
          )}
        </div>

        {/* Before Layer (Clipped Overlay) */}
        <div
          className="absolute inset-0 h-full w-full bg-gradient-to-b from-[#CDCDCD] to-[#C2C2C2]"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        >
          {!beforeFailed ? (
            <img
              src="/images/ba2_before.png"
              alt="디지털압력계"
              draggable={false}
              referrerPolicy="no-referrer"
              onError={() => setBeforeFailed(true)}
              className="pointer-events-none h-full w-full select-none object-contain"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#111827] p-4 text-center text-[#CBD5E1]">
              <ImageOff className="h-8 w-8 text-slate-400" />
              <p className="text-sm font-medium">이미지를 불러오지 못했습니다</p>
            </div>
          )}
        </div>

        {/* Corner Labels */}
        <span
          className={`pointer-events-none absolute bottom-3 left-3 z-10 rounded-lg bg-[#111827]/85 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-opacity duration-150 sm:bottom-4 sm:left-4 sm:text-sm ${
            split < 15 ? 'opacity-0' : 'opacity-100'
          }`}
        >
          디지털압력계
        </span>
        <span
          className={`pointer-events-none absolute bottom-3 right-3 z-10 rounded-lg bg-[#0891B2]/95 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-opacity duration-150 sm:bottom-4 sm:right-4 sm:text-sm ${
            split > 85 ? 'opacity-0' : 'opacity-100'
          }`}
        >
          디지털차압계
        </span>

        {/* Split Line & Draggable Handle */}
        <div
          className="pointer-events-none absolute top-0 bottom-0 z-20 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.45)]"
          style={{ left: `${split}%`, transform: 'translateX(-50%)' }}
        >
          <button
            type="button"
            role="slider"
            tabIndex={0}
            aria-label="디지털압력계와 디지털차압계 비교 조절"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={split}
            onKeyDown={handleSliderKeyDown}
            className="pointer-events-auto absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize touch-none items-center justify-center rounded-full border-2 border-[#06B6D4] bg-[#111827] text-[#06B6D4] shadow-lg transition-transform hover:scale-105 active:scale-95"
          >
            <MoveHorizontal className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Bottom Controls & Specs */}
      <div className="mt-4 space-y-4">
        {/* Range Slider */}
        <div className="flex items-center gap-3">
          <span className="w-10 text-right font-mono text-xs font-medium text-slate-400 tabular-nums">
            0%
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={split}
            onChange={(e) => setSplit(clampSplit(Number(e.target.value)))}
            aria-label="비교 분할 비율 슬라이더"
            className="h-2 w-full cursor-pointer rounded-lg bg-[#111827] accent-[#06B6D4]"
          />
          <span className="w-10 font-mono text-xs font-medium text-slate-400 tabular-nums">
            100%
          </span>
        </div>

        {/* 3 Quick Preset Buttons */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {quickButtons.map((btn) => {
            const active = split === btn.value;
            return (
              <button
                key={btn.value}
                type="button"
                onClick={() => setSplit(btn.value)}
                aria-pressed={active}
                className={`min-h-[44px] whitespace-nowrap rounded-lg border px-2 py-2.5 text-xs font-semibold transition-colors sm:px-3 sm:text-sm ${
                  active
                    ? 'border-[#06B6D4] bg-[#0891B2]/25 text-white'
                    : 'border-slate-600/80 bg-[#111827] text-[#CBD5E1] hover:border-slate-400 hover:text-white'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>

        {/* 3 Spec Columns */}
        <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-3">
          {specs.map((spec) => (
            <div
              key={spec.label}
              className="rounded-lg border border-slate-700/80 bg-[#111827] px-4 py-3"
            >
              <div className="text-xs font-medium text-slate-400">{spec.label}</div>
              <div
                className={`mt-1 text-sm font-semibold text-white ${
                  spec.mono ? 'font-mono tabular-nums' : ''
                }`}
              >
                {spec.value}
              </div>
            </div>
          ))}
        </div>

        {/* Consultation CTA */}
        <div className="pt-1">
          <button
            type="button"
            onClick={onConsult}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#0891B2] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#06B6D4] sm:text-base"
          >
            <span className="whitespace-nowrap">이 제품으로 상담하기</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </button>
        </div>
      </div>
    </section>
  );
}
