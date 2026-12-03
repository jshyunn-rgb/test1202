import { useEffect, useState } from 'react';
import { Phone, Mail, User, ExternalLink, X, Info, Copy, Check } from 'lucide-react';
import { SENS_I_CONTACT } from '../config/contact';

interface InquiryModalProps {
  open: boolean;
  onClose: () => void;
}

export function InquiryModal({ open, onClose }: InquiryModalProps) {
  const [copiedField, setCopiedField] = useState<'phone' | 'email' | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const hasName = SENS_I_CONTACT.contactName.trim().length > 0;
  const hasPhone = SENS_I_CONTACT.phone.trim().length > 0;
  const hasEmail = SENS_I_CONTACT.email.trim().length > 0;
  const hasUrl = SENS_I_CONTACT.inquiryUrl.trim().length > 0;
  const hasContact = hasPhone || hasEmail || hasUrl;

  const handleCopy = async (field: 'phone' | 'email', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 1800);
    } catch {
      // Clipboard API unavailable; direct tel/mailto links remain clickable
    }
  };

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
              {hasName && (
                <div className="flex min-h-[48px] items-center justify-between rounded-lg border border-slate-700 bg-[#111827] px-4 py-3 text-sm">
                  <span className="flex items-center gap-2.5 text-[#CBD5E1]">
                    <User className="h-4 w-4 text-[#06B6D4]" />
                    담당자
                  </span>
                  <span className="font-semibold text-white">{SENS_I_CONTACT.contactName}</span>
                </div>
              )}

              {hasPhone && (
                <div className="flex min-h-[48px] items-center justify-between gap-2 rounded-lg border border-slate-600 bg-[#111827] px-4 py-2.5 text-sm">
                  <a
                    href={`tel:${SENS_I_CONTACT.phone}`}
                    className="flex min-w-0 flex-1 items-center justify-between gap-2 text-white transition-colors hover:text-[#06B6D4]"
                  >
                    <span className="flex shrink-0 items-center gap-2.5 text-[#CBD5E1]">
                      <Phone className="h-4 w-4 text-[#06B6D4]" />
                      연락처
                    </span>
                    <span className="truncate font-mono font-semibold text-[#06B6D4] tabular-nums">
                      {SENS_I_CONTACT.phone}
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy('phone', SENS_I_CONTACT.phone)}
                    aria-label="전화번호 복사"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-700 text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
                  >
                    {copiedField === 'phone' ? (
                      <Check className="h-4 w-4 text-[#06B6D4]" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
              )}

              {hasEmail && (
                <div className="flex min-h-[48px] items-center justify-between gap-2 rounded-lg border border-slate-600 bg-[#111827] px-4 py-2.5 text-sm">
                  <a
                    href={`mailto:${SENS_I_CONTACT.email}`}
                    className="flex min-w-0 flex-1 items-center justify-between gap-2 text-white transition-colors hover:text-[#06B6D4]"
                  >
                    <span className="flex shrink-0 items-center gap-2.5 text-[#CBD5E1]">
                      <Mail className="h-4 w-4 text-[#06B6D4]" />
                      이메일
                    </span>
                    <span className="truncate font-mono text-xs font-medium text-[#06B6D4] sm:text-sm">
                      {SENS_I_CONTACT.email}
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy('email', SENS_I_CONTACT.email)}
                    aria-label="이메일 복사"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-700 text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
                  >
                    {copiedField === 'email' ? (
                      <Check className="h-4 w-4 text-[#06B6D4]" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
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
