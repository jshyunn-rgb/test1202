import { useEffect, useState } from 'react';
import { Scale, MessageSquareText, Info, AlertCircle } from 'lucide-react';
import { CategorySelector } from './components/CategorySelector';
import { SensorFinderForm } from './components/SensorFinderForm';
import { CandidateCard } from './components/CandidateCard';
import { ComparisonSection } from './components/ComparisonSection';
import { InquiryModal } from './components/InquiryModal';
import { PdfPreviewModal } from './components/PdfPreviewModal';
import { BeforeAfterShowcase } from './components/BeforeAfterShowcase';
import { BackgroundMusicPlayer } from './components/BackgroundMusicPlayer';
import { SENS_I_CONTACT } from './config/contact';
import { findSensorCandidates } from './utils/sensorMatcher';
import type {
  CatalogProductRecord,
  FinderQuery,
  SearchOutcome,
  SensorCategoryId,
} from './types/sensor';

function createInitialQuery(category: SensorCategoryId): FinderQuery {
  return {
    category,
    minRange: '',
    maxRange: '',
    pressureRef: 'gauge',
    vacuumRef: 'gauge_vacuum',
    pressureUnit: category === 'vacuum' ? 'kPa' : 'kPa',
    media: 'any',
    requiredAccuracyPct: '',
    accuracyBasis: 'any',
    pressureOutput: 'any',
    ambientTempMin: '',
    ambientTempMax: '',
    processTempMin: '',
    processTempMax: '',
    wettedMaterial: '',
    portSpec: '',
    displayReq: 'any',
    explosionProof: 'any',
    diffLinePressure: '',
    diffLinePressureUnit: 'MPa',
    diffPortNote: '',
    levelUnit: 'mH2O',
    levelTankPressure: 'unknown',
    levelDensity: '',
    levelMount: 'any',
    tempUnit: 'C',
    tempApp: 'any',
    tempPower: 'any',
    tempAnalogOutput: 'any',
    tempRelay: 'any',
    tempRs485: 'any',
    tempTubeMaterial: 'any',
    tempTubeDiameter: 'any',
    tempInsertionLength: '',
    tempConnection: 'any',
  };
}

export default function App() {
  const [query, setQuery] = useState<FinderQuery>(() => createInitialQuery('pressure'));
  const [hasSearched, setHasSearched] = useState(false);
  const [outcome, setOutcome] = useState<SearchOutcome | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const [selectedCompareModels, setSelectedCompareModels] = useState<string[]>([]);
  const [showCompareTable, setShowCompareTable] = useState(false);
  const [compareHint, setCompareHint] = useState<string | null>(null);

  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [activePdfProduct, setActivePdfProduct] = useState<CatalogProductRecord | null>(null);

  useEffect(() => {
    const currentUrl = window.location.origin + window.location.pathname;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = currentUrl;
    const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (ogUrl) ogUrl.content = currentUrl;
  }, []);

  const clearResults = () => {
    setHasSearched(false);
    setOutcome(null);
    setValidationError(null);
    setSelectedCompareModels([]);
    setShowCompareTable(false);
    setCompareHint(null);
  };

  const handleSelectCategory = (category: SensorCategoryId) => {
    setQuery(createInitialQuery(category));
    clearResults();
  };

  const handleFieldChange = <K extends keyof FinderQuery>(field: K, value: FinderQuery[K]) => {
    setQuery((prev) => ({ ...prev, [field]: value }));
    // 선택 변경 시 결과 초기화
    if (hasSearched || validationError) {
      clearResults();
    }
  };

  const handleReset = () => {
    setQuery(createInitialQuery(query.category));
    clearResults();
  };

  const handleSubmit = () => {
    const result = findSensorCandidates(query);
    if (result.validationError) {
      setValidationError(result.validationError);
      setHasSearched(false);
      setOutcome(null);
      setSelectedCompareModels([]);
      setShowCompareTable(false);
      return;
    }

    setValidationError(null);
    setOutcome(result);
    setHasSearched(true);
    setSelectedCompareModels([]);
    setShowCompareTable(false);
    setCompareHint(null);
  };

  const handleToggleCompare = (model: string) => {
    setCompareHint(null);
    setSelectedCompareModels((prev) => {
      if (prev.includes(model)) {
        const next = prev.filter((m) => m !== model);
        if (next.length < 2) setShowCompareTable(false);
        return next;
      }
      if (prev.length >= 3) return prev;
      return [...prev, model];
    });
  };

  const handleOpenCompare = () => {
    if (selectedCompareModels.length < 2) {
      setCompareHint('비교할 후보 모델을 2~3개 선택해 주세요.');
      return;
    }
    setCompareHint(null);
    setShowCompareTable(true);
    requestAnimationFrame(() => {
      document.getElementById('compare')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const selectedCandidates =
    outcome?.candidates.filter((c) => selectedCompareModels.includes(c.product.model)) ?? [];

  return (
    <div className="flex min-h-screen flex-col bg-[#111827] text-white">
      {/* Top Bar: strict 3-zone contract */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#111827]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:gap-8 sm:px-6">
          <a
            href="#top"
            className="shrink-0 whitespace-nowrap text-lg font-bold tracking-tight text-white sm:text-xl"
          >
            SENS I
          </a>

          <nav
            aria-label="주요 섹션 이동"
            className="hidden items-center gap-6 text-sm font-medium text-[#CBD5E1] md:flex"
          >
            <a
              href="#categories"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-white"
            >
              제품 종류
            </a>
            <a
              href="#finder"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-white"
            >
              맞춤형 센서 찾기
            </a>
            <a
              href="#results"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-white"
            >
              후보 선별 결과
            </a>
          </nav>

          <a
            href={SENS_I_CONTACT.inquiryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0891B2] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#06B6D4] sm:px-4 sm:text-sm"
          >
            <MessageSquareText className="h-4 w-4 shrink-0" />
            <span>기술 상담 및 견적 문의</span>
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-7 sm:space-y-10 sm:px-6 sm:py-10">
        {/* Hero Section */}
        <section className="border-b border-slate-800 pb-6 sm:pb-8">
          <p className="text-xs font-semibold tracking-wide text-[#06B6D4]">
            SENS I · 카탈로그 기반 산업용 센서 1차 후보 선별
          </p>
          <h1
            className="mt-2 max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Smart Sensor Finder
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
            당신의 기술 조건에 최적화된 센서를 찾아드립니다.
          </p>
          <p className="mt-2 max-w-3xl text-xs leading-relaxed text-slate-400">
            등록된 Sensys 카탈로그(9종, 17개 모델/출력형) 원문 사양과 구조화된 규칙을 바탕으로
            압력·온도·진공·레벨 센서의 1차 후보를 선별하고 추가 기술 검토 항목을 안내합니다.
          </p>
        </section>

        {/* Before / After Interactive Comparison */}
        <BeforeAfterShowcase onConsult={() => setInquiryOpen(true)} />

        {/* Product Categories (Mobile 2x2 / Desktop 4-col) */}
        <CategorySelector selected={query.category} onSelect={handleSelectCategory} />

        {/* Core Finder Form */}
        <SensorFinderForm
          query={query}
          validationError={validationError}
          onChange={handleFieldChange}
          onSubmit={handleSubmit}
          onReset={handleReset}
        />

        {/* Results Section */}
        <section id="results" aria-labelledby="results-heading" className="scroll-mt-24 space-y-5">
          {!hasSearched ? (
            <div className="rounded-xl border border-slate-800 bg-[#1B2638]/60 p-6 text-center">
              <p className="text-sm font-medium text-[#CBD5E1]">
                측정 범위와 기술 조건을 입력한 뒤 &apos;1차 후보 센서 찾기&apos; 버튼을 눌러 주세요.
              </p>
              <p className="mt-1.5 text-xs text-slate-400">
                조건이 변경되면 이전 추천 결과는 자동으로 초기화됩니다.
              </p>
            </div>
          ) : (
            <>
              {/* Results Header + Compare Trigger */}
              <div className="flex flex-col gap-3 border-b border-slate-800 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 id="results-heading" className="text-lg font-semibold text-white sm:text-xl">
                    1차 후보 선별 결과 ({outcome?.candidates.length ?? 0}건)
                  </h2>
                  <p className="mt-1 text-xs text-[#CBD5E1]">
                    최종 적합 판정이 아닌 카탈로그 기준 1차 후보입니다. 각 모델의 추가 확인 사항과
                    PDF 원문을 반드시 검토하세요.
                  </p>
                </div>

                {outcome && outcome.candidates.length >= 2 && (
                  <div className="flex flex-col items-start gap-1 sm:items-end">
                    <button
                      type="button"
                      onClick={handleOpenCompare}
                      className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                        selectedCompareModels.length >= 2
                          ? 'bg-[#0891B2] text-white hover:bg-[#06B6D4]'
                          : 'border border-slate-600 bg-[#243247] text-[#CBD5E1] hover:border-slate-400 hover:text-white'
                      }`}
                    >
                      <Scale className="h-4 w-4 shrink-0" />
                      <span className="whitespace-nowrap">
                        제품 사양 비교 ({selectedCompareModels.length}/3)
                      </span>
                    </button>
                    {compareHint && (
                      <span className="text-xs text-amber-300">{compareHint}</span>
                    )}
                  </div>
                )}
              </div>

              {/* Global Technical Notices */}
              {outcome && outcome.globalNotices.length > 0 && (
                <div className="rounded-xl border border-slate-700/80 bg-[#1B2638] p-4">
                  <div className="flex items-start gap-2.5">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#06B6D4]" />
                    <ul className="space-y-1 text-xs leading-relaxed text-[#CBD5E1]">
                      {outcome.globalNotices.map((notice, idx) => (
                        <li key={idx}>{notice}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Empty State or Candidate List */}
              {outcome && outcome.candidates.length === 0 ? (
                <div className="rounded-xl border border-slate-700/80 bg-[#243247] p-6 text-center sm:p-8">
                  <AlertCircle className="mx-auto h-8 w-8 text-[#06B6D4]" />
                  <p className="mt-3 text-base font-semibold text-white">
                    입력하신 조건에 일치하는 제품이 없습니다. 기술 상담을 통해 확인해 주세요.
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1]">
                    등록된 카탈로그 17개 모델/출력형 범위를 벗어나거나, 동시에 충족할 수 없는 출력·정확도·매체·온도
                    조건이 포함되었을 수 있습니다.
                  </p>
                  <div className="mt-5 flex justify-center">
                    <a
                      href={SENS_I_CONTACT.inquiryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0891B2] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#06B6D4]"
                    >
                      <MessageSquareText className="h-4 w-4" />
                      <span>기술 상담 및 견적 문의</span>
                    </a>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {outcome?.candidates.map((candidate) => (
                    <CandidateCard
                      key={candidate.product.model}
                      candidate={candidate}
                      isSelectedForCompare={selectedCompareModels.includes(candidate.product.model)}
                      compareLimitReached={selectedCompareModels.length >= 3}
                      onToggleCompare={handleToggleCompare}
                      onOpenPdf={(prod) => setActivePdfProduct(prod)}
                    />
                  ))}
                </div>
              )}

              {/* Comparison Table Section */}
              {showCompareTable && selectedCandidates.length >= 2 && (
                <ComparisonSection
                  items={selectedCandidates}
                  onClose={() => setShowCompareTable(false)}
                  onRemoveItem={(model) => handleToggleCompare(model)}
                  onOpenPdf={(prod) => setActivePdfProduct(prod)}
                />
              )}
            </>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-800 bg-[#0B1120]">
        <div className="mx-auto max-w-6xl space-y-2 px-4 py-7 text-xs text-[#CBD5E1] sm:px-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold text-white">
            <span>SENS I · SENSOR + AI</span>
            <span aria-hidden="true" className="text-slate-600">
              /
            </span>
            <span className="font-normal text-[#CBD5E1]">연습용 예시 페이지</span>
          </div>
          <p className="leading-relaxed text-slate-400">
            추천 결과는 등록된 카탈로그를 기준으로 한 후보이며 실제 적용 전 기술 검토가 필요합니다.
          </p>
          <p className="text-xs text-[#CBD5E1]">
            문의 담당: {SENS_I_CONTACT.contactName} ·{' '}
            <a href={`tel:${SENS_I_CONTACT.phone}`} className="font-mono hover:text-[#06B6D4]">
              {SENS_I_CONTACT.phone}
            </a>{' '}
            ·{' '}
            <a href={`mailto:${SENS_I_CONTACT.email}`} className="font-mono hover:text-[#06B6D4]">
              {SENS_I_CONTACT.email}
            </a>
          </p>
          <p className="text-[11px] text-slate-500">
            제조사 표기(Sensys)와 운영 브랜드(SENS I)는 구분됩니다. 공개 배포 전 카탈로그 사진 및
            PDF 자산 사용 허락을 반드시 확인하세요.
          </p>
        </div>
      </footer>

      {/* Modals & Floating Audio Control */}
      <InquiryModal open={inquiryOpen} onClose={() => setInquiryOpen(false)} />
      <PdfPreviewModal product={activePdfProduct} onClose={() => setActivePdfProduct(null)} />
      <BackgroundMusicPlayer />
    </div>
  );
}
