import { useState } from 'react';
import { FileText, CheckSquare, Square, AlertTriangle, CheckCircle2, Cpu } from 'lucide-react';
import type { CandidateResult, CatalogProductRecord } from '../types/sensor';

interface CandidateCardProps {
  candidate: CandidateResult;
  isSelectedForCompare: boolean;
  compareLimitReached: boolean;
  onToggleCompare: (model: string) => void;
  onOpenPdf: (product: CatalogProductRecord) => void;
}

export function CandidateCard({
  candidate,
  isSelectedForCompare,
  compareLimitReached,
  onToggleCompare,
  onOpenPdf,
}: CandidateCardProps) {
  const { product, matchStatus, matchedVariantLabel, matchedDiscreteRatings, selectionReasons, verificationItems, sourceCitations } = candidate;
  const [imgFailed, setImgFailed] = useState(false);

  const imageSrc = product.image.startsWith('/') ? product.image : `/${product.image}`;
  const isDisabledCompare = !isSelectedForCompare && compareLimitReached;

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-700/80 bg-[#243247]">
      {/* Top Header + Image + Catalog Summary */}
      <div className="flex flex-col gap-4 p-4 sm:p-5 md:flex-row">
        {/* Product Image */}
        <div className="flex h-40 w-full shrink-0 items-center justify-center rounded-lg bg-[#D9DFE7] p-3 md:h-44 md:w-44">
          {!imgFailed ? (
            <img
              src={imageSrc}
              alt={`${product.manufacturer} ${product.model} 제품 사진`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center text-slate-600">
              <Cpu className="h-8 w-8" />
              <span className="mt-1 font-mono text-xs">{product.model}</span>
            </div>
          )}
        </div>

        {/* Model Info + Verbatim Catalog Specs */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-1 border-b border-slate-700/70 pb-3 sm:flex-row sm:items-baseline sm:justify-between">
            <div>
              <h3 className="text-lg font-bold tracking-tight text-white sm:text-xl">
                {product.model}
              </h3>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#CBD5E1]">
                <span>제조사: {product.manufacturer}</span>
                <span aria-hidden="true">·</span>
                <span>카탈로그 분류: {product.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-slate-300">
                  출처: {product.source} p.{product.source_page}
                </span>
              </div>
            </div>

            <div className="text-xs font-semibold">
              {matchStatus === 'conditional' ? (
                <span className="text-amber-300">조건부 1차 후보 · 추가 기술 검토 필요</span>
              ) : (
                <span className="text-[#06B6D4]">1차 후보 · 주문 옵션 확인 필요</span>
              )}
            </div>
          </div>

          {matchedVariantLabel && (
            <p className="mt-2.5 text-xs font-medium text-[#06B6D4]">
              선별 기준: {matchedVariantLabel}
            </p>
          )}

          {matchedDiscreteRatings && matchedDiscreteRatings.length > 0 && (
            <p className="mt-1 font-mono text-xs text-slate-200 tabular-nums">
              포함 등록 정격: {matchedDiscreteRatings.join(', ')}
            </p>
          )}

          {/* Verbatim Catalog Specifications */}
          <dl className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-slate-400">카탈로그 측정 범위</dt>
              <dd className="mt-0.5 font-mono text-white tabular-nums break-words">
                {product.range_catalog}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">카탈로그 정밀도</dt>
              <dd className="mt-0.5 font-mono text-white tabular-nums break-words">
                {product.accuracy_catalog}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">출력 사양</dt>
              <dd className="mt-0.5 text-slate-100 break-words">{product.output_catalog}</dd>
            </div>
            <div>
              <dt className="text-slate-400">사용 / 주위 온도</dt>
              <dd className="mt-0.5 font-mono text-slate-100 tabular-nums break-words">
                {product.operating_temperature_catalog}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-slate-400">접액 / 보호관 재질</dt>
              <dd className="mt-0.5 text-slate-100 break-words">{product.materials_catalog}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-slate-400">카탈로그 비고 및 각주</dt>
              <dd className="mt-0.5 leading-relaxed text-[#CBD5E1] break-words">{product.notes}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Selection Reasons & Additional Verification Items */}
      <div className="grid grid-cols-1 gap-4 border-t border-slate-700/80 bg-[#1B2638]/70 p-4 sm:p-5 lg:grid-cols-2">
        <div>
          <h4 className="flex items-center gap-1.5 text-xs font-semibold text-[#06B6D4]">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            후보 선정 이유
          </h4>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-200">
            {selectionReasons.map((reason, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#06B6D4]" aria-hidden="true" />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            추가 확인 사항 (적용 전 기술 검토 필수)
          </h4>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#CBD5E1]">
            {verificationItems.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2.5 font-mono text-[11px] text-slate-400">
            참조 문서: {sourceCitations.join(' / ')}
          </p>
        </div>
      </div>

      {/* Card Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-700/80 px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={() => onToggleCompare(product.model)}
          disabled={isDisabledCompare}
          aria-pressed={isSelectedForCompare}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
            isSelectedForCompare
              ? 'border-[#06B6D4] bg-[#0891B2]/20 text-white'
              : isDisabledCompare
                ? 'cursor-not-allowed border-slate-700 bg-transparent text-slate-500'
                : 'border-slate-600 bg-[#111827] text-[#CBD5E1] hover:border-slate-400 hover:text-white'
          }`}
        >
          {isSelectedForCompare ? (
            <CheckSquare className="h-4 w-4 text-[#06B6D4]" />
          ) : (
            <Square className="h-4 w-4" />
          )}
          <span className="whitespace-nowrap">
            {isSelectedForCompare
              ? '비교 선택됨'
              : isDisabledCompare
                ? '비교 최대 3개 선택됨'
                : '사양 비교 선택'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onOpenPdf(product)}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#0891B2] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#06B6D4]"
        >
          <FileText className="h-4 w-4" />
          <span className="whitespace-nowrap">PDF 보기</span>
        </button>
      </div>
    </article>
  );
}
