import { useEffect } from 'react';
import { Phone, ExternalLink, X, Info } from 'lucide-react';
import { SENS_I_CONTACT } from '../config/contact';

interface InquiryModalProps {
  open: boolean;
  onClose: () => void;
}

export function InquiryModal({ open, onClose }: InquiryModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const hasPhone = SENS_I_CONTACT.phone.trim().length > 0;
  const hasUrl = SENS_I_CONTACT.inquiryUrl.trim().length > 0;
  const hasContact = hasPhone || hasUrl;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-slate-700 bg-[#243247] p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-700/80 pb-3">
          <div>
            <h2 id="inquiry-modal-title" className="text-lg font-bold text-white">
              기술 상담 및 견적 문의
            </h2>
            <p className="mt-0.5 text-xs text-[#CBD5E1]">운영 브랜드: {SENS_I_CONTACT.brandName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {!hasContact ? (
            <div className="rounded-lg border border-slate-600/80 bg-[#111827] p-4">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#06B6D4]" />
                <div className="space-y-2 text-sm">
                  <p className="font-semibold text-white">{SENS_I_CONTACT.noticeWhenEmpty}</p>
                  <p className="text-xs leading-relaxed text-[#CBD5E1]">
                    본 연습용 정적 앱에는 개인정보 입력 폼이나 서버 전송 기능이 포함되어 있지
                    않습니다. SENS I 공식 상담 전화번호 또는 문의 URL 등록 후 이용하실 수 있습니다.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {hasPhone && (
                <a
                  href={`tel:${SENS_I_CONTACT.phone}`}
                  className="flex min-h-[48px] items-center justify-between rounded-lg border border-slate-600 bg-[#111827] px-4 py-3 text-sm font-medium text-white transition-colors hover:border-[#06B6D4]"
                >
                  <span className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 text-[#06B6D4]" />
                    전화 상담
                  </span>
                  <span className="font-mono text-[#06B6D4]">{SENS_I_CONTACT.phone}</span>
                </a>
              )}
              {hasUrl && (
                <a
                  href={SENS_I_CONTACT.inquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[48px] items-center justify-between rounded-lg bg-[#0891B2] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#06B6D4]"
                >
                  <span>온라인 기술 상담 및 견적 요청</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          )}

          <p className="text-[11px] leading-relaxed text-slate-400">
            추천 결과는 등록된 카탈로그 기준의 1차 후보이며, 실제 발주 및 현장 적용 전 정격·접액
            재질·인증·포트 옵션에 대한 기술 검토가 필요합니다.
          </p>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-lg bg-[#0891B2] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#06B6D4]"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
}
