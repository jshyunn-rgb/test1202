import { useEffect } from 'react';
import { Download, ExternalLink, X } from 'lucide-react';
import type { CatalogProductRecord } from '../types/sensor';

interface PdfPreviewModalProps {
  product: CatalogProductRecord | null;
  onClose: () => void;
}

export function PdfPreviewModal({ product, onClose }: PdfPreviewModalProps) {
  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const pdfUrl = product.catalog.startsWith('/') ? product.catalog : `/${product.catalog}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-700 bg-[#243247] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <h2 id="pdf-modal-title" className="truncate text-base font-bold text-white">
              {product.model} 카탈로그 원문 ({product.source})
            </h2>
            <p className="mt-0.5 text-xs text-[#CBD5E1]">
              제조사: {product.manufacturer} · 기본 참조 페이지 p.{product.source_page}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-600 bg-[#111827] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-slate-400 hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="whitespace-nowrap">새 탭</span>
            </a>
            <a
              href={pdfUrl}
              download={product.source}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0891B2] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#06B6D4]"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="whitespace-nowrap">다운로드</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="PDF 미리보기 닫기"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="relative flex-1 bg-[#111827]">
          <iframe
            src={pdfUrl}
            title={`${product.model} PDF 카탈로그`}
            className="h-full w-full border-0"
          />
        </div>

        <div className="border-t border-slate-700 bg-[#1B2638] px-4 py-2.5 text-[11px] text-[#CBD5E1]">
          모바일 브라우저에서 내장 PDF 뷰어가 보이지 않을 경우 상단의 &apos;새 탭&apos; 또는
          &apos;다운로드&apos; 버튼으로 카탈로그 원문을 확인하세요.
        </div>
      </div>
    </div>
  );
}
