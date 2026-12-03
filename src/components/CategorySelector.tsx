import { useState } from 'react';
import { Gauge, Thermometer, Wind, Waves } from 'lucide-react';
import type { SensorCategoryId } from '../types/sensor';

interface CategoryCardItem {
  id: SensorCategoryId;
  title: string;
  english: string;
  summary: string;
  modelsHint: string;
  image: string;
  icon: typeof Gauge;
}

const CATEGORIES: CategoryCardItem[] = [
  {
    id: 'pressure',
    title: '압력',
    english: 'Pressure',
    summary: '게이지 · 절대 · 연성 · 차압',
    modelsHint: 'SCA · PHP · PSH · PXA · DPI · DPO',
    image: '/images/PHP.png',
    icon: Gauge,
  },
  {
    id: 'temperature',
    title: '온도',
    english: 'Temperature',
    summary: '고정 설치형 TSG 3종 · 휴대용 TBH',
    modelsHint: 'TSG**A/B/C · TBH',
    image: '/images/tsg-k.png',
    icon: Thermometer,
  },
  {
    id: 'vacuum',
    title: '진공',
    english: 'Vacuum',
    summary: '게이지 음압 · 절대압 · 차압 (고진공 미등록)',
    modelsHint: 'DPI · DPO · PHP · PSH · PXA',
    image: '/images/PSH.png',
    icon: Wind,
  },
  {
    id: 'level',
    title: '레벨',
    english: 'Level',
    summary: '압력식 접촉형 (mH2O 정격 기준)',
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
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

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

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {CATEGORIES.map((item) => {
          const isSelected = selected === item.id;
          const Icon = item.icon;
          const imgFailed = failedImages[item.id];

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-pressed={isSelected}
              className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-colors duration-150 ${
                isSelected
                  ? 'border-[#06B6D4] bg-[#243247] ring-1 ring-[#06B6D4]/50'
                  : 'border-slate-700/80 bg-[#243247]/80 hover:border-slate-500 hover:bg-[#243247]'
              }`}
            >
              <div className="relative flex h-28 w-full items-center justify-center bg-[#D9DFE7] p-3 sm:h-36">
                {!imgFailed ? (
                  <img
                    src={item.image}
                    alt={`${item.title} 대표 센서 이미지`}
                    referrerPolicy="no-referrer"
                    onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
                    className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-600">
                    <Icon className="h-8 w-8" />
                    <span className="mt-1 text-xs font-medium">{item.title}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-base font-bold text-white sm:text-lg">{item.title}</span>
                    <span className="font-mono text-xs text-[#06B6D4]">{item.english}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-700/70 pt-2.5 text-[11px] text-slate-300">
                  <span className="truncate font-mono">{item.modelsHint}</span>
                  <span
                    className={`ml-2 shrink-0 font-medium ${
                      isSelected ? 'text-[#06B6D4]' : 'text-slate-400'
                    }`}
                  >
                    {isSelected ? '선택됨' : '선택'}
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
