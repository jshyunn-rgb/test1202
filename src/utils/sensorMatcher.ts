import productsData from '../data/products.json';
import {
  SENSOR_RULES,
  type LevelSensorRule,
  type PressureSensorRule,
  type PressureSubSpec,
  type TemperatureSensorRule,
} from '../data/sensorRules';
import type {
  CandidateResult,
  CatalogProductRecord,
  FinderQuery,
  PressureReference,
  PressureUnit,
  SearchOutcome,
  TemperatureUnit,
  VacuumReference,
} from '../types/sensor';

export const CATALOG_PRODUCTS: CatalogProductRecord[] = productsData as CatalogProductRecord[];

const PRESSURE_TO_KPA: Record<PressureUnit, number> = {
  Pa: 0.001,
  kPa: 1,
  MPa: 1000,
  bar: 100,
};

export function toKpa(value: number, unit: PressureUnit): number {
  return value * PRESSURE_TO_KPA[unit];
}

export function toCelsius(value: number, unit: TemperatureUnit): number {
  if (unit === 'C') return value;
  return ((value - 32) * 5) / 9;
}

function parseOptionalNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}

function formatPressureRefLabel(ref: PressureReference | VacuumReference): string {
  switch (ref) {
    case 'gauge':
      return '게이지압(Gauge)';
    case 'absolute':
      return '절대압(Absolute)';
    case 'compound':
      return '연성압(Compound)';
    case 'differential':
      return '차압(Differential)';
    case 'gauge_vacuum':
      return '게이지 음압(Gauge Vacuum)';
  }
}

function evaluatePressureOrVacuum(
  query: FinderQuery,
  minVal: number,
  maxVal: number
): SearchOutcome {
  const isVacuum = query.category === 'vacuum';
  const ref: PressureReference | VacuumReference = isVacuum ? query.vacuumRef : query.pressureRef;

  const minKpa = toKpa(minVal, query.pressureUnit);
  const maxKpa = toKpa(maxVal, query.pressureUnit);

  const globalNotices: string[] = [
    '본 결과는 등록된 카탈로그 기준 1차 후보 선별입니다. 모든 요청 조건 및 정확한 주문 옵션이 검증되기 전에는 최종 적합으로 판정하지 않습니다.',
  ];

  if (isVacuum) {
    globalNotices.push(
      '전용 고진공(Pirani/Capacitance/Ion 등) 센서는 등록되어 있지 않습니다. 현재 카탈로그 내 게이지 음압(-100kPa 기준), 저진공 절대압, 미차압 범위 후보만 선별합니다.'
    );
  }

  if (ref === 'absolute' && minKpa < 0) {
    return {
      candidates: [],
      globalNotices,
      validationError: '절대압(Absolute) 기준에서는 0 미만(음수)의 측정값을 입력할 수 없습니다. 음압 측정은 게이지 음압 또는 연성압을 선택해 주세요.',
    };
  }

  if (ref === 'gauge' && minKpa < 0) {
    return {
      candidates: [],
      globalNotices,
      validationError: '게이지압(Gauge)에 음압이 포함되어 있습니다. 음압과 양압이 함께 있다면 연성압(Compound)을, 음압 구간이라면 진공(게이지 음압)을 선택해 주세요.',
    };
  }

  if (ref === 'gauge_vacuum' && maxKpa > 0) {
    return {
      candidates: [],
      globalNotices,
      validationError: '게이지 음압(Gauge Vacuum)은 0 이하 구간을 입력해 주세요. 양압까지 함께 측정하려면 압력 카테고리의 연성압(Compound)을 선택해 주세요.',
    };
  }

  const reqAccuracy = parseOptionalNumber(query.requiredAccuracyPct);
  if (query.requiredAccuracyPct.trim() !== '' && (reqAccuracy === null || reqAccuracy <= 0)) {
    return {
      candidates: [],
      globalNotices,
      validationError: '요구 정확도는 0보다 큰 숫자로 입력해 주세요.',
    };
  }

  const ambMin = parseOptionalNumber(query.ambientTempMin);
  const ambMax = parseOptionalNumber(query.ambientTempMax);
  if (ambMin !== null && ambMax !== null && ambMin >= ambMax) {
    return {
      candidates: [],
      globalNotices,
      validationError: '주위 온도 최소값은 최대값보다 작아야 합니다.',
    };
  }

  const procMin = parseOptionalNumber(query.processTempMin);
  const procMax = parseOptionalNumber(query.processTempMax);
  if (procMin !== null && procMax !== null && procMin >= procMax) {
    return {
      candidates: [],
      globalNotices,
      validationError: '공정 온도 최소값은 최대값보다 작아야 합니다.',
    };
  }

  const diffLineVal = parseOptionalNumber(query.diffLinePressure);
  if (ref === 'differential' && query.diffLinePressure.trim() !== '' && (diffLineVal === null || diffLineVal < 0)) {
    return {
      candidates: [],
      globalNotices,
      validationError: '차압 라인압(공통압력)은 0 이상의 숫자로 입력해 주세요.',
    };
  }
  const diffLineKpa =
    ref === 'differential' && diffLineVal !== null
      ? toKpa(diffLineVal, query.diffLinePressureUnit)
      : null;

  const candidates: CandidateResult[] = [];

  for (const product of CATALOG_PRODUCTS) {
    const rule = SENSOR_RULES[product.model];
    if (!rule || rule.kind !== 'pressure') continue;

    const evalResult = evaluateSinglePressureRule(product, rule, {
      isVacuum,
      ref,
      minKpa,
      maxKpa,
      reqAccuracy,
      ambMin,
      ambMax,
      procMin,
      procMax,
      diffLineKpa,
      query,
    });

    if (evalResult) {
      candidates.push(evalResult);
    }
  }

  return { candidates, globalNotices, validationError: null };
}

function evaluateSinglePressureRule(
  product: CatalogProductRecord,
  rule: PressureSensorRule,
  ctx: {
    isVacuum: boolean;
    ref: PressureReference | VacuumReference;
    minKpa: number;
    maxKpa: number;
    reqAccuracy: number | null;
    ambMin: number | null;
    ambMax: number | null;
    procMin: number | null;
    procMax: number | null;
    diffLineKpa: number | null;
    query: FinderQuery;
  }
): CandidateResult | null {
  const { isVacuum, ref, minKpa, maxKpa, reqAccuracy, ambMin, ambMax, procMin, procMax, diffLineKpa, query } = ctx;

  // 1. Media compatibility
  let isConditional = false;
  const reasons: string[] = [];
  const checks: string[] = [...rule.mandatoryChecks];

  if (query.media !== 'any') {
    const compat = rule.mediaCompatibility[query.media];
    if (compat === 'excluded') return null;
    if (compat === 'conditional') {
      isConditional = true;
      checks.unshift(`조건부 매체 검토 필요: ${rule.mediaNote} (화학적 호환성 자동 보증 불가)`);
    } else {
      reasons.push(`매체 조건 1차 부합 (${rule.mediaNote})`);
    }
  } else {
    checks.unshift(`매체 미지정: ${rule.mediaNote}`);
  }

  // 2. Display requirement
  if (query.displayReq === 'required' && !rule.hasDisplay) return null;
  if (query.displayReq === 'none' && rule.hasDisplay) return null;
  if (query.displayReq === 'required' && rule.hasDisplay) {
    reasons.push(`표시기 지원: ${rule.displayNote}`);
  }

  // 3. Explosion proof requirement
  if (query.explosionProof === 'required' && !rule.explosionProof) return null;
  if (query.explosionProof === 'required' && rule.explosionProof) {
    isConditional = true;
    reasons.push('방폭 표기 모델 (Ex d IIC T6, IP65 카탈로그 기재)');
    if (rule.explosionProofNote) {
      checks.unshift(rule.explosionProofNote);
    }
  }

  // 4. Output & wiring
  if (query.pressureOutput !== 'any') {
    const directSupport = rule.outputs.includes(query.pressureOutput);
    const condNote = rule.conditionalOutputs?.[query.pressureOutput];
    if (!directSupport && !condNote) return null;
    if (directSupport) {
      reasons.push(`요구 출력 지원 (${query.pressureOutput.replace('_', ' ')})`);
    } else if (condNote) {
      isConditional = true;
      reasons.push(`요구 출력 조건부 후보 (${query.pressureOutput.replace('_', ' ')})`);
      checks.unshift(condNote);
    }
  }

  // 5. Ambient & Process temperature
  if (ambMin !== null && ambMin < rule.ambientTempC.min) return null;
  if (ambMax !== null && ambMax > rule.ambientTempC.max) return null;
  if (procMin !== null && procMin < rule.processTempC.min) return null;
  if (procMax !== null && procMax > rule.processTempC.max) return null;

  if (ambMin !== null || ambMax !== null) {
    reasons.push(`주위 온도 범위 충족 (${rule.ambientTempC.min}~${rule.ambientTempC.max}°C)`);
    if (rule.ambientTempC.note) {
      checks.push(`주위 온도 유의사항: ${rule.ambientTempC.note}`);
    }
  }
  if (procMin !== null || procMax !== null) {
    reasons.push(`공정 온도 범위 충족 (${rule.processTempC.min}~${rule.processTempC.max}°C)`);
  }

  // 6. SubSpec evaluation (Pressure reference + Range + Accuracy + Diff line pressure)
  let matchedSub: PressureSubSpec | null = null;
  let matchedDiscreteLabels: string[] | undefined;
  let effectiveAccuracyPct = 0;
  let effectiveAccuracyNote = '';

  for (const sub of rule.subSpecs) {
    const supportsRef = isVacuum
      ? sub.supportedVacuumRefs.includes(ref as VacuumReference)
      : sub.supportedPressureRefs.includes(ref as PressureReference);
    if (!supportsRef) continue;

    // Differential line pressure check
    if (ref === 'differential' && diffLineKpa !== null && sub.diffLinePressureMaxKpa !== undefined) {
      if (diffLineKpa > sub.diffLinePressureMaxKpa) continue;
    }

    if (sub.discreteRatings && sub.discreteRatings.length > 0) {
      // Must be covered by at least one explicit discrete rating
      const covering = sub.discreteRatings.filter(
        (r) => r.minKpa - 1e-9 <= minKpa && maxKpa <= r.maxKpa + 1e-9
      );
      if (covering.length === 0) continue;

      // Evaluate accuracy against tightest covering rating (do NOT assume down-ranging improves accuracy)
      const tightest = covering[0];
      if (reqAccuracy !== null && tightest.accuracyPct > reqAccuracy + 1e-9) {
        continue;
      }

      matchedSub = sub;
      matchedDiscreteLabels = covering.map((r) => r.label);
      effectiveAccuracyPct = tightest.accuracyPct;
      effectiveAccuracyNote = `${tightest.accuracyText} · ${sub.accuracyFootnote}`;
      break;
    }

    if (sub.envelopes) {
      const env = sub.envelopes[ref];
      if (!env) continue;

      // Range check inside family envelope
      if (minKpa < env.minKpa - 1e-9 || maxKpa > env.maxKpa + 1e-9) continue;

      // For PXA 0.5%FS tier (71~500 MPa), only use this tier when maxKpa > 70,000 kPa (above 0.25%FS tier)
      if (sub.id === 'pxa-050' && maxKpa <= 70000) {
        continue;
      }

      const subAccPct = env.accuracyPct ?? sub.accuracyPct;
      if (reqAccuracy !== null && subAccPct > reqAccuracy + 1e-9) {
        continue;
      }

      matchedSub = sub;
      effectiveAccuracyPct = subAccPct;
      effectiveAccuracyNote = env.accuracyText
        ? `${env.accuracyText} · ${sub.accuracyFootnote}`
        : sub.accuracyFootnote;

      if (env.minFullScaleKpa !== undefined && maxKpa > 0 && maxKpa < env.minFullScaleKpa) {
        isConditional = true;
        checks.unshift(
          `요구 최대압(${query.maxRange}${query.pressureUnit})이 카탈로그 최소 정격(${env.minFullScaleKpa >= 1000 ? `${env.minFullScaleKpa / 1000}MPa` : `${env.minFullScaleKpa}kPa`})보다 작아 오버레인지 정격 적용 시 오차 및 분해능 확인 필요`
        );
      }
      break;
    }
  }

  if (!matchedSub) return null;

  // Add range & accuracy reasons
  if (matchedDiscreteLabels && matchedDiscreteLabels.length > 0) {
    reasons.unshift(
      `${formatPressureRefLabel(ref)} 명시 정격 포함 (${matchedDiscreteLabels.slice(0, 3).join(', ')}${matchedDiscreteLabels.length > 3 ? ' 등' : ''})`
    );
  } else {
    reasons.unshift(`${formatPressureRefLabel(ref)} 제품군 범위 내 1차 후보 (${matchedSub.label})`);
  }

  reasons.push(`정밀도 기준: ${effectiveAccuracyNote}`);

  // Accuracy basis check (preserve FS / RSS / digit differences!)
  if (query.accuracyBasis !== 'any') {
    if (query.accuracyBasis === 'FS' && matchedSub.accuracyBasis === 'FS_DIGIT') {
      isConditional = true;
      checks.unshift('요구 기준은 %FS이나 본 모델은 ±1digit 및 조정 비율 조건이 포함되므로 실제 오차 재산출 필요');
    } else if (query.accuracyBasis === 'FS' && matchedSub.accuracyBasis === 'FS_RSS') {
      checks.push('카탈로그 정확도 표기 기준은 RSS(%FS)입니다. 요구 정확도 정의(단순합/RSS) 일치 여부를 확인하세요.');
    }
  }

  // High-pressure wetted material change (>35MPa on PHP)
  if (rule.highPressureWettedChange && maxKpa > rule.highPressureWettedChange.thresholdKpa) {
    isConditional = true;
    checks.unshift(rule.highPressureWettedChange.note);
  }

  // High-pressure port requirement (>150MPa on PXA)
  if (
    matchedSub.highPressurePortThresholdKpa &&
    matchedSub.highPressurePortNote &&
    maxKpa > matchedSub.highPressurePortThresholdKpa
  ) {
    isConditional = true;
    checks.unshift(matchedSub.highPressurePortNote);
  }

  // Differential line pressure / port conditions
  if (ref === 'differential') {
    if (matchedSub.diffPortLimitNote) {
      checks.unshift(matchedSub.diffPortLimitNote);
    }
    if (diffLineKpa !== null) {
      if (matchedSub.diffLinePressureMaxKpa !== undefined) {
        reasons.push(`라인압 ${query.diffLinePressure}${query.diffLinePressureUnit} ≤ 최대 공통압력 ${matchedSub.diffLinePressureMaxKpa / 1000}MPa`);
      } else {
        isConditional = true;
        checks.unshift(
          `입력하신 라인압(${query.diffLinePressure}${query.diffLinePressureUnit})에 대해 카탈로그 허용압력(300%FS Max) 및 정압 한계 별도 확인 필요`
        );
      }
    } else {
      checks.push('차압 적용 시 라인압(공통압력) 및 고압(H)/저압(L) 포트 연결 조건 확인 필요');
    }
    if (query.diffPortNote.trim()) {
      checks.push(`사용자 기입 고/저압 포트 조건("${query.diffPortNote.trim()}") 적합 여부 별도 확인 필요`);
    }
  }

  // Optional text filters: Wetted Material & Port (never auto-guarantee; mark review if entered)
  if (query.wettedMaterial.trim()) {
    const qMat = query.wettedMaterial.trim().toLowerCase();
    const matchedMat = matchedSub.wettedMaterials.some((m) => m.toLowerCase().includes(qMat));
    if (matchedMat) {
      reasons.push(`요청 접액 재질("${query.wettedMaterial.trim()}") 카탈로그 표기 확인 (${matchedSub.wettedMaterialNote})`);
    } else {
      isConditional = true;
      checks.unshift(
        `요청 접액 재질("${query.wettedMaterial.trim()}")은 카탈로그 기본 표기(${matchedSub.wettedMaterials.join(', ')})와 상이 — 재질 옵션 및 화학 호환성 별도 확인 필요`
      );
    }
  }

  if (query.portSpec.trim()) {
    const qPort = query.portSpec.trim().toLowerCase();
    const matchedPort = rule.ports.some((p) => p.toLowerCase().includes(qPort));
    if (matchedPort) {
      reasons.push(`요청 포트("${query.portSpec.trim()}") 카탈로그 기재 확인`);
    } else {
      isConditional = true;
      checks.unshift(
        `요청 포트("${query.portSpec.trim()}")는 카탈로그 기본 목록(${rule.ports.join(', ')})에서 확인 필요 (${rule.portNote})`
      );
    }
  }

  // Vacuum specific check
  if (isVacuum && ref === 'gauge_vacuum') {
    checks.push('게이지 음압(-100kPa~0) 기준 1차 후보이며, 순수 음압 단독 정격 또는 연성압(Compound) 주문 여부 확인 필요');
  }

  // Keep effectiveAccuracyPct referenced cleanly
  void effectiveAccuracyPct;

  return {
    product,
    matchStatus: isConditional ? 'conditional' : 'candidate',
    matchedVariantLabel: matchedSub.label,
    matchedDiscreteRatings: matchedDiscreteLabels,
    selectionReasons: reasons,
    verificationItems: Array.from(new Set(checks)),
    sourceCitations: [`${rule.sourceFile} p.${rule.sourcePages.join(', ')}`],
  };
}

function evaluateLevel(query: FinderQuery, minVal: number, maxVal: number): SearchOutcome {
  const globalNotices: string[] = [
    '레벨 카테고리는 압력식 접촉형(PLF/PLS/PLK)만 등록되어 있습니다. 본 결과는 1차 후보 선별이며 실제 적용 전 기술 검토가 필요합니다.',
    'PLF/PLS/PLK는 카탈로그에 명시된 mH2O 정격만 직접 비교합니다. 액체 밀도(비중) 및 탱크 압력 확인 전 실제 액위(m)로 자동 환산하지 않습니다.',
  ];

  if (minVal < 0) {
    return {
      candidates: [],
      globalNotices,
      validationError: '레벨(압력식 수위) 최소 측정값은 0 이상으로 입력해 주세요.',
    };
  }

  if (query.levelUnit === 'm') {
    return {
      candidates: [],
      globalNotices,
      validationError:
        '실제 액위(m)는 액체 밀도(비중)와 탱크 내압 확인 없이 mH2O 정격으로 자동 환산할 수 없습니다. 단위를 mH2O로 선택해 물기둥 환산 압력 기준 범위를 입력해 주세요.',
    };
  }

  const reqAccuracy = parseOptionalNumber(query.requiredAccuracyPct);
  if (query.requiredAccuracyPct.trim() !== '' && (reqAccuracy === null || reqAccuracy <= 0)) {
    return {
      candidates: [],
      globalNotices,
      validationError: '요구 정확도는 0보다 큰 숫자로 입력해 주세요.',
    };
  }

  const procMin = parseOptionalNumber(query.processTempMin);
  const procMax = parseOptionalNumber(query.processTempMax);
  if (procMin !== null && procMax !== null && procMin >= procMax) {
    return {
      candidates: [],
      globalNotices,
      validationError: '공정(액체) 온도 최소값은 최대값보다 작아야 합니다.',
    };
  }

  const densityVal = parseOptionalNumber(query.levelDensity);
  if (query.levelDensity.trim() !== '' && (densityVal === null || densityVal <= 0)) {
    return {
      candidates: [],
      globalNotices,
      validationError: '액체 밀도(비중)는 0보다 큰 숫자로 입력해 주세요.',
    };
  }

  const candidates: CandidateResult[] = [];

  for (const product of CATALOG_PRODUCTS) {
    const rule = SENSOR_RULES[product.model];
    if (!rule || rule.kind !== 'level') continue;

    const res = evaluateSingleLevelRule(product, rule, {
      minVal,
      maxVal,
      reqAccuracy,
      procMin,
      procMax,
      densityVal,
      query,
    });
    if (res) candidates.push(res);
  }

  return { candidates, globalNotices, validationError: null };
}

function evaluateSingleLevelRule(
  product: CatalogProductRecord,
  rule: LevelSensorRule,
  ctx: {
    minVal: number;
    maxVal: number;
    reqAccuracy: number | null;
    procMin: number | null;
    procMax: number | null;
    densityVal: number | null;
    query: FinderQuery;
  }
): CandidateResult | null {
  const { maxVal, reqAccuracy, procMin, procMax, densityVal, query } = ctx;

  // Mount filter
  if (query.levelMount !== 'any' && rule.mountType !== query.levelMount) return null;

  // Display / Explosion proof
  if (query.displayReq === 'required' && !rule.hasDisplay) return null;
  if (query.explosionProof === 'required' && !rule.explosionProof) return null;

  // Output filter
  if (query.pressureOutput !== 'any' && !rule.outputs.includes(query.pressureOutput)) return null;

  // Accuracy filter
  if (reqAccuracy !== null && rule.accuracyPct > reqAccuracy + 1e-9) return null;

  // Temperature filter
  if (procMin !== null && procMin < rule.operatingTempC.min) return null;
  if (procMax !== null && procMax > rule.operatingTempC.max) return null;

  // Select ratings list according to tank pressure
  let ratingPool: number[];
  let refLabel: string;
  if (query.levelTankPressure === 'open_atmospheric') {
    ratingPool = rule.gaugeRatingsMH2O;
    refLabel = '게이지압(개방 탱크, Vented 케이블 대기압 보상)';
  } else if (query.levelTankPressure === 'sealed_pressurized') {
    ratingPool = rule.absoluteRatingsMH2O;
    refLabel = '절대압(밀폐/가압 탱크)';
  } else {
    ratingPool = rule.gaugeRatingsMH2O;
    refLabel = '탱크 압력 미확인 (게이지/절대압 정격 확인 필요)';
  }

  const covering = ratingPool.filter((r) => r >= maxVal - 1e-9);
  if (covering.length === 0) return null;

  let isConditional = true; // Level always requires density / tank pressure verification before actual height conversion
  const reasons: string[] = [
    `명시 정격(${refLabel}) 포함: ${covering.slice(0, 4).map((r) => `0~${r} mH2O`).join(', ')}${covering.length > 4 ? ' 등' : ''}`,
    `설치 방식: ${rule.mountLabel}`,
    `출력: 4~20mA (2W) · 정밀도: ${rule.accuracyText}`,
  ];

  const checks: string[] = [...rule.mandatoryChecks];

  if (densityVal !== null) {
    checks.unshift(
      `입력 액체 비중(${densityVal}) 확인: 카탈로그 정격은 물(비중 1.0) 기준 mH2O이므로 비중 ${densityVal} 기준 실제 액위 환산 및 정격 선정 기술 검토 필요`
    );
  } else {
    checks.unshift('액체 밀도(비중) 미입력: 실제 액위(m) 환산 전 매체의 밀도(비중) 확인 필수');
  }

  if (query.levelTankPressure === 'sealed_pressurized') {
    checks.unshift('밀폐/가압 탱크 선택: 절대압형 정격(0~10~350 mH2O) 적용 시 탱크 상부 기상 압력 변동 보정 또는 차압식 레벨 측정 검토 필요');
  } else if (query.levelTankPressure === 'unknown') {
    checks.unshift('탱크 압력 조건(개방/밀폐) 미확인: 개방형은 Gauge(0~1~350 mH2O), 밀폐형은 Absolute(0~10~350 mH2O) 선정 확인 필수');
  }

  if (query.media === 'corrosive_liquid' || query.media === 'corrosive_gas') {
    checks.unshift('부식성 매체 선택: Titanium 또는 SS316L 접액부 및 폴리우레탄 케이블의 화학적 호환성 별도 확인 필수 (자동 보증 불가)');
  } else if (query.media === 'seawater') {
    reasons.push('해수 적용 시 Titanium 접액 재질 옵션 선택 가능 (카탈로그 내해수성 명시)');
  }

  if (query.wettedMaterial.trim()) {
    const qMat = query.wettedMaterial.trim().toLowerCase();
    const ok = rule.wettedMaterials.some((m) => m.toLowerCase().includes(qMat));
    if (!ok) {
      checks.unshift(`요청 재질("${query.wettedMaterial.trim()}")은 기본 접액 재질(Titanium, SS316L)과 상이 — 별도 확인 필요`);
    }
  }

  // Check if adjustment (<100% span) will be needed
  const tightest = covering[0];
  if (maxVal < tightest) {
    const ratioPct = Math.round((maxVal / tightest) * 100);
    checks.push(
      `최소 포함 정격 0~${tightest} mH2O 대비 요구 최대값은 약 ${ratioPct}% 수준 — 외부 AMP Box 30~100% 조정 가능 여부 및 조정 후 정확도 변화 별도 확인 필요`
    );
  }

  return {
    product,
    matchStatus: isConditional ? 'conditional' : 'candidate',
    matchedVariantLabel: `${rule.mountLabel} · ${refLabel}`,
    matchedDiscreteRatings: covering.map((r) => `0~${r} mH2O`),
    selectionReasons: reasons,
    verificationItems: Array.from(new Set(checks)),
    sourceCitations: [`${rule.sourceFile} p.${rule.sourcePages.join(', ')}`],
  };
}

function evaluateTemperature(query: FinderQuery, minVal: number, maxVal: number): SearchOutcome {
  const minC = toCelsius(minVal, query.tempUnit);
  const maxC = toCelsius(maxVal, query.tempUnit);

  const globalNotices: string[] = [
    '온도 카테고리는 고정 설치형 TSG 3종(TSG**A/B/C)과 휴대용 표시 전용 TBH가 등록되어 있습니다.',
    'TSG**A/B/C는 완성 주문번호가 아닌 알람/통신 유형 구분이며, 모든 후보는 나머지 입력 조건 및 정확한 주문 옵션 확인이 필요합니다.',
  ];

  if (query.tempUnit === 'F') {
    globalNotices.push(
      `입력 범위(${minVal}~${maxVal}°F)를 검증된 변환식 ℃=(℉-32)×5/9 기준 ${minC.toFixed(1)}~${maxC.toFixed(1)}°C로 비교했습니다.`
    );
  }

  const reqAccuracy = parseOptionalNumber(query.requiredAccuracyPct);
  if (query.requiredAccuracyPct.trim() !== '' && (reqAccuracy === null || reqAccuracy <= 0)) {
    return {
      candidates: [],
      globalNotices,
      validationError: '요구 정확도는 0보다 큰 숫자로 입력해 주세요.',
    };
  }

  const ambMinRaw = parseOptionalNumber(query.ambientTempMin);
  const ambMaxRaw = parseOptionalNumber(query.ambientTempMax);
  if (ambMinRaw !== null && ambMaxRaw !== null && ambMinRaw >= ambMaxRaw) {
    return {
      candidates: [],
      globalNotices,
      validationError: '주위 온도 최소값은 최대값보다 작아야 합니다.',
    };
  }
  const ambMinC = ambMinRaw !== null ? toCelsius(ambMinRaw, query.tempUnit) : null;
  const ambMaxC = ambMaxRaw !== null ? toCelsius(ambMaxRaw, query.tempUnit) : null;

  const candidates: CandidateResult[] = [];

  for (const product of CATALOG_PRODUCTS) {
    const rule = SENSOR_RULES[product.model];
    if (!rule || rule.kind !== 'temperature') continue;

    const res = evaluateSingleTempRule(product, rule, {
      minC,
      maxC,
      ambMinC,
      ambMaxC,
      reqAccuracy,
      query,
    });
    if (res) candidates.push(res);
  }

  return { candidates, globalNotices, validationError: null };
}

function evaluateSingleTempRule(
  product: CatalogProductRecord,
  rule: TemperatureSensorRule,
  ctx: {
    minC: number;
    maxC: number;
    ambMinC: number | null;
    ambMaxC: number | null;
    reqAccuracy: number | null;
    query: FinderQuery;
  }
): CandidateResult | null {
  const { minC, maxC, ambMinC, ambMaxC, reqAccuracy, query } = ctx;

  // 1. Application (fixed vs portable)
  if (query.tempApp !== 'any' && rule.application !== query.tempApp) return null;

  // 2. Power
  if (query.tempPower !== 'any' && rule.powerType !== query.tempPower) return null;

  // 3. Analog output & wiring
  if (query.tempAnalogOutput !== 'any' && !rule.analogOutputs.includes(query.tempAnalogOutput)) {
    return null;
  }

  // 4. Relay requirement
  if (query.tempRelay === 'none' && rule.relayChannels !== 0) return null;
  if (query.tempRelay === '1ch' && rule.relayChannels < 1) return null;
  if (query.tempRelay === '2ch' && rule.relayChannels < 2) return null;

  // 5. RS485 requirement
  if (query.tempRs485 === 'required' && !rule.hasRs485) return null;
  if (query.tempRs485 === 'not_required' && rule.hasRs485) return null;

  // 6. Accuracy check (preserve ±0.5%FS ±1digit)
  if (reqAccuracy !== null && rule.accuracyPct > reqAccuracy + 1e-9) return null;

  // 7. Ambient temperature check
  if (ambMinC !== null && ambMinC < rule.ambientTempC.min - 1e-9) return null;
  if (ambMaxC !== null && ambMaxC > rule.ambientTempC.max + 1e-9) return null;

  // 8. Measurement range check
  let matchedDiscreteLabels: string[] | undefined;
  const reasons: string[] = [];
  const checks: string[] = [...rule.mandatoryChecks];
  let isConditional = false;

  if (rule.discreteRatingsC) {
    // TBH: MUST be covered by at least one registered discrete rating
    const covering = rule.discreteRatingsC.filter(
      (r) => r.minC <= minC + 1e-9 && maxC <= r.maxC + 1e-9
    );
    if (covering.length === 0) return null;
    matchedDiscreteLabels = covering.map((r) => r.label);
    reasons.push(
      `요구 측정 범위(${minC.toFixed(0)}~${maxC.toFixed(0)}°C)를 포함하는 TBH 등록 정격 후보: ${matchedDiscreteLabels.join(', ')}`
    );
  } else {
    // TSG: family range -50~400°C (do NOT guarantee arbitrary custom order range)
    if (minC < rule.familyRangeC.min - 1e-9 || maxC > rule.familyRangeC.max + 1e-9) {
      return null;
    }
    reasons.push(
      `TSG 제품군 측정 가능 범위(${rule.familyRangeC.min}~${rule.familyRangeC.max}°C) 내 1차 후보`
    );
  }

  // Additional matching reasons
  reasons.push(
    `용도/전원: ${rule.application === 'fixed' ? '고정 설치형' : '휴대용 표시 전용'} (${rule.powerText})`
  );
  reasons.push(`정밀도: ${rule.accuracyText} · 주위 온도: ${rule.ambientTempC.min}~${rule.ambientTempC.max}°C`);

  if (query.tempAnalogOutput !== 'any') {
    reasons.push(
      `아날로그 출력 조건 부합 (${query.tempAnalogOutput === 'none' ? '표시 전용/출력 없음' : query.tempAnalogOutput.replace('_', ' ')})`
    );
  }
  if (query.tempRelay === '2ch') {
    reasons.push('2채널 Relay 알람 출력 지원 (3A 28Vdc / 3A 250Vac)');
  } else if (query.tempRelay === '1ch') {
    reasons.push(
      rule.relayChannels === 2
        ? '2채널 Relay 지원 (1채널 이상 요구 충족 — 1채널 필요 시 TSG**C도 검토 가능)'
        : '1채널 Relay 알람 출력 지원 (3A 28Vdc / 3A 250Vac)'
    );
  }
  if (query.tempRs485 === 'required') {
    reasons.push('RS485 Modbus RTU (8N1) 통신 지원');
  }

  // Protection tube options (do NOT exclude custom-request items blindly; flag review clearly!)
  if (query.tempTubeMaterial !== 'any') {
    if (rule.tubeMaterials.includes(query.tempTubeMaterial)) {
      reasons.push(`보호관 재질 옵션 기재: ${query.tempTubeMaterial}`);
      checks.unshift(`보호관 재질(${query.tempTubeMaterial})은 카탈로그 옵션에 기재되어 있으나 재질만으로 화학 호환성을 보증하지 않습니다.`);
    } else if (rule.customTubeMaterialAllowed) {
      isConditional = true;
      checks.unshift(`요청 보호관 재질(${query.tempTubeMaterial})은 기타 주문 사양으로 제작 가능 여부 및 화학 호환성 별도 확인 필요`);
    } else {
      return null;
    }
  }

  if (query.tempTubeDiameter !== 'any') {
    if (!rule.tubeDiametersMm.includes(query.tempTubeDiameter)) return null;
    reasons.push(`보호관 외경 옵션 지원: Ø${query.tempTubeDiameter}mm`);
  }

  if (query.tempConnection !== 'any') {
    if (rule.connections.includes(query.tempConnection)) {
      reasons.push(`체결 규격 옵션 기재: ${query.tempConnection === 'flange' ? '플랜지' : query.tempConnection}`);
    } else if (rule.customConnectionAllowed) {
      isConditional = true;
      checks.unshift(`요청 체결 규격(${query.tempConnection})은 기타 주문 사양으로 제작 가능 여부 확인 필요`);
    } else {
      return null;
    }
  }

  if (query.tempInsertionLength.trim()) {
    isConditional = true;
    checks.unshift(
      `요청 보호관 삽입 길이(${query.tempInsertionLength.trim()} mm) 및 전체 길이(L) 제작 가능 여부 및 도면 확인 필요`
    );
  }

  if (query.accuracyBasis === 'FS') {
    checks.push('본 모델 정밀도는 ±0.5%FS ±1digit으로 1digit 오차가 포함됩니다.');
  }

  return {
    product,
    matchStatus: isConditional ? 'conditional' : 'candidate',
    matchedVariantLabel:
      rule.application === 'fixed'
        ? `${rule.model} · 고정 설치형 (${rule.electricalConnection})`
        : 'TBH · 휴대용 배터리 표시 전용',
    matchedDiscreteRatings: matchedDiscreteLabels,
    selectionReasons: reasons,
    verificationItems: Array.from(new Set(checks)),
    sourceCitations: [`${rule.sourceFile} p.${rule.sourcePages.join(', ')}`],
  };
}

export function findSensorCandidates(query: FinderQuery): SearchOutcome {
  const minVal = parseOptionalNumber(query.minRange);
  const maxVal = parseOptionalNumber(query.maxRange);

  if (minVal === null || maxVal === null) {
    return {
      candidates: [],
      globalNotices: [],
      validationError: '최소 측정값과 최대 측정값을 모두 입력해 주세요.',
    };
  }

  if (minVal >= maxVal) {
    return {
      candidates: [],
      globalNotices: [],
      validationError: '측정 범위가 올바르지 않습니다. 최소 측정값은 최대 측정값보다 작아야 합니다 (min < max).',
    };
  }

  switch (query.category) {
    case 'pressure':
    case 'vacuum':
      return evaluatePressureOrVacuum(query, minVal, maxVal);
    case 'level':
      return evaluateLevel(query, minVal, maxVal);
    case 'temperature':
      return evaluateTemperature(query, minVal, maxVal);
  }
}
