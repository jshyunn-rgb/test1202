import { useRef, useState } from 'react';
import { Gauge, Thermometer, Wind, Waves } from 'lucide-react';
import type { SensorCategoryId } from '../types/sensor';

interface CategoryCardItem {
  id: SensorCategoryId;
  title: string;
  description: string;
  modelsHint: string;
  image: string;
  icon: typeof Gauge;
}

const CATEGORIES: CategoryCardItem[] = [
  {
    id: 'pressure',
    title: '압력',
    description: '게이지·절대·연성·차압 센서 선별',
    modelsHint: 'SCA · PHP · PSH · PXA · DPI · DPO',
    image: '/images/PHP.png',
    icon: Gauge,
  },
  {
    id: 'temperature',
    title: '온도',
    description: '고정형 TSG 3종 및 휴대용 TBH',
    modelsHint: 'TSG**A/B/C · TBH',
    image: '/images/tsg-k.png',
    icon: Thermometer,
  },
  {
    id: 'vacuum',
    title: '진공',
    description: '음압·절대압·차압 후보 선별',
    modelsHint: 'DPI · DPO · PHP · PSH · PXA',
    image: '/images/PSH.png',
    icon: Wind,
  },
  {
    id: 'level',
    title: '레벨',
    description: '압력식 접촉형 수위 센서 선별',
    modelsHint: 'PLF · PLS · PLK',
    image: '/images/plf_s_k.png',
    icon: Waves,
  },
];

interface CategorySelectorProps {
  selected: SensorCategoryId;
  onSelect: (category: SensorCategoryId) => void;
}

export function CategorySelector({ selected, onSelect }: CategorySelectorProps) {
  const [hoveredId, setHoveredId] = useState<SensorCategoryId | null>(null);
  const [tappedId, setTappedId] = useState<SensorCategoryId | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const lastPointerTypeRef = useRef<string>('mouse');

  const handlePointerEnter = (id: SensorCategoryId, pointerType: string) => {
    if (pointerType === 'mouse') {
      setHoveredId(id);
    }
  };

  const handlePointerLeave = (id: SensorCategoryId, pointerType: string) => {
    if (pointerType === 'mouse') {
      setHoveredId((prev) => (prev === id ? null : prev));
    }
  };

  const handleCardClick = (id: SensorCategoryId) => {
    const isTouch =
      lastPointerTypeRef.current !== 'mouse' ||
      (typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches);

    if (isTouch) {
      setTappedId((prev) => (prev === id ? null : id));
    }
    onSelect(id);
  };

  return (
    <section id="categories" aria-labelledby="categories-heading" className="scroll-mt-24">
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="categories-heading" className="text-lg font-semibold text-white sm:text-xl">
            제품 종류 선택
          </h2>
          <p className="mt-1 text-sm text-[#CBD5E1]">
            측정 대상 카테고리를 선택하면 해당 센서에 필요한 기술 조건 입력 항목이 표시됩니다.
          </p>
        </div>
        <p className="text-xs text-[#CBD5E1]">등록 카탈로그 9종 · 17개 모델/출력형</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {CATEGORIES.map((item) => {
          const isSelected = selected === item.id;
          const isFlipped = hoveredId === item.id || tappedId === item.id;
          const imgFailed = failedImages[item.id];
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              type="button"
              onPointerDown={(e) => {
                lastPointerTypeRef.current = e.pointerType;
              }}
              onPointerEnter={(e) => handlePointerEnter(item.id, e.pointerType)}
              onPointerLeave={(e) => handlePointerLeave(item.id, e.pointerType)}
              onClick={() => handleCardClick(item.id)}
              aria-pressed={isSelected}
              aria-label={`${item.title} - ${item.description}`}
              className="flip-card-perspective group h-52 w-full rounded-xl text-left focus-visible:outline-none sm:h-56"
            >
              <div className={`flip-card-inner ${isFlipped ? 'is-flipped' : ''}`}>
                {/* 앞면: 제품 사진 + 큰 아이콘 + 메뉴명 */}
                <div
                  className={`flip-card-face flex flex-col overflow-hidden rounded-xl border transition-colors duration-200 group-focus-visible:ring-2 group-focus-visible:ring-[#06B6D4] ${
                    isSelected
                      ? 'border-[#06B6D4] bg-[#243247] ring-1 ring-[#06B6D4]/60'
                      : 'border-slate-700/80 bg-[#243247]/90 group-hover:border-slate-500'
                  }`}
                >
                  <div className="flex h-32 w-full items-center justify-center bg-[#D9DFE7] p-3 sm:h-36">
                    {!imgFailed ? (
                      <img
                        src={item.image}
                        alt={`${item.title} 대표 센서 이미지`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-600">
                        <Icon className="h-10 w-10" />
                        <span className="mt-1 text-xs font-medium">{item.title}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 items-center justify-between gap-2 px-3.5 py-2.5 sm:px-4">
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-6 w-6 shrink-0 text-[#06B6D4] sm:h-7 sm:w-7" strokeWidth={2} />
                      <span className="text-base font-bold text-white sm:text-lg">
                        {item.title}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 text-xs font-medium ${
                        isSelected ? 'text-[#06B6D4]' : 'text-slate-400'
                      }`}
                    >
                      {isSelected ? '선택됨' : '선택'}
                    </span>
                  </div>
                </div>

                {/* 뒷면: 메뉴명, 한 줄 설명 */}
                <div
                  className={`flip-card-face flip-card-face-back flex flex-col items-center justify-center rounded-xl border p-4 text-center group-focus-visible:ring-2 group-focus-visible:ring-[#06B6D4] ${
                    isSelected
                      ? 'border-[#06B6D4] bg-[#1B2638] ring-1 ring-[#06B6D4]/60'
                      : 'border-[#06B6D4]/60 bg-[#1B2638]'
                  }`}
                >
                  <span className="text-lg font-bold text-[#06B6D4] sm:text-xl">
                    {item.title}
                  </span>
                  <p className="mt-2.5 text-xs leading-relaxed text-white sm:text-sm">
                    {item.description}
                  </p>
                  <p className="mt-3 font-mono text-[11px] text-slate-400">{item.modelsHint}</p>
                  <span className="mt-3 text-[11px] font-medium text-[#CBD5E1]">
                    {isSelected ? '현재 선택된 항목' : '눌러서 선택하기'}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
