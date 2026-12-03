import { FileText, X } from 'lucide-react';
import type { CandidateResult, CatalogProductRecord } from '../types/sensor';

interface ComparisonSectionProps {
  items: CandidateResult[];
  onClose: () => void;
  onRemoveItem: (model: string) => void;
  onOpenPdf: (product: CatalogProductRecord) => void;
}

export function ComparisonSection({
  items,
  onClose,
  onRemoveItem,
  onOpenPdf,
}: ComparisonSectionProps) {
  if (items.length < 2) return null;

  const rows: {
    label: string;
    mono?: boolean;
    render: (c: CandidateResult) => string;
  }[] = [
    {
      label: '제조사 / 분류',
      render: (c) => `${c.product.manufacturer} · ${c.product.category}`,
    },
    {
      label: '선별 상태',
      render: (c) =>
        c.matchStatus === 'conditional'
          ? '조건부 1차 후보 (추가 검토 필요)'
          : '1차 후보 (주문 옵션 확인 필요)',
    },
    {
      label: '원문 측정 범위',
      mono: true,
      render: (c) => c.product.range_catalog,
    },
    {
      label: '포함 정격 / 선별 구간',
      mono: true,
      render: (c) =>
        c.matchedDiscreteRatings && c.matchedDiscreteRatings.length > 0
          ? c.matchedDiscreteRatings.join(', ')
          : c.matchedVariantLabel ?? '제품군 범위 내 후보 (정격 확인 필요)',
    },
    {
      label: '원문 정밀도',
      mono: true,
      render: (c) => c.product.accuracy_catalog,
    },
    {
      label: '원문 출력',
      render: (c) => c.product.output_catalog,
    },
    {
      label: '원문 사용/주위 온도',
      mono: true,
      render: (c) => c.product.operating_temperature_catalog,
    },
    {
      label: '원문 접액/보호관 재질',
      render: (c) => c.product.materials_catalog,
    },
    {
      label: '주요 옵션 및 각주',
      render: (c) => c.product.notes,
    },
    {
      label: '출처',
      mono: true,
      render: (c) => `${c.product.source} (p.${c.product.source_page})`,
    },
  ];

  return (
    <section
      id="compare"
      aria-labelledby="compare-heading"
      className="scroll-mt-24 rounded-xl border border-[#06B6D4]/60 bg-[#243247] p-4 sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/80 pb-3">
        <div>
          <h2 id="compare-heading" className="text-lg font-semibold text-white sm:text-xl">
            제품 사양 비교 ({items.length}개 후보)
          </h2>
          <p className="mt-1 text-xs text-[#CBD5E1]">
            카탈로그 원문 사양 기준 비교표입니다. 모바일 화면에서는 표 영역 내부만 좌우로 스크롤됩니다.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-600 px-3.5 py-2 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-slate-400 hover:text-white"
        >
          <X className="h-4 w-4" />
          <span className="whitespace-nowrap">비교표 닫기</span>
        </button>
      </div>

      {/* Strictly internal horizontal scroll wrapper */}
      <div className="w-full overflow-x-auto rounded-lg border border-slate-700/80 bg-[#111827]">
        <table className="w-full min-w-[600px] border-collapse text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-700 bg-[#1B2638]">
              <th
                scope="col"
                className="w-36 px-3.5 py-3 font-semibold text-[#CBD5E1] sm:w-44"
              >
                비교 항목
              </th>
              {items.map((item) => (
                <th
                  key={item.product.model}
                  scope="col"
                  className="min-w-[180px] px-3.5 py-3 align-top"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-white sm:text-base">
                        {item.product.model}
                      </div>
                      <div className="mt-0.5 text-[11px] font-normal text-slate-400">
                        {item.product.manufacturer}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.product.model)}
                      aria-label={`${item.product.model} 비교에서 제외`}
                      className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-700 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {rows.map((row) => (
              <tr key={row.label} className="align-top">
                <th
                  scope="row"
                  className="bg-[#162032] px-3.5 py-3 text-xs font-medium text-[#CBD5E1]"
                >
                  {row.label}
                </th>
                {items.map((item) => (
                  <td
                    key={item.product.model}
                    className={`px-3.5 py-3 text-xs leading-relaxed text-slate-100 ${
                      row.mono ? 'font-mono tabular-nums' : ''
                    }`}
                  >
                    {row.render(item)}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <th
                scope="row"
                className="bg-[#162032] px-3.5 py-3 text-xs font-medium text-[#CBD5E1]"
              >
                카탈로그 원문
              </th>
              {items.map((item) => (
                <td key={item.product.model} className="px-3.5 py-3">
                  <button
                    type="button"
                    onClick={() => onOpenPdf(item.product)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0891B2] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#06B6D4]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span className="whitespace-nowrap">PDF 보기</span>
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
