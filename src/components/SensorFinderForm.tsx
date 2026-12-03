import { RotateCcw, Search, AlertCircle, Info } from 'lucide-react';
import type {
  AccuracyBasis,
  DisplayRequirement,
  ExplosionProofRequirement,
  FinderQuery,
  LevelMountType,
  LevelTankPressure,
  LevelUnit,
  MediaType,
  PressureOutputOption,
  PressureReference,
  PressureUnit,
  TempAnalogOutput,
  TempApplication,
  TempConnection,
  TempPower,
  TempRelayRequirement,
  TempRs485Requirement,
  TempTubeDiameter,
  TempTubeMaterial,
  TemperatureUnit,
  VacuumReference,
} from '../types/sensor';

interface SensorFinderFormProps {
  query: FinderQuery;
  validationError: string | null;
  onChange: <K extends keyof FinderQuery>(field: K, value: FinderQuery[K]) => void;
  onSubmit: () => void;
  onReset: () => void;
}

const INPUT_CLASS =
  'min-h-[44px] w-full rounded-lg border border-slate-600/80 bg-[#111827] px-3 py-2 text-sm text-white placeholder-slate-500 transition-colors focus:border-[#06B6D4] focus:outline-none';

const LABEL_CLASS = 'mb-1.5 block text-xs font-medium text-[#CBD5E1]';

export function SensorFinderForm({
  query,
  validationError,
  onChange,
  onSubmit,
  onReset,
}: SensorFinderFormProps) {
  const isPressure = query.category === 'pressure';
  const isVacuum = query.category === 'vacuum';
  const isLevel = query.category === 'level';
  const isTemp = query.category === 'temperature';

  const isDifferential =
    (isPressure && query.pressureRef === 'differential') ||
    (isVacuum && query.vacuumRef === 'differential');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <section
      id="finder"
      aria-labelledby="finder-heading"
      className="scroll-mt-24 rounded-xl border border-slate-700/80 bg-[#243247] p-4 sm:p-6"
    >
      <div className="mb-5 flex flex-col gap-2 border-b border-slate-700/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="finder-heading" className="text-lg font-semibold text-white sm:text-xl">
            맞춤형 센서 찾기
          </h2>
          <p className="mt-1 text-xs text-[#CBD5E1] sm:text-sm">
            측정 범위는 필수 입력이며 음압(음수) 입력을 지원합니다. 조건을 변경하면 이전 선별 결과가 초기화됩니다.
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 self-start rounded-lg border border-slate-600 px-3.5 py-2 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-slate-400 hover:text-white sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="whitespace-nowrap">조건 초기화</span>
        </button>
      </div>

      {/* Category-specific engineering notices */}
      {isVacuum && (
        <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#06B6D4]/40 bg-[#111827]/80 p-3.5 text-xs leading-relaxed text-[#CBD5E1]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#06B6D4]" />
          <div>
            <span className="font-semibold text-white">전용 고진공 센서 미등록 안내:</span> 현재
            등록된 카탈로그에는 전용 고진공 제품이 없습니다. 게이지 음압(-100~0 kPa 기준), 저진공
            절대압, 또는 비부식성 가스 미차압 범위의 1차 후보만 선별합니다.
          </div>
        </div>
      )}

      {isLevel && (
        <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#06B6D4]/40 bg-[#111827]/80 p-3.5 text-xs leading-relaxed text-[#CBD5E1]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#06B6D4]" />
          <div>
            <span className="font-semibold text-white">압력식 접촉형 레벨 센서 안내:</span> 현재
            PLF/PLS/PLK 압력식 접촉형만 등록되어 있으며, 카탈로그에 명시된{' '}
            <span className="font-mono text-white">mH2O</span> 정격 기준으로만 1차 비교합니다. 액체
            밀도(비중) 및 탱크 내압 확인 전 실제 액위(m) 자동 환산을 수행하지 않습니다.
          </div>
        </div>
      )}

      {isTemp && (
        <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#06B6D4]/40 bg-[#111827]/80 p-3.5 text-xs leading-relaxed text-[#CBD5E1]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#06B6D4]" />
          <div>
            <span className="font-semibold text-white">온도 센서 등록 안내:</span> 고정 설치형
            TSG 3종(<span className="font-mono text-white">TSG**A/B/C</span>, 알람·통신 유형 구분)과
            휴대용 표시 전용 <span className="font-mono text-white">TBH</span>(AAA 배터리)가
            등록되어 있습니다. 측정 온도 범위와 주위 온도를 구분해 입력해 주세요.
          </div>
        </div>
      )}

      <form onSubmit={handleFormSubmit} noValidate className="space-y-6">
        {/* PRESSURE / VACUUM FORM */}
        {(isPressure || isVacuum) && (
          <>
            {/* Reference Selection */}
            <div>
              <span className={LABEL_CLASS}>
                {isPressure ? '압력 기준 (필수)' : '진공 압력 기준 (필수)'}
              </span>
              {isPressure ? (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(
                    [
                      { id: 'gauge', label: '게이지압 (Gauge)' },
                      { id: 'absolute', label: '절대압 (Absolute)' },
                      { id: 'compound', label: '연성압 (Compound)' },
                      { id: 'differential', label: '차압 (Differential)' },
                    ] as { id: PressureReference; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChange('pressureRef', opt.id)}
                      className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs font-medium transition-colors sm:text-sm ${
                        query.pressureRef === opt.id
                          ? 'border-[#06B6D4] bg-[#0891B2]/25 text-white'
                          : 'border-slate-600/80 bg-[#111827] text-[#CBD5E1] hover:border-slate-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(
                    [
                      { id: 'gauge_vacuum', label: '게이지 음압 (Gauge Vacuum)' },
                      { id: 'absolute', label: '절대압 (Absolute)' },
                      { id: 'differential', label: '차압 (Differential)' },
                    ] as { id: VacuumReference; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChange('vacuumRef', opt.id)}
                      className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs font-medium transition-colors sm:text-sm ${
                        query.vacuumRef === opt.id
                          ? 'border-[#06B6D4] bg-[#0891B2]/25 text-white'
                          : 'border-slate-600/80 bg-[#111827] text-[#CBD5E1] hover:border-slate-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Range + Unit */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="minRange" className={LABEL_CLASS}>
                  최소 측정값 (필수 · 음압 허용)
                </label>
                <input
                  id="minRange"
                  type="number"
                  step="any"
                  value={query.minRange}
                  onChange={(e) => onChange('minRange', e.target.value)}
                  placeholder={isDifferential || isVacuum ? '예: -100' : '예: 0'}
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                  required
                />
              </div>

              <div>
                <label htmlFor="maxRange" className={LABEL_CLASS}>
                  최대 측정값 (필수)
                </label>
                <input
                  id="maxRange"
                  type="number"
                  step="any"
                  value={query.maxRange}
                  onChange={(e) => onChange('maxRange', e.target.value)}
                  placeholder={isDifferential ? '예: 100' : '예: 10'}
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                  required
                />
              </div>

              <div>
                <label htmlFor="pressureUnit" className={LABEL_CLASS}>
                  압력 단위
                </label>
                <select
                  id="pressureUnit"
                  value={query.pressureUnit}
                  onChange={(e) => onChange('pressureUnit', e.target.value as PressureUnit)}
                  className={`${INPUT_CLASS} font-mono`}
                >
                  <option value="Pa">Pa</option>
                  <option value="kPa">kPa</option>
                  <option value="MPa">MPa</option>
                  <option value="bar">bar</option>
                </select>
              </div>
            </div>

            {/* Media, Accuracy, Output */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="media" className={LABEL_CLASS}>
                  측정 매체
                </label>
                <select
                  id="media"
                  value={query.media}
                  onChange={(e) => onChange('media', e.target.value as MediaType)}
                  className={INPUT_CLASS}
                >
                  <option value="any">미지정 / 무관</option>
                  <option value="non_corrosive_gas">비부식성 가스 (공기/질소 등)</option>
                  <option value="corrosive_gas">부식성 가스</option>
                  <option value="non_corrosive_liquid">비부식성 액체 (물/유압유 등)</option>
                  <option value="corrosive_liquid">부식성 액체 (산/알칼리/약품)</option>
                  <option value="seawater">해수</option>
                </select>
              </div>

              <div>
                <label htmlFor="requiredAccuracyPct" className={LABEL_CLASS}>
                  요구 정확도 (±% 이하, 선택)
                </label>
                <input
                  id="requiredAccuracyPct"
                  type="number"
                  step="any"
                  min="0"
                  value={query.requiredAccuracyPct}
                  onChange={(e) => onChange('requiredAccuracyPct', e.target.value)}
                  placeholder="예: 0.25"
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                />
              </div>

              <div>
                <label htmlFor="accuracyBasis" className={LABEL_CLASS}>
                  정확도 기준
                </label>
                <select
                  id="accuracyBasis"
                  value={query.accuracyBasis}
                  onChange={(e) => onChange('accuracyBasis', e.target.value as AccuracyBasis)}
                  className={INPUT_CLASS}
                >
                  <option value="any">기준 무관 (카탈로그 원문 확인)</option>
                  <option value="FS">%FS 기준</option>
                  <option value="FS_RSS">%FS (RSS) 허용</option>
                  <option value="FS_DIGIT">%FS ±1digit 허용</option>
                </select>
              </div>

              <div>
                <label htmlFor="pressureOutput" className={LABEL_CLASS}>
                  출력 신호 및 배선 수
                </label>
                <select
                  id="pressureOutput"
                  value={query.pressureOutput}
                  onChange={(e) =>
                    onChange('pressureOutput', e.target.value as PressureOutputOption)
                  }
                  className={INPUT_CLASS}
                >
                  <option value="any">무관</option>
                  <option value="4-20mA_2W">4~20mA (2선 / 2W)</option>
                  <option value="4-20mA_3W">4~20mA (3선 / 3W)</option>
                  <option value="4-20mA_4W">4~20mA (4선 / 4W)</option>
                  <option value="0-5V">0~5Vdc</option>
                  <option value="1-5V">1~5Vdc</option>
                  <option value="0-10V">0~10Vdc</option>
                  <option value="RS485">RS485 (Modbus RTU)</option>
                  <option value="RS232">RS232</option>
                  <option value="relay_alarm">릴레이 알람 (Relay)</option>
                  <option value="npn_pnp">NPN / PNP 스위치 출력</option>
                </select>
              </div>
            </div>

            {/* Differential-specific line pressure & ports */}
            {isDifferential && (
              <div className="rounded-lg border border-slate-700 bg-[#111827]/60 p-4">
                <p className="mb-3 text-xs font-semibold text-[#06B6D4]">
                  차압 추가 확인 조건 (라인압 / 고·저압 포트)
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="diffLinePressure" className={LABEL_CLASS}>
                      라인압 / 공통압력 (선택)
                    </label>
                    <input
                      id="diffLinePressure"
                      type="number"
                      step="any"
                      min="0"
                      value={query.diffLinePressure}
                      onChange={(e) => onChange('diffLinePressure', e.target.value)}
                      placeholder="예: 1"
                      className={`${INPUT_CLASS} font-mono tabular-nums`}
                    />
                  </div>
                  <div>
                    <label htmlFor="diffLinePressureUnit" className={LABEL_CLASS}>
                      라인압 단위
                    </label>
                    <select
                      id="diffLinePressureUnit"
                      value={query.diffLinePressureUnit}
                      onChange={(e) =>
                        onChange('diffLinePressureUnit', e.target.value as PressureUnit)
                      }
                      className={`${INPUT_CLASS} font-mono`}
                    >
                      <option value="Pa">Pa</option>
                      <option value="kPa">kPa</option>
                      <option value="MPa">MPa</option>
                      <option value="bar">bar</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="diffPortNote" className={LABEL_CLASS}>
                      고압(H)/저압(L) 포트 조건 (선택)
                    </label>
                    <input
                      id="diffPortNote"
                      type="text"
                      value={query.diffPortNote}
                      onChange={(e) => onChange('diffPortNote', e.target.value)}
                      placeholder="예: R1/4(F), Ø4 에어튜브 등"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Temperatures, Material, Port, Display, Explosion Proof */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="ambientTempMin" className={LABEL_CLASS}>
                  주위 온도 최소 (°C, 선택)
                </label>
                <input
                  id="ambientTempMin"
                  type="number"
                  step="any"
                  value={query.ambientTempMin}
                  onChange={(e) => onChange('ambientTempMin', e.target.value)}
                  placeholder="예: -10"
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                />
              </div>

              <div>
                <label htmlFor="ambientTempMax" className={LABEL_CLASS}>
                  주위 온도 최대 (°C, 선택)
                </label>
                <input
                  id="ambientTempMax"
                  type="number"
                  step="any"
                  value={query.ambientTempMax}
                  onChange={(e) => onChange('ambientTempMax', e.target.value)}
                  placeholder="예: 50"
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                />
              </div>

              <div>
                <label htmlFor="processTempMin" className={LABEL_CLASS}>
                  공정 온도 최소 (°C, 선택)
                </label>
                <input
                  id="processTempMin"
                  type="number"
                  step="any"
                  value={query.processTempMin}
                  onChange={(e) => onChange('processTempMin', e.target.value)}
                  placeholder="예: 0"
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                />
              </div>

              <div>
                <label htmlFor="processTempMax" className={LABEL_CLASS}>
                  공정 온도 최대 (°C, 선택)
                </label>
                <input
                  id="processTempMax"
                  type="number"
                  step="any"
                  value={query.processTempMax}
                  onChange={(e) => onChange('processTempMax', e.target.value)}
                  placeholder="예: 80"
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                />
              </div>

              <div>
                <label htmlFor="wettedMaterial" className={LABEL_CLASS}>
                  접액 재질 (선택)
                </label>
                <input
                  id="wettedMaterial"
                  type="text"
                  value={query.wettedMaterial}
                  onChange={(e) => onChange('wettedMaterial', e.target.value)}
                  placeholder="예: SS316L, PTFE, Titanium"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="portSpec" className={LABEL_CLASS}>
                  압력 포트 (선택)
                </label>
                <input
                  id="portSpec"
                  type="text"
                  value={query.portSpec}
                  onChange={(e) => onChange('portSpec', e.target.value)}
                  placeholder="예: R1/4, G1/4, M5, 9/16UNF"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="displayReq" className={LABEL_CLASS}>
                  표시기 (디스플레이)
                </label>
                <select
                  id="displayReq"
                  value={query.displayReq}
                  onChange={(e) => onChange('displayReq', e.target.value as DisplayRequirement)}
                  className={INPUT_CLASS}
                >
                  <option value="any">무관</option>
                  <option value="required">표시기 필요 (LCD/LED)</option>
                  <option value="none">표시기 없음 (트랜스미터형)</option>
                </select>
              </div>

              <div>
                <label htmlFor="explosionProof" className={LABEL_CLASS}>
                  방폭 여부
                </label>
                <select
                  id="explosionProof"
                  value={query.explosionProof}
                  onChange={(e) =>
                    onChange('explosionProof', e.target.value as ExplosionProofRequirement)
                  }
                  className={INPUT_CLASS}
                >
                  <option value="any">무관</option>
                  <option value="required">방폭 필요 (Ex 표기 모델)</option>
                  <option value="not_required">일반 비방폭</option>
                </select>
              </div>
            </div>
          </>
        )}

        {/* LEVEL FORM */}
        {isLevel && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="levelMin" className={LABEL_CLASS}>
                  최소 측정값 (필수)
                </label>
                <input
                  id="levelMin"
                  type="number"
                  step="any"
                  value={query.minRange}
                  onChange={(e) => onChange('minRange', e.target.value)}
                  placeholder="예: 0"
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                  required
                />
              </div>

              <div>
                <label htmlFor="levelMax" className={LABEL_CLASS}>
                  최대 측정값 (필수)
                </label>
                <input
                  id="levelMax"
                  type="number"
                  step="any"
                  value={query.maxRange}
                  onChange={(e) => onChange('maxRange', e.target.value)}
                  placeholder="예: 10"
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                  required
                />
              </div>

              <div>
                <label htmlFor="levelUnit" className={LABEL_CLASS}>
                  단위 (명시 정격 mH2O 기준)
                </label>
                <select
                  id="levelUnit"
                  value={query.levelUnit}
                  onChange={(e) => onChange('levelUnit', e.target.value as LevelUnit)}
                  className={`${INPUT_CLASS} font-mono`}
                >
                  <option value="mH2O">mH2O (카탈로그 명시 정격)</option>
                  <option value="m">m (실제 액위 · 밀도 확인 필요)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="levelTankPressure" className={LABEL_CLASS}>
                  탱크 압력 조건
                </label>
                <select
                  id="levelTankPressure"
                  value={query.levelTankPressure}
                  onChange={(e) =>
                    onChange('levelTankPressure', e.target.value as LevelTankPressure)
                  }
                  className={INPUT_CLASS}
                >
                  <option value="unknown">미확인</option>
                  <option value="open_atmospheric">개방 탱크 (대기압 / 게이지압)</option>
                  <option value="sealed_pressurized">밀폐·가압 탱크 (절대압)</option>
                </select>
              </div>

              <div>
                <label htmlFor="levelDensity" className={LABEL_CLASS}>
                  액체 밀도 / 비중 (선택, 물=1.0)
                </label>
                <input
                  id="levelDensity"
                  type="number"
                  step="any"
                  min="0"
                  value={query.levelDensity}
                  onChange={(e) => onChange('levelDensity', e.target.value)}
                  placeholder="미확인 시 비워둠 (예: 1.025)"
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                />
              </div>

              <div>
                <label htmlFor="levelMount" className={LABEL_CLASS}>
                  설치 방식
                </label>
                <select
                  id="levelMount"
                  value={query.levelMount}
                  onChange={(e) => onChange('levelMount', e.target.value as LevelMountType)}
                  className={INPUT_CLASS}
                >
                  <option value="any">무관 (PLF / PLS / PLK)</option>
                  <option value="flange">플랜지형 (PLF)</option>
                  <option value="g3_4_m">G3/4&quot;(M) 수나사형 (PLS)</option>
                  <option value="g1_f">G1&quot;(F) 암나사형 (PLK)</option>
                </select>
              </div>

              <div>
                <label htmlFor="levelMedia" className={LABEL_CLASS}>
                  측정 매체
                </label>
                <select
                  id="levelMedia"
                  value={query.media}
                  onChange={(e) => onChange('media', e.target.value as MediaType)}
                  className={INPUT_CLASS}
                >
                  <option value="any">미지정 / 무관</option>
                  <option value="non_corrosive_liquid">담수 / 비부식성 액체</option>
                  <option value="seawater">해수 (Seawater)</option>
                  <option value="corrosive_liquid">부식성 액체 / 약품</option>
                </select>
              </div>

              <div>
                <label htmlFor="levelOutput" className={LABEL_CLASS}>
                  출력 신호
                </label>
                <select
                  id="levelOutput"
                  value={query.pressureOutput}
                  onChange={(e) =>
                    onChange('pressureOutput', e.target.value as PressureOutputOption)
                  }
                  className={INPUT_CLASS}
                >
                  <option value="any">무관</option>
                  <option value="4-20mA_2W">4~20mA (2선 / 2W)</option>
                  <option value="0-5V">0~5Vdc</option>
                  <option value="RS485">RS485</option>
                </select>
              </div>

              <div>
                <label htmlFor="levelAcc" className={LABEL_CLASS}>
                  요구 정확도 (±%FS 이하, 선택)
                </label>
                <input
                  id="levelAcc"
                  type="number"
                  step="any"
                  min="0"
                  value={query.requiredAccuracyPct}
                  onChange={(e) => onChange('requiredAccuracyPct', e.target.value)}
                  placeholder="예: 0.25"
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                />
              </div>

              <div>
                <label htmlFor="levelProcMin" className={LABEL_CLASS}>
                  공정(액체) 온도 최소 (°C, 선택)
                </label>
                <input
                  id="levelProcMin"
                  type="number"
                  step="any"
                  value={query.processTempMin}
                  onChange={(e) => onChange('processTempMin', e.target.value)}
                  placeholder="예: 0"
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                />
              </div>

              <div>
                <label htmlFor="levelProcMax" className={LABEL_CLASS}>
                  공정(액체) 온도 최대 (°C, 선택)
                </label>
                <input
                  id="levelProcMax"
                  type="number"
                  step="any"
                  value={query.processTempMax}
                  onChange={(e) => onChange('processTempMax', e.target.value)}
                  placeholder="예: 60"
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                />
              </div>
            </div>
          </>
        )}

        {/* TEMPERATURE FORM */}
        {isTemp && (
          <>
            {/* Measurement Range + Unit */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="tempMin" className={LABEL_CLASS}>
                  측정 온도 최소값 (필수)
                </label>
                <input
                  id="tempMin"
                  type="number"
                  step="any"
                  value={query.minRange}
                  onChange={(e) => onChange('minRange', e.target.value)}
                  placeholder="예: 0 (또는 -50)"
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                  required
                />
              </div>

              <div>
                <label htmlFor="tempMax" className={LABEL_CLASS}>
                  측정 온도 최대값 (필수)
                </label>
                <input
                  id="tempMax"
                  type="number"
                  step="any"
                  value={query.maxRange}
                  onChange={(e) => onChange('maxRange', e.target.value)}
                  placeholder="예: 100"
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                  required
                />
              </div>

              <div>
                <label htmlFor="tempUnit" className={LABEL_CLASS}>
                  온도 단위
                </label>
                <select
                  id="tempUnit"
                  value={query.tempUnit}
                  onChange={(e) => onChange('tempUnit', e.target.value as TemperatureUnit)}
                  className={`${INPUT_CLASS} font-mono`}
                >
                  <option value="C">℃ (섭씨)</option>
                  <option value="F">℉ (화씨 · ℃=(℉-32)×5/9 변환)</option>
                </select>
              </div>
            </div>

            {/* Ambient Temp (Separate from Measurement Range) + Application + Power */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="tempAmbMin" className={LABEL_CLASS}>
                  주위 온도 최소 ({query.tempUnit === 'C' ? '℃' : '℉'}, 선택)
                </label>
                <input
                  id="tempAmbMin"
                  type="number"
                  step="any"
                  value={query.ambientTempMin}
                  onChange={(e) => onChange('ambientTempMin', e.target.value)}
                  placeholder="예: -10"
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                />
              </div>

              <div>
                <label htmlFor="tempAmbMax" className={LABEL_CLASS}>
                  주위 온도 최대 ({query.tempUnit === 'C' ? '℃' : '℉'}, 선택)
                </label>
                <input
                  id="tempAmbMax"
                  type="number"
                  step="any"
                  value={query.ambientTempMax}
                  onChange={(e) => onChange('ambientTempMax', e.target.value)}
                  placeholder="예: 50 (또는 60)"
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                />
              </div>

              <div>
                <label htmlFor="tempApp" className={LABEL_CLASS}>
                  용도 (설치 형태)
                </label>
                <select
                  id="tempApp"
                  value={query.tempApp}
                  onChange={(e) => onChange('tempApp', e.target.value as TempApplication)}
                  className={INPUT_CLASS}
                >
                  <option value="any">무관</option>
                  <option value="fixed">고정 설치형 (TSG 계열)</option>
                  <option value="portable">휴대용 (TBH)</option>
                </select>
              </div>

              <div>
                <label htmlFor="tempPower" className={LABEL_CLASS}>
                  전원 방식
                </label>
                <select
                  id="tempPower"
                  value={query.tempPower}
                  onChange={(e) => onChange('tempPower', e.target.value as TempPower)}
                  className={INPUT_CLASS}
                >
                  <option value="any">무관</option>
                  <option value="dc_16_28v">외부 DC 전원 (16~28Vdc)</option>
                  <option value="battery_aaa">배터리 (AAA 알카라인 ×3)</option>
                </select>
              </div>
            </div>

            {/* Output, Relay, RS485, Accuracy */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="tempAnalogOutput" className={LABEL_CLASS}>
                  아날로그 출력 및 배선 수
                </label>
                <select
                  id="tempAnalogOutput"
                  value={query.tempAnalogOutput}
                  onChange={(e) =>
                    onChange('tempAnalogOutput', e.target.value as TempAnalogOutput)
                  }
                  className={INPUT_CLASS}
                >
                  <option value="any">무관</option>
                  <option value="none">출력 없음 (표시 전용)</option>
                  <option value="4-20mA_2W">4~20mA (2선 / 2W)</option>
                  <option value="4-20mA_3W">4~20mA (3선 / 3W)</option>
                  <option value="0-5V">0~5Vdc</option>
                  <option value="1-5V">1~5Vdc</option>
                  <option value="0-10V">0~10Vdc</option>
                </select>
              </div>

              <div>
                <label htmlFor="tempRelay" className={LABEL_CLASS}>
                  릴레이(알람) 채널 수
                </label>
                <select
                  id="tempRelay"
                  value={query.tempRelay}
                  onChange={(e) => onChange('tempRelay', e.target.value as TempRelayRequirement)}
                  className={INPUT_CLASS}
                >
                  <option value="any">무관</option>
                  <option value="none">없음 (0채널)</option>
                  <option value="1ch">1채널 이상 필요</option>
                  <option value="2ch">2채널 필요 (2Ch Relay)</option>
                </select>
              </div>

              <div>
                <label htmlFor="tempRs485" className={LABEL_CLASS}>
                  RS485 (Modbus RTU) 필요 여부
                </label>
                <select
                  id="tempRs485"
                  value={query.tempRs485}
                  onChange={(e) => onChange('tempRs485', e.target.value as TempRs485Requirement)}
                  className={INPUT_CLASS}
                >
                  <option value="any">무관</option>
                  <option value="required">필요 (RS485 Modbus RTU)</option>
                  <option value="not_required">불필요</option>
                </select>
              </div>

              <div>
                <label htmlFor="tempAcc" className={LABEL_CLASS}>
                  요구 정확도 (±%FS 이하, 선택)
                </label>
                <input
                  id="tempAcc"
                  type="number"
                  step="any"
                  min="0"
                  value={query.requiredAccuracyPct}
                  onChange={(e) => onChange('requiredAccuracyPct', e.target.value)}
                  placeholder="예: 0.5 (±1digit 포함 확인)"
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                />
              </div>
            </div>

            {/* Protection Tube Material / Diameter / Insertion Length / Connection */}
            <div className="rounded-lg border border-slate-700 bg-[#111827]/60 p-4">
              <p className="mb-3 text-xs font-semibold text-[#06B6D4]">
                보호관 및 기계적 체결 조건 (선택 입력 · 주문 옵션 확인 항목)
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label htmlFor="tempTubeMaterial" className={LABEL_CLASS}>
                    보호관 재질
                  </label>
                  <select
                    id="tempTubeMaterial"
                    value={query.tempTubeMaterial}
                    onChange={(e) =>
                      onChange('tempTubeMaterial', e.target.value as TempTubeMaterial)
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="any">무관</option>
                    <option value="STS316">STS316</option>
                    <option value="STS316L">STS316L</option>
                    <option value="STS304">STS304</option>
                    <option value="Inconel600">Inconel600 (TSG 옵션)</option>
                    <option value="Titanium">Titanium (TBH 옵션)</option>
                    <option value="Monel">Monel (TBH 옵션)</option>
                    <option value="other">기타 주문 재질</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="tempTubeDiameter" className={LABEL_CLASS}>
                    보호관 외경 (Ød)
                  </label>
                  <select
                    id="tempTubeDiameter"
                    value={query.tempTubeDiameter}
                    onChange={(e) =>
                      onChange('tempTubeDiameter', e.target.value as TempTubeDiameter)
                    }
                    className={`${INPUT_CLASS} font-mono`}
                  >
                    <option value="any">무관</option>
                    <option value="3.2">Ø3.2 mm</option>
                    <option value="4.8">Ø4.8 mm</option>
                    <option value="6.4">Ø6.4 mm</option>
                    <option value="8.0">Ø8.0 mm</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="tempInsertionLength" className={LABEL_CLASS}>
                    삽입 길이 (mm, 선택)
                  </label>
                  <input
                    id="tempInsertionLength"
                    type="text"
                    value={query.tempInsertionLength}
                    onChange={(e) => onChange('tempInsertionLength', e.target.value)}
                    placeholder="예: 50 / 전체 100"
                    className={`${INPUT_CLASS} font-mono`}
                  />
                </div>

                <div>
                  <label htmlFor="tempConnection" className={LABEL_CLASS}>
                    체결 규격 (Process Connection)
                  </label>
                  <select
                    id="tempConnection"
                    value={query.tempConnection}
                    onChange={(e) =>
                      onChange('tempConnection', e.target.value as TempConnection)
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="any">무관</option>
                    <option value="R1/8">R(PT) 1/8&quot;</option>
                    <option value="G1/8">G(PF) 1/8&quot;</option>
                    <option value="R1/4">R(PT) 1/4&quot;</option>
                    <option value="G1/4">G(PF) 1/4&quot;</option>
                    <option value="R3/8">R(PT) 3/8&quot;</option>
                    <option value="G3/8">G(PF) 3/8&quot;</option>
                    <option value="R1/2">R(PT) 1/2&quot; (TSG)</option>
                    <option value="G1/2">G(PF) 1/2&quot; (TSG)</option>
                    <option value="flange">플랜지 (TSG)</option>
                    <option value="other">기타 사양</option>
                  </select>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Validation Error */}
        {validationError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-rose-500/50 bg-rose-950/50 p-3.5 text-sm text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Submit Action */}
        <div className="flex flex-col gap-3 border-t border-slate-700/80 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[#CBD5E1]">
            카탈로그 원문 사양과 구조화된 규칙으로 1차 후보를 선별합니다.
          </p>
          <button
            type="submit"
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#0891B2] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#06B6D4] sm:w-auto"
          >
            <Search className="h-4 w-4" />
            <span className="whitespace-nowrap">1차 후보 센서 찾기</span>
          </button>
        </div>
      </form>
    </section>
  );
}
