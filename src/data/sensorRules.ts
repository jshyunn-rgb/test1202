import type {
  LevelMountType,
  MediaType,
  PressureOutputOption,
  PressureReference,
  TempAnalogOutput,
  TempConnection,
  TempTubeDiameter,
  TempTubeMaterial,
  VacuumReference,
} from '../types/sensor';

export interface DiscretePressureRating {
  label: string;
  minKpa: number;
  maxKpa: number;
  accuracyPct: number;
  accuracyText: string;
}

export interface RangeEnvelopeKpa {
  minKpa: number;
  maxKpa: number;
  minFullScaleKpa?: number;
  catalogText: string;
  accuracyPct?: number;
  accuracyText?: string;
}

export interface PressureSubSpec {
  id: string;
  label: string;
  supportedPressureRefs: PressureReference[];
  supportedVacuumRefs: VacuumReference[];
  discreteRatings?: DiscretePressureRating[];
  envelopes?: Partial<Record<PressureReference | VacuumReference, RangeEnvelopeKpa>>;
  accuracyPct: number;
  accuracyBasis: 'FS' | 'FS_RSS' | 'FS_DIGIT';
  accuracyFootnote: string;
  wettedMaterials: string[];
  wettedMaterialNote: string;
  diffLinePressureMaxKpa?: number;
  diffPortLimitNote?: string;
  highPressurePortThresholdKpa?: number;
  highPressurePortNote?: string;
}

export interface PressureSensorRule {
  kind: 'pressure';
  model: string;
  sourceFile: string;
  sourcePages: number[];
  subSpecs: PressureSubSpec[];
  mediaCompatibility: Record<Exclude<MediaType, 'any'>, 'supported' | 'conditional' | 'excluded'>;
  mediaNote: string;
  outputs: Exclude<PressureOutputOption, 'any'>[];
  conditionalOutputs?: Partial<Record<Exclude<PressureOutputOption, 'any'>, string>>;
  ambientTempC: { min: number; max: number; note?: string };
  processTempC: { min: number; max: number; note?: string };
  ports: string[];
  portNote: string;
  hasDisplay: boolean;
  displayNote: string;
  explosionProof: boolean;
  explosionProofNote?: string;
  highPressureWettedChange?: {
    thresholdKpa: number;
    note: string;
  };
  mandatoryChecks: string[];
}

export interface LevelSensorRule {
  kind: 'level';
  model: string;
  sourceFile: string;
  sourcePages: number[];
  mountType: Exclude<LevelMountType, 'any'>;
  mountLabel: string;
  gaugeRatingsMH2O: number[];
  absoluteRatingsMH2O: number[];
  accuracyPct: number;
  accuracyText: string;
  outputs: Exclude<PressureOutputOption, 'any'>[];
  operatingTempC: { min: number; max: number };
  wettedMaterials: string[];
  hasDisplay: boolean;
  explosionProof: boolean;
  mandatoryChecks: string[];
}

export interface DiscreteTempRating {
  minC: number;
  maxC: number;
  label: string;
}

export interface TemperatureSensorRule {
  kind: 'temperature';
  model: string;
  sourceFile: string;
  sourcePages: number[];
  isModelPlaceholder: boolean;
  application: 'fixed' | 'portable';
  powerType: 'dc_16_28v' | 'battery_aaa';
  powerText: string;
  familyRangeC: { min: number; max: number };
  discreteRatingsC: DiscreteTempRating[] | null;
  accuracyPct: number;
  accuracyText: string;
  ambientTempC: { min: number; max: number };
  analogOutputs: Exclude<TempAnalogOutput, 'any'>[];
  relayChannels: 0 | 1 | 2;
  hasRs485: boolean;
  tubeMaterials: Exclude<TempTubeMaterial, 'any'>[];
  customTubeMaterialAllowed: boolean;
  tubeDiametersMm: Exclude<TempTubeDiameter, 'any'>[];
  connections: Exclude<TempConnection, 'any'>[];
  customConnectionAllowed: boolean;
  electricalConnection: string;
  displayText: string;
  mandatoryChecks: string[];
}

export type SensorRule = PressureSensorRule | LevelSensorRule | TemperatureSensorRule;

const DPI_DPO_DISCRETE_RATINGS: DiscretePressureRating[] = [
  { label: '±100 Pa', minKpa: -0.1, maxKpa: 0.1, accuracyPct: 0.5, accuracyText: '±0.5%FS ±1digit (< ±1kPa)' },
  { label: '±200 Pa', minKpa: -0.2, maxKpa: 0.2, accuracyPct: 0.5, accuracyText: '±0.5%FS ±1digit (< ±1kPa)' },
  { label: '±1 kPa', minKpa: -1, maxKpa: 1, accuracyPct: 0.25, accuracyText: '±0.25%FS ±1digit' },
  { label: '±4 kPa', minKpa: -4, maxKpa: 4, accuracyPct: 0.25, accuracyText: '±0.25%FS ±1digit' },
  { label: '±10 kPa', minKpa: -10, maxKpa: 10, accuracyPct: 0.25, accuracyText: '±0.25%FS ±1digit' },
  { label: '±100 kPa', minKpa: -100, maxKpa: 100, accuracyPct: 0.25, accuracyText: '±0.25%FS ±1digit' },
];

export const SENSOR_RULES: Record<string, SensorRule> = {
  SCA: {
    kind: 'pressure',
    model: 'SCA',
    sourceFile: 'sca-k.pdf',
    sourcePages: [1, 2],
    subSpecs: [
      {
        id: 'sca-gauge',
        label: '게이지압 전용 (0~100 kPa ... 1 MPa)',
        supportedPressureRefs: ['gauge'],
        supportedVacuumRefs: [],
        envelopes: {
          gauge: {
            minKpa: 0,
            maxKpa: 1000,
            minFullScaleKpa: 100,
            catalogText: 'Gauge: 0~100 kPa ... 1 MPa',
          },
        },
        accuracyPct: 1.0,
        accuracyBasis: 'FS',
        accuracyFootnote: '정밀도 ±1%FS (영점/출력 온도특성 ±0.06%FS/℃, 보상 -10~70℃)',
        wettedMaterials: ['PTFE', 'VITON', 'PP', 'PVDF', 'KALREZ', 'Perfluoroelastomer'],
        wettedMaterialNote: '접액 Body(PTFE/PP/PVDF) 및 O-ring(VITON/KALREZ/Perfluoroelastomer) 옵션 선택 (p.2)',
      },
    ],
    mediaCompatibility: {
      non_corrosive_gas: 'supported',
      corrosive_gas: 'conditional',
      non_corrosive_liquid: 'supported',
      corrosive_liquid: 'conditional',
      seawater: 'conditional',
    },
    mediaNote: '테프론 코팅 세라믹 압력셀 적용 내부식형이나, 화학약품 농도·온도·접액 Body 및 O-ring 적합성 별도 확인 필수',
    outputs: ['1-5V', '4-20mA_3W', 'RS485', 'npn_pnp'],
    ambientTempC: { min: -20, max: 80 },
    processTempC: { min: -20, max: 80 },
    ports: ['R(PT) 1/4"', 'R(PT) 3/8"', 'R(PT) 1/2"', 'G(PF) 1/2"(F)', 'Sleeve 1/4"', 'Flare 1/4"'],
    portNote: '압력포트: R(PT) 1/4", 3/8", 1/2", G(PF) 1/2"(F), Sleeve/Flare 1/4" (p.1~2)',
    hasDisplay: true,
    displayNote: '단면 또는 양면 3-1/2 Digit LED 디스플레이',
    explosionProof: false,
    mandatoryChecks: [
      '카탈로그에 개별 정격 목록이 명시되지 않았으므로 주문 가능 정격 범위(0~100kPa...1MPa) 확인 필요 (sca-k.pdf p.1~2)',
      '화학약품 농도·온도에 따른 접액 Body(PTFE/PP/PVDF) 및 O-ring(VITON/KALREZ/Perfluoroelastomer) 적합성 별도 확인 필수',
      '단면/양면 디스플레이 및 케이블/커넥터 출력단 형태 주문 옵션 확인 필요 (sca-k.pdf p.2)',
    ],
  },

  DPIA: {
    kind: 'pressure',
    model: 'DPIA',
    sourceFile: 'dpi-k.pdf',
    sourcePages: [1, 2, 3],
    subSpecs: [
      {
        id: 'dpia-std',
        label: '비부식성 가스 차압/게이지/음압 (±100Pa ~ ±100kPa)',
        supportedPressureRefs: ['differential', 'gauge', 'compound'],
        supportedVacuumRefs: ['gauge_vacuum', 'differential'],
        discreteRatings: DPI_DPO_DISCRETE_RATINGS,
        accuracyPct: 0.25,
        accuracyBasis: 'FS_DIGIT',
        accuracyFootnote:
          '±0.25%FS ±1digit (±1kPa 미만: ±0.5%FS ±1digit). 정밀도 및 온도 특성은 ±100% 범위 기준이며 조정압력범위 비율에 반비례함 (DPIA: DIP 스위치 8단계 조정).',
        wettedMaterials: ['비부식성 가스용 (카탈로그 접액 재질 미명시)'],
        wettedMaterialNote: '비부식성 가스만 명시 (dpi-k.pdf p.1)',
        diffPortLimitNote: '허용압력 300%FS Max, 파괴압력 500%FS Min; 고압(H)/저압(L) 포트 연결 및 수지파이프(±10kPa 이하) 제한 확인 (dpi-k.pdf p.1~2)',
      },
    ],
    mediaCompatibility: {
      non_corrosive_gas: 'supported',
      corrosive_gas: 'excluded',
      non_corrosive_liquid: 'excluded',
      corrosive_liquid: 'excluded',
      seawater: 'excluded',
    },
    mediaNote: '비부식성 가스 전용 (부식성 가스 및 액체 사용 불가)',
    outputs: ['4-20mA_2W'],
    ambientTempC: { min: -20, max: 70, note: 'LCD 동작 온도 -10~70℃, 얼거나 결로 없을 것' },
    processTempC: { min: -20, max: 70, note: '얼거나 결로 없을 것' },
    ports: ['M5(F)', 'Ø4.8 수지파이프 (±10kPa 이하)', 'Ø4.8/Ø5.9 SUS 니플'],
    portNote: 'M5(F), Ø4.8 수지파이프(±10kPa 이하), Ø4.8/Ø5.9 스테인레스스틸 니플 (dpi-k.pdf p.1, 3)',
    hasDisplay: true,
    displayNote: '4 Digit Backlight LCD (-5000~5000, LCD 동작 -10~70℃)',
    explosionProof: false,
    mandatoryChecks: [
      '정확도 각주 확인: ±100% 범위 기준이며 ±1digit 포함, DIP 스위치 8단계 조정 시 조정 비율에 반비례하여 정밀도 변화 (dpi-k.pdf p.1)',
      '비부식성 가스 전용이며 결로/동결 없는 환경 조건 확인 필요',
      'Ø4.8 수지파이프 포트는 ±10kPa 이하에서만 적용 가능 — 포트 옵션(M5/SUS 니플) 확인 필요',
    ],
  },

  DPIB: {
    kind: 'pressure',
    model: 'DPIB',
    sourceFile: 'dpi-k.pdf',
    sourcePages: [1, 2, 3],
    subSpecs: [
      {
        id: 'dpib-std',
        label: '비부식성 가스 차압/게이지/음압 (±100Pa ~ ±100kPa, 디스플레이 없음)',
        supportedPressureRefs: ['differential', 'gauge', 'compound'],
        supportedVacuumRefs: ['gauge_vacuum', 'differential'],
        discreteRatings: DPI_DPO_DISCRETE_RATINGS,
        accuracyPct: 0.25,
        accuracyBasis: 'FS_DIGIT',
        accuracyFootnote:
          '±0.25%FS ±1digit (±1kPa 미만: ±0.5%FS ±1digit). 정밀도 및 온도 특성은 ±100% 범위 기준이며 조정압력범위 비율에 반비례함 (DPIB: DIP 스위치 8단계 조정).',
        wettedMaterials: ['비부식성 가스용 (카탈로그 접액 재질 미명시)'],
        wettedMaterialNote: '비부식성 가스만 명시 (dpi-k.pdf p.1)',
        diffPortLimitNote: '허용압력 300%FS Max, 파괴압력 500%FS Min; 고압(H)/저압(L) 포트 연결 및 수지파이프(±10kPa 이하) 제한 확인 (dpi-k.pdf p.1~2)',
      },
    ],
    mediaCompatibility: {
      non_corrosive_gas: 'supported',
      corrosive_gas: 'excluded',
      non_corrosive_liquid: 'excluded',
      corrosive_liquid: 'excluded',
      seawater: 'excluded',
    },
    mediaNote: '비부식성 가스 전용 (부식성 가스 및 액체 사용 불가)',
    outputs: ['4-20mA_2W'],
    ambientTempC: { min: -20, max: 70, note: '얼거나 결로 없을 것' },
    processTempC: { min: -20, max: 70, note: '얼거나 결로 없을 것' },
    ports: ['M5(F)', 'Ø4.8 수지파이프 (±10kPa 이하)', 'Ø4.8/Ø5.9 SUS 니플'],
    portNote: 'M5(F), Ø4.8 수지파이프(±10kPa 이하), Ø4.8/Ø5.9 스테인레스스틸 니플 (dpi-k.pdf p.1, 3)',
    hasDisplay: false,
    displayNote: '디스플레이 없음 (Blind Transmitter)',
    explosionProof: false,
    mandatoryChecks: [
      '정확도 각주 확인: ±100% 범위 기준이며 ±1digit 포함, DIP 스위치 8단계 조정 시 조정 비율에 반비례하여 정밀도 변화 (dpi-k.pdf p.1)',
      '비부식성 가스 전용이며 결로/동결 없는 환경 조건 확인 필요',
      'Ø4.8 수지파이프 포트는 ±10kPa 이하에서만 적용 가능 — 포트 옵션 확인 필요',
    ],
  },

  DPIC: {
    kind: 'pressure',
    model: 'DPIC',
    sourceFile: 'dpi-k.pdf',
    sourcePages: [1, 2, 3],
    subSpecs: [
      {
        id: 'dpic-std',
        label: '비부식성 가스 차압/게이지/음압 (±100Pa ~ ±100kPa, 다기능 출력)',
        supportedPressureRefs: ['differential', 'gauge', 'compound'],
        supportedVacuumRefs: ['gauge_vacuum', 'differential'],
        discreteRatings: DPI_DPO_DISCRETE_RATINGS,
        accuracyPct: 0.25,
        accuracyBasis: 'FS_DIGIT',
        accuracyFootnote:
          '±0.25%FS ±1digit (±1kPa 미만: ±0.5%FS ±1digit). 정밀도 및 온도 특성은 ±100% 범위 기준이며 조정압력범위(12.5~100%) 비율에 반비례함.',
        wettedMaterials: ['비부식성 가스용 (카탈로그 접액 재질 미명시)'],
        wettedMaterialNote: '비부식성 가스만 명시 (dpi-k.pdf p.1)',
        diffPortLimitNote: '허용압력 300%FS Max, 파괴압력 500%FS Min; 고압(H)/저압(L) 포트 및 수지파이프(±10kPa 이하) 제한 확인 (dpi-k.pdf p.1~2)',
      },
    ],
    mediaCompatibility: {
      non_corrosive_gas: 'supported',
      corrosive_gas: 'excluded',
      non_corrosive_liquid: 'excluded',
      corrosive_liquid: 'excluded',
      seawater: 'excluded',
    },
    mediaNote: '비부식성 가스 전용 (부식성 가스 및 액체 사용 불가)',
    outputs: ['0-5V', '1-5V', '0-10V', '4-20mA_3W', 'RS485', 'relay_alarm', 'npn_pnp'],
    ambientTempC: { min: -20, max: 70, note: 'LCD 동작 온도 -10~70℃, 얼거나 결로 없을 것' },
    processTempC: { min: -20, max: 70, note: '얼거나 결로 없을 것' },
    ports: ['M5(F)', 'Ø4.8 수지파이프 (±10kPa 이하)', 'Ø4.8/Ø5.9 SUS 니플'],
    portNote: 'M5(F), Ø4.8 수지파이프(±10kPa 이하), Ø4.8/Ø5.9 스테인레스스틸 니플 (dpi-k.pdf p.1, 3)',
    hasDisplay: true,
    displayNote: '4 Digit Backlight LCD (-5000~5000, LCD 동작 -10~70℃)',
    explosionProof: false,
    mandatoryChecks: [
      '정확도 각주 확인: ±100% 범위 기준이며 ±1digit 포함, 12.5~100% 범위 조정 시 조정 비율에 반비례하여 정밀도 변화 (dpi-k.pdf p.1)',
      '비부식성 가스 전용이며 결로/동결 없는 환경 조건 확인 필요',
      '스위치(2CH Relay / NPN / PNP) 및 RS485 조합 주문 코드 확인 필요 (dpi-k.pdf p.3)',
    ],
  },

  DPOH: {
    kind: 'pressure',
    model: 'DPOH',
    sourceFile: 'dpo-k.pdf',
    sourcePages: [1, 2, 3],
    subSpecs: [
      {
        id: 'dpoh-std',
        label: '원형 Ø93 비부식성 가스 차압/게이지/음압 (±100Pa ~ ±100kPa)',
        supportedPressureRefs: ['differential', 'gauge', 'compound'],
        supportedVacuumRefs: ['gauge_vacuum', 'differential'],
        discreteRatings: DPI_DPO_DISCRETE_RATINGS,
        accuracyPct: 0.25,
        accuracyBasis: 'FS_DIGIT',
        accuracyFootnote:
          '±0.25%FS ±1digit (±1kPa 미만: ±0.5%FS ±1digit). 정밀도 및 온도 특성은 ±100% 범위 기준이며 조정압력범위(12.5~100%) 비율에 반비례함.',
        wettedMaterials: ['비부식성 가스용 (카탈로그 접액 재질 미명시)'],
        wettedMaterialNote: '비부식성 가스만 명시 (dpo-k.pdf p.1)',
        diffPortLimitNote: '허용압력 300%FS Max, 파괴압력 500%FS Min; 고압(H)/저압(L) 포트 R(PT)1/8"(F) 확인 (dpo-k.pdf p.1~2)',
      },
    ],
    mediaCompatibility: {
      non_corrosive_gas: 'supported',
      corrosive_gas: 'excluded',
      non_corrosive_liquid: 'excluded',
      corrosive_liquid: 'excluded',
      seawater: 'excluded',
    },
    mediaNote: '비부식성 가스 전용 (부식성 가스 및 액체 사용 불가)',
    outputs: ['4-20mA_2W'],
    ambientTempC: { min: -20, max: 70, note: 'LCD 동작 온도 -10~70℃, 얼거나 결로 없을 것' },
    processTempC: { min: -20, max: 70, note: '얼거나 결로 없을 것' },
    ports: ['R(PT) 1/8"(F)'],
    portNote: 'R(PT) 1/8"(F) 고정, Ø93 마운팅홀(두께 최대 10mm), 브라켓 별매 (dpo-k.pdf p.1~2)',
    hasDisplay: true,
    displayNote: '4 Digit Backlight LCD (-5000~5000, LCD 동작 -10~70℃)',
    explosionProof: false,
    mandatoryChecks: [
      '정확도 각주 확인: ±100% 범위 기준이며 ±1digit 포함, 12.5~100% 조정 비율에 반비례하여 정밀도 변화 (dpo-k.pdf p.1)',
      '비부식성 가스 전용이며 결로/동결 없는 환경 조건 확인 필요',
      'Ø93 패널 마운팅홀(최대 두께 10mm) 및 R(PT)1/8"(F) 포트 설치 조건 확인 필요 (dpo-k.pdf p.2)',
    ],
  },

  'DPO 기타 출력형': {
    kind: 'pressure',
    model: 'DPO 기타 출력형',
    sourceFile: 'dpo-k.pdf',
    sourcePages: [1, 2, 3],
    subSpecs: [
      {
        id: 'dpo-other-std',
        label: '원형 Ø93 컬러 LCD 차압/게이지/음압 (±100Pa ~ ±100kPa)',
        supportedPressureRefs: ['differential', 'gauge', 'compound'],
        supportedVacuumRefs: ['gauge_vacuum', 'differential'],
        discreteRatings: DPI_DPO_DISCRETE_RATINGS,
        accuracyPct: 0.25,
        accuracyBasis: 'FS_DIGIT',
        accuracyFootnote:
          '±0.25%FS ±1digit (±1kPa 미만: ±0.5%FS ±1digit). 정밀도 및 온도 특성은 ±100% 범위 기준이며 조정압력범위(12.5~100%) 비율에 반비례함.',
        wettedMaterials: ['비부식성 가스용 (카탈로그 접액 재질 미명시)'],
        wettedMaterialNote: '비부식성 가스만 명시 (dpo-k.pdf p.1)',
        diffPortLimitNote: '허용압력 300%FS Max, 파괴압력 500%FS Min; 고압(H)/저압(L) 포트 R(PT)1/8"(F) 확인 (dpo-k.pdf p.1~2)',
      },
    ],
    mediaCompatibility: {
      non_corrosive_gas: 'supported',
      corrosive_gas: 'excluded',
      non_corrosive_liquid: 'excluded',
      corrosive_liquid: 'excluded',
      seawater: 'excluded',
    },
    mediaNote: '비부식성 가스 전용 (부식성 가스 및 액체 사용 불가)',
    outputs: ['0-5V', '1-5V', '0-10V', '4-20mA_4W', 'RS485', 'relay_alarm'],
    ambientTempC: { min: -20, max: 70, note: 'LCD 동작 온도 -10~70℃, 얼거나 결로 없을 것' },
    processTempC: { min: -20, max: 70, note: '얼거나 결로 없을 것' },
    ports: ['R(PT) 1/8"(F)'],
    portNote: 'R(PT) 1/8"(F) 고정, Ø93 마운팅홀(두께 최대 10mm), 브라켓 별매 (dpo-k.pdf p.1~2)',
    hasDisplay: true,
    displayNote: '4 Digit Color LCD (-5000~5000, LCD 동작 -10~70℃)',
    explosionProof: false,
    mandatoryChecks: [
      '정확도 각주 확인: ±100% 범위 기준이며 ±1digit 포함, 12.5~100% 조정 비율에 반비례하여 정밀도 변화 (dpo-k.pdf p.1)',
      '전원 사양(17~28Vdc 또는 100~240Vac 이중절연) 및 절연 RS485/2CH Relay 옵션 조합 확인 필요 (dpo-k.pdf p.1, 3)',
      '비부식성 가스 전용이며 결로/동결 없는 환경 조건 확인 필요',
    ],
  },

  PHPH: {
    kind: 'pressure',
    model: 'PHPH',
    sourceFile: 'PHP.pdf',
    sourcePages: [1, 2],
    subSpecs: [
      {
        id: 'phph-std',
        label: '2선 전류형 (Gauge/Compound 최대 100MPa, Absolute 최대 70MPa)',
        supportedPressureRefs: ['gauge', 'compound', 'absolute'],
        supportedVacuumRefs: ['gauge_vacuum', 'absolute'],
        envelopes: {
          gauge: {
            minKpa: 0,
            maxKpa: 100000,
            minFullScaleKpa: 15,
            catalogText: 'Gauge: 0~15kPa ... 100MPa',
            accuracyPct: 0.035,
            accuracyText: 'Gauge ±0.035%FS',
          },
          compound: {
            minKpa: -100,
            maxKpa: 100000,
            minFullScaleKpa: 100,
            catalogText: 'Compound: -100kPa~0~100kPa ... 100MPa',
            accuracyPct: 0.05,
            accuracyText: '기타(Compound/Absolute) ±0.05%FS',
          },
          gauge_vacuum: {
            minKpa: -100,
            maxKpa: 0,
            catalogText: 'Compound 범위 내 음압(-100kPa~0) 확인 필요',
            accuracyPct: 0.05,
            accuracyText: '기타(음압/연성) ±0.05%FS',
          },
          absolute: {
            minKpa: 0,
            maxKpa: 70000,
            minFullScaleKpa: 100,
            catalogText: 'Absolute: 0~100kPa ... 70MPa',
            accuracyPct: 0.05,
            accuracyText: '기타(Absolute) ±0.05%FS',
          },
        },
        accuracyPct: 0.035,
        accuracyBasis: 'FS',
        accuracyFootnote: 'Gauge ±0.035%FS, 기타(Compound/Absolute) ±0.05%FS (보상 -10~50℃, 장기안정성 ±0.05%FS/year)',
        wettedMaterials: ['SS316L', 'VITON', 'SS303 (>35MPa)', 'Titanium 87% Alloy (>35MPa)'],
        wettedMaterialNote: '기본 SS316L, VITON / 35MPa 초과 시 SS303, Titanium 87% Alloy로 접액 재질 변경 (PHP.pdf p.1)',
      },
    ],
    mediaCompatibility: {
      non_corrosive_gas: 'supported',
      corrosive_gas: 'conditional',
      non_corrosive_liquid: 'supported',
      corrosive_liquid: 'conditional',
      seawater: 'conditional',
    },
    mediaNote: '접액 재질(SS316L/VITON, 35MPa 초과 시 SS303/Ti 87% Alloy)의 매체 화학적 호환성 확인 필요',
    outputs: ['4-20mA_2W'],
    ambientTempC: { min: -20, max: 80, note: '보상온도범위 -10~50℃' },
    processTempC: { min: -20, max: 80, note: '보상온도범위 -10~50℃' },
    ports: ['R(PT) 1/4"', 'G(PF) 1/4"', 'NPT 1/4"', 'R/G 1/8", 3/8", 1/2" (주문표)'],
    portNote: '사양표(p.1: R/G/NPT 1/4")와 주문표(p.2: R/G 1/8", 1/4", 3/8", 1/2") 간 포트 차이 확인 필요',
    hasDisplay: false,
    displayNote: '표시기 없음 (TAJIMI 커넥터)',
    explosionProof: false,
    highPressureWettedChange: {
      thresholdKpa: 35000,
      note: '35MPa 초과 압력 구간에서는 접액 재질이 SS316L/VITON에서 SS303 및 Titanium 87% Alloy로 변경됨 — 매체 호환성 재확인 필수 (PHP.pdf p.1)',
    },
    mandatoryChecks: [
      '카탈로그에 개별 정격 목록이 명시되지 않았으므로 원하는 정격의 주문 가능 여부 확인 필요 (PHP.pdf p.1~2)',
      '압력포트는 사양표(p.1)와 주문표(p.2) 기재 내용이 상이하므로 발주 전 포트 규격 확인 필수',
      '전기 연결은 TAJIMI 커넥터 고정이며, 보상온도(-10~50℃) 및 장기안정성(±0.05%FS/year) 확인 필요',
    ],
  },

  'PHP 전압형': {
    kind: 'pressure',
    model: 'PHP 전압형',
    sourceFile: 'PHP.pdf',
    sourcePages: [1, 2],
    subSpecs: [
      {
        id: 'php-vdc-std',
        label: '전압/RS232 출력형 (Gauge/Compound 최대 150MPa, Absolute 최대 70MPa)',
        supportedPressureRefs: ['gauge', 'compound', 'absolute'],
        supportedVacuumRefs: ['gauge_vacuum', 'absolute'],
        envelopes: {
          gauge: {
            minKpa: 0,
            maxKpa: 150000,
            minFullScaleKpa: 15,
            catalogText: 'Gauge: 0~15kPa ... 150MPa',
            accuracyPct: 0.035,
            accuracyText: 'Gauge ±0.035%FS',
          },
          compound: {
            minKpa: -100,
            maxKpa: 150000,
            minFullScaleKpa: 100,
            catalogText: 'Compound: -100kPa~0~100kPa ... 150MPa',
            accuracyPct: 0.05,
            accuracyText: '기타(Compound/Absolute) ±0.05%FS',
          },
          gauge_vacuum: {
            minKpa: -100,
            maxKpa: 0,
            catalogText: 'Compound 범위 내 음압(-100kPa~0) 확인 필요',
            accuracyPct: 0.05,
            accuracyText: '기타(음압/연성) ±0.05%FS',
          },
          absolute: {
            minKpa: 0,
            maxKpa: 70000,
            minFullScaleKpa: 100,
            catalogText: 'Absolute: 0~100kPa ... 70MPa',
            accuracyPct: 0.05,
            accuracyText: '기타(Absolute) ±0.05%FS',
          },
        },
        accuracyPct: 0.035,
        accuracyBasis: 'FS',
        accuracyFootnote: 'Gauge ±0.035%FS, 기타(Compound/Absolute) ±0.05%FS (보상 -10~50℃, 장기안정성 ±0.05%FS/year)',
        wettedMaterials: ['SS316L', 'VITON', 'SS303 (>35MPa)', 'Titanium 87% Alloy (>35MPa)'],
        wettedMaterialNote: '기본 SS316L, VITON / 35MPa 초과 시 SS303, Titanium 87% Alloy로 접액 재질 변경 (PHP.pdf p.1)',
      },
    ],
    mediaCompatibility: {
      non_corrosive_gas: 'supported',
      corrosive_gas: 'conditional',
      non_corrosive_liquid: 'supported',
      corrosive_liquid: 'conditional',
      seawater: 'conditional',
    },
    mediaNote: '접액 재질(SS316L/VITON, 35MPa 초과 시 SS303/Ti 87% Alloy)의 매체 화학적 호환성 확인 필요',
    outputs: ['0-5V', '1-5V', '0-10V', 'RS232'],
    ambientTempC: { min: -20, max: 80, note: '보상온도범위 -10~50℃' },
    processTempC: { min: -20, max: 80, note: '보상온도범위 -10~50℃' },
    ports: ['R(PT) 1/8"', 'G(PF) 1/8"', 'R(PT) 1/4"', 'G(PF) 1/4"', 'R(PT) 3/8"', 'G(PF) 3/8"', 'PT/PF 1/2" (주문표)'],
    portNote: '사양표(p.1: R/G 1/8", 1/4", 3/8")와 주문표(p.2: 1/2" 포함) 간 포트 차이 확인 필요',
    hasDisplay: false,
    displayNote: '표시기 없음 (TAJIMI 커넥터, RS232 통신 S/W 포함)',
    explosionProof: false,
    highPressureWettedChange: {
      thresholdKpa: 35000,
      note: '35MPa 초과 압력 구간에서는 접액 재질이 SS316L/VITON에서 SS303 및 Titanium 87% Alloy로 변경됨 — 매체 호환성 재확인 필수 (PHP.pdf p.1)',
    },
    mandatoryChecks: [
      '카탈로그에 개별 정격 목록이 명시되지 않았으므로 원하는 정격의 주문 가능 여부 확인 필요 (PHP.pdf p.1~2)',
      '압력포트는 사양표(p.1)와 주문표(p.2) 기재 내용이 상이하므로 발주 전 포트 규격 확인 필수',
      'RS232(19200, 8, n, 1)는 전압 출력형(C/E/J) 전용이며 4~20mA(2W)와 병행 불가 (PHP.pdf p.1~2)',
    ],
  },

  PSH: {
    kind: 'pressure',
    model: 'PSH',
    sourceFile: 'PSH.pdf',
    sourcePages: [1, 2, 3],
    subSpecs: [
      {
        id: 'psh-std',
        label: '고정밀 압력 트랜스듀서 (최대 70MPa, ±0.15%FS RSS)',
        supportedPressureRefs: ['gauge', 'compound', 'absolute'],
        supportedVacuumRefs: ['gauge_vacuum', 'absolute'],
        envelopes: {
          gauge: {
            minKpa: 0,
            maxKpa: 70000,
            minFullScaleKpa: 5,
            catalogText: 'Gauge: 0~5kPa ... 70MPa',
          },
          compound: {
            minKpa: -100,
            maxKpa: 70000,
            catalogText: 'Compound(Gauge): -100kPa~0 ... 70MPa',
          },
          gauge_vacuum: {
            minKpa: -100,
            maxKpa: 0,
            catalogText: 'Gauge 음압: -100kPa~0 ... 70MPa',
          },
          absolute: {
            minKpa: 0,
            maxKpa: 70000,
            minFullScaleKpa: 35,
            catalogText: 'Absolute: 0~35kPa ... 70MPa',
          },
        },
        accuracyPct: 0.15,
        accuracyBasis: 'FS_RSS',
        accuracyFootnote: '±0.15%FS(RSS) (영점/출력 온도특성 ±0.03%FS/℃, 보상 -10~70℃)',
        wettedMaterials: ['SS316L', 'Viton'],
        wettedMaterialNote: 'SS316L, Viton (PSH.pdf p.1)',
      },
    ],
    mediaCompatibility: {
      non_corrosive_gas: 'supported',
      corrosive_gas: 'conditional',
      non_corrosive_liquid: 'supported',
      corrosive_liquid: 'conditional',
      seawater: 'conditional',
    },
    mediaNote: '접액 재질 SS316L 및 Viton의 매체 화학적 호환성 확인 필요',
    outputs: ['0-5V', '1-5V', '0-10V', '4-20mA_2W', '4-20mA_3W'],
    conditionalOutputs: {
      '4-20mA_4W': '주문표(p.3, 코드 F)에는 4Wire 4~20mA가 표기되어 있으나 사양표(p.1)에는 2/3Wire만 기재되어 제조사 확인 필수',
    },
    ambientTempC: { min: -20, max: 80, note: '보상온도범위 -10~70℃' },
    processTempC: { min: -20, max: 80, note: '보상온도범위 -10~70℃' },
    ports: ['R(PT) 1/8"', 'G(PF) 1/8"', 'R(PT) 1/4"', 'G(PF) 1/4"', 'R(PT) 3/8"', 'G(PF) 3/8"'],
    portNote: 'R(PT)/G(PF) 1/8", 1/4", 3/8" 및 전기연결(Connector / Head / DIN 43650-A) 조합 확인 필요 (PSH.pdf p.1~3)',
    hasDisplay: false,
    displayNote: '표시기 없음',
    explosionProof: false,
    mandatoryChecks: [
      '카탈로그에 개별 정격 목록이 명시되지 않았으므로 주문 가능 정격 확인 필요 (PSH.pdf p.1)',
      '전기 연결 방식(Connector: 2/3/4W, DIN: 2/3W, Head: 2W)과 출력 배선 수 조합 확인 필수 (PSH.pdf p.2~3)',
      '주문표의 4선 전류(4~20mA 4W)는 사양표와 차이가 있으므로 적용 시 사전 확인 필요',
    ],
  },

  PXA: {
    kind: 'pressure',
    model: 'PXA',
    sourceFile: 'pxa.pdf',
    sourcePages: [1, 2, 3],
    subSpecs: [
      {
        id: 'pxa-025',
        label: '±0.25%FS형 (게이지/절대 최대 70MPa, 차압 최대 3.5MPa)',
        supportedPressureRefs: ['gauge', 'compound', 'absolute', 'differential'],
        supportedVacuumRefs: ['gauge_vacuum', 'absolute', 'differential'],
        envelopes: {
          gauge: {
            minKpa: 0,
            maxKpa: 70000,
            minFullScaleKpa: 10,
            catalogText: '±0.25%FS Gauge: 0~10kPa ... 70MPa',
          },
          compound: {
            minKpa: -100,
            maxKpa: 70000,
            catalogText: '±0.25%FS Compound(Gauge): -100kPa~0 ... 70MPa',
          },
          gauge_vacuum: {
            minKpa: -100,
            maxKpa: 0,
            catalogText: '±0.25%FS Gauge 음압: -100kPa~0 ... 70MPa',
          },
          absolute: {
            minKpa: 0,
            maxKpa: 70000,
            minFullScaleKpa: 10,
            catalogText: '±0.25%FS Absolute: 0~10kPa ... 70MPa',
          },
          differential: {
            minKpa: 0,
            maxKpa: 3500,
            minFullScaleKpa: 5,
            catalogText: '±0.25%FS Differential: 0~5kPa ... 3.5MPa',
          },
        },
        accuracyPct: 0.25,
        accuracyBasis: 'FS',
        accuracyFootnote: '±0.25%FS (코드 S, 영점/출력 온도특성 ±0.03%FS/℃)',
        wettedMaterials: ['SS316L'],
        wettedMaterialNote: '0.25%FS형 접액 재질: SS316L (pxa.pdf p.1)',
        diffLinePressureMaxKpa: 7000,
        diffPortLimitNote:
          '차압 공통압력(Line Pressure) 최대 7MPa; 허용압력은 고압측 정격 또는 7MPa 중 작은 값, 저압측 정격 또는 1MPa 중 작은 값 (pxa.pdf p.1 각주 2, 3)',
      },
      {
        id: 'pxa-050',
        label: '±0.5%FS 고압형 (게이지 71~500MPa 전용)',
        supportedPressureRefs: ['gauge'],
        supportedVacuumRefs: [],
        envelopes: {
          gauge: {
            minKpa: 0,
            maxKpa: 500000,
            minFullScaleKpa: 71000,
            catalogText: '±0.5%FS Gauge: 0~71 ... 500MPa',
          },
        },
        accuracyPct: 0.5,
        accuracyBasis: 'FS',
        accuracyFootnote: '±0.5%FS (코드 L, 71~500MPa 게이지압 전용, 온도특성 ±0.05%FS/℃)',
        wettedMaterials: ['SS316L', 'Ti 87%'],
        wettedMaterialNote: '0.5%FS 고압형 접액 재질: SS316L, Ti 87% (pxa.pdf p.1)',
        highPressurePortThresholdKpa: 150000,
        highPressurePortNote: '150MPa(1500bar) 초과 시 압력포트 9/16-18 UNF Female 전용 (pxa.pdf p.1~3)',
      },
    ],
    mediaCompatibility: {
      non_corrosive_gas: 'supported',
      corrosive_gas: 'conditional',
      non_corrosive_liquid: 'supported',
      corrosive_liquid: 'conditional',
      seawater: 'conditional',
    },
    mediaNote: '접액 재질(0.25%FS: SS316L / 0.5%FS: SS316L, Ti 87%)의 화학적 호환성 별도 확인 필요',
    outputs: ['0-5V', '1-5V', '0-10V', '4-20mA_2W'],
    ambientTempC: { min: -20, max: 60 },
    processTempC: { min: -40, max: 120 },
    ports: [
      'R1/4"',
      'G1/4"',
      'R3/8"',
      'G3/8"',
      'R1/2"',
      'G1/2"',
      '9/16-18 UNF(F) (>1500bar)',
      'Flange/기타',
      '차압: R(PT)1/4"(F), UNF 7/16 Flare',
    ],
    portNote: '일반형 R/G 1/4", 3/8", 1/2", >1500bar 9/16UNF(F), 플랜지; 차압형 R(PT)1/4"(F) 또는 UNF 7/16 Flare (pxa.pdf p.1, 3)',
    hasDisplay: false,
    displayNote: '표시기 없음 (방폭 Head 타입, G(PF) 1/2" 전기연결)',
    explosionProof: true,
    explosionProofNote: '카탈로그 표기: Ex d IIC T6, IP65 — 실제 방폭 인증 유효성·국가 인증(KCs/ATEX 등) 및 현장 방폭 설치 조건 별도 확인 필수 (자동 보증 불가)',
    mandatoryChecks: [
      '방폭(Ex d IIC T6, IP65)은 카탈로그 표기 기준이며 실제 인증 유효성 및 현장 위험지역 설치 조건 별도 확인 필수 (pxa.pdf p.1)',
      '카탈로그에 개별 정격 목록이 명시되지 않았으므로 원하는 정격의 주문 가능 여부 확인 필요',
      '주위 온도(-20~60℃)와 공정 온도(-40~120℃)가 구분되므로 설치 환경 온도 별도 확인 필요',
    ],
  },

  PLF: {
    kind: 'level',
    model: 'PLF',
    sourceFile: 'plf_s_k.pdf',
    sourcePages: [1, 2, 3],
    mountType: 'flange',
    mountLabel: 'Flange (플랜지형)',
    gaugeRatingsMH2O: [1, 3.5, 10, 20, 35, 70, 200, 350],
    absoluteRatingsMH2O: [10, 20, 35, 70, 200, 350],
    accuracyPct: 0.25,
    accuracyText: '±0.25%FS(RSS), 100% range 기준',
    outputs: ['4-20mA_2W'],
    operatingTempC: { min: -20, max: 80 },
    wettedMaterials: ['Titanium', 'SS316L'],
    hasDisplay: false,
    explosionProof: false,
    mandatoryChecks: [
      '명시 정격(mH2O) 기준 선별이며, 액체 밀도(비중) 및 탱크 압력 확인 전 실제 액위(m) 자동 환산 금지 (plf_s_k.pdf p.1)',
      '정밀도 ±0.25%FS(RSS)는 100% range 기준 — 외부 AMP Box 30~100% 범위 조정 후 정확도 변화 별도 확인 필요',
      '압력식 접촉형(Flange 설치, 센서 IP68 / AMP Box IP65, Vented 케이블 길이 주문 지정) — KR 선급 인증 유효성 및 매체별 Titanium/SS316L 적합성 확인 필요',
    ],
  },

  PLS: {
    kind: 'level',
    model: 'PLS',
    sourceFile: 'plf_s_k.pdf',
    sourcePages: [1, 2, 3],
    mountType: 'g3_4_m',
    mountLabel: 'G3/4"(M) 수나사형',
    gaugeRatingsMH2O: [1, 3.5, 10, 20, 35, 70, 200, 350],
    absoluteRatingsMH2O: [10, 20, 35, 70, 200, 350],
    accuracyPct: 0.25,
    accuracyText: '±0.25%FS(RSS), 100% range 기준',
    outputs: ['4-20mA_2W'],
    operatingTempC: { min: -20, max: 80 },
    wettedMaterials: ['Titanium', 'SS316L'],
    hasDisplay: false,
    explosionProof: false,
    mandatoryChecks: [
      '명시 정격(mH2O) 기준 선별이며, 액체 밀도(비중) 및 탱크 압력 확인 전 실제 액위(m) 자동 환산 금지 (plf_s_k.pdf p.1)',
      '정밀도 ±0.25%FS(RSS)는 100% range 기준 — 외부 AMP Box 30~100% 범위 조정 후 정확도 변화 별도 확인 필요',
      '압력식 접촉형(G3/4"(M) 나사 설치, 센서 IP68 / AMP Box IP65, 케이블 길이 주문 지정) — KR 선급 인증 유효성 및 재질 적합성 확인 필요',
    ],
  },

  PLK: {
    kind: 'level',
    model: 'PLK',
    sourceFile: 'plf_s_k.pdf',
    sourcePages: [1, 2, 3],
    mountType: 'g1_f',
    mountLabel: 'G1"(F) 암나사형',
    gaugeRatingsMH2O: [1, 3.5, 10, 20, 35, 70, 200, 350],
    absoluteRatingsMH2O: [10, 20, 35, 70, 200, 350],
    accuracyPct: 0.25,
    accuracyText: '±0.25%FS(RSS), 100% range 기준',
    outputs: ['4-20mA_2W'],
    operatingTempC: { min: -20, max: 80 },
    wettedMaterials: ['Titanium', 'SS316L'],
    hasDisplay: false,
    explosionProof: false,
    mandatoryChecks: [
      '명시 정격(mH2O) 기준 선별이며, 액체 밀도(비중) 및 탱크 압력 확인 전 실제 액위(m) 자동 환산 금지 (plf_s_k.pdf p.1)',
      '정밀도 ±0.25%FS(RSS)는 100% range 기준 — 외부 AMP Box 30~100% 범위 조정 후 정확도 변화 별도 확인 필요',
      '압력식 접촉형(G1"(F) 나사 설치, 센서 IP68 / AMP Box IP65, 케이블 길이 주문 지정) — KR 선급 인증 유효성 및 재질 적합성 확인 필요',
    ],
  },

  'TSG**A': {
    kind: 'temperature',
    model: 'TSG**A',
    sourceFile: 'tsg-k.pdf',
    sourcePages: [1, 2, 3],
    isModelPlaceholder: true,
    application: 'fixed',
    powerType: 'dc_16_28v',
    powerText: '16~28Vdc',
    familyRangeC: { min: -50, max: 400 },
    discreteRatingsC: null,
    accuracyPct: 0.5,
    accuracyText: '±0.5%FS ±1digit',
    ambientTempC: { min: -20, max: 80 },
    analogOutputs: ['0-5V', '1-5V', '0-10V', '4-20mA_3W', '4-20mA_2W'],
    relayChannels: 0,
    hasRs485: false,
    tubeMaterials: ['STS316', 'STS316L', 'STS304', 'Inconel600', 'other'],
    customTubeMaterialAllowed: true,
    tubeDiametersMm: ['3.2', '4.8', '6.4', '8.0'],
    connections: ['R1/4', 'G1/4', 'R3/8', 'G3/8', 'R1/2', 'G1/2', 'flange', 'other'],
    customConnectionAllowed: true,
    electricalConnection: '케이블',
    displayText: '4digit 적색 LED (높이 15mm), 샘플링 0.5s, IP65',
    mandatoryChecks: [
      'TSG**A는 완성 주문번호가 아닌 알람 없음(아날로그 전용) 유형 표기입니다 (** = Sensing Part 형태 + 아날로그 출력 코드, tsg-k.pdf p.1, 3)',
      '제품군 범위(-50...400℃) 내 1차 후보이며, 원하는 임의 주문 범위 제작 가능 여부 및 정밀도(±0.5%FS ±1digit) 확인 필요',
      '보호관 재질(STS316/316L/304/Inconel600 등)만으로 화학적 호환성을 보증하지 않으며, 외경·삽입 길이(U)·전체 길이(L)·체결부 주문 옵션 확인 필수',
    ],
  },

  'TSG**B': {
    kind: 'temperature',
    model: 'TSG**B',
    sourceFile: 'tsg-k.pdf',
    sourcePages: [1, 2, 3],
    isModelPlaceholder: true,
    application: 'fixed',
    powerType: 'dc_16_28v',
    powerText: '16~28Vdc',
    familyRangeC: { min: -50, max: 400 },
    discreteRatingsC: null,
    accuracyPct: 0.5,
    accuracyText: '±0.5%FS ±1digit',
    ambientTempC: { min: -20, max: 80 },
    analogOutputs: ['0-5V', '1-5V', '0-10V', '4-20mA_3W'],
    relayChannels: 2,
    hasRs485: false,
    tubeMaterials: ['STS316', 'STS316L', 'STS304', 'Inconel600', 'other'],
    customTubeMaterialAllowed: true,
    tubeDiametersMm: ['3.2', '4.8', '6.4', '8.0'],
    connections: ['R1/4', 'G1/4', 'R3/8', 'G3/8', 'R1/2', 'G1/2', 'flange', 'other'],
    customConnectionAllowed: true,
    electricalConnection: 'DIN 커넥터',
    displayText: '4digit 적색 LED (높이 15mm), 샘플링 0.5s, IP65',
    mandatoryChecks: [
      'TSG**B는 완성 주문번호가 아닌 2Ch Relay(3A 28Vdc / 3A 250Vac) + 아날로그(2W 제외) 유형 표기입니다 (tsg-k.pdf p.1, 3)',
      '제품군 범위(-50...400℃) 내 1차 후보이며, 원하는 임의 주문 범위 제작 가능 여부 및 정밀도(±0.5%FS ±1digit) 확인 필요',
      '보호관 재질만으로 화학적 호환성을 보증하지 않으며, 외경·삽입 길이(U)·전체 길이(L)·체결부 및 DIN 커넥터 배선 확인 필수',
    ],
  },

  'TSG**C': {
    kind: 'temperature',
    model: 'TSG**C',
    sourceFile: 'tsg-k.pdf',
    sourcePages: [1, 2, 3],
    isModelPlaceholder: true,
    application: 'fixed',
    powerType: 'dc_16_28v',
    powerText: '16~28Vdc',
    familyRangeC: { min: -50, max: 400 },
    discreteRatingsC: null,
    accuracyPct: 0.5,
    accuracyText: '±0.5%FS ±1digit',
    ambientTempC: { min: -20, max: 80 },
    analogOutputs: ['0-5V', '1-5V', '0-10V', '4-20mA_3W'],
    relayChannels: 1,
    hasRs485: true,
    tubeMaterials: ['STS316', 'STS316L', 'STS304', 'Inconel600', 'other'],
    customTubeMaterialAllowed: true,
    tubeDiametersMm: ['3.2', '4.8', '6.4', '8.0'],
    connections: ['R1/4', 'G1/4', 'R3/8', 'G3/8', 'R1/2', 'G1/2', 'flange', 'other'],
    customConnectionAllowed: true,
    electricalConnection: 'DIN 커넥터',
    displayText: '4digit 적색 LED (높이 15mm), 샘플링 0.5s, IP65',
    mandatoryChecks: [
      'TSG**C는 완성 주문번호가 아닌 1Ch Relay + RS485 Modbus RTU(8N1) + 아날로그(2W 제외) 유형 표기입니다 (tsg-k.pdf p.1, 3)',
      '제품군 범위(-50...400℃) 내 1차 후보이며, 원하는 임의 주문 범위 제작 가능 여부 및 정밀도(±0.5%FS ±1digit) 확인 필요',
      '보호관 재질만으로 화학적 호환성을 보증하지 않으며, 외경·삽입 길이(U)·전체 길이(L)·체결부 및 DIN 커넥터 배선 확인 필수',
    ],
  },

  TBH: {
    kind: 'temperature',
    model: 'TBH',
    sourceFile: 'tbh.pdf',
    sourcePages: [1, 2],
    isModelPlaceholder: false,
    application: 'portable',
    powerType: 'battery_aaa',
    powerText: 'AAA 알카라인 1.5V × 3',
    familyRangeC: { min: -50, max: 400 },
    discreteRatingsC: [
      { minC: -50, maxC: 0, label: '-50~0°C' },
      { minC: -50, maxC: 50, label: '-50~50°C' },
      { minC: 0, maxC: 50, label: '0~50°C' },
      { minC: 0, maxC: 100, label: '0~100°C' },
      { minC: 0, maxC: 200, label: '0~200°C' },
      { minC: 0, maxC: 300, label: '0~300°C' },
      { minC: 0, maxC: 400, label: '0~400°C' },
    ],
    accuracyPct: 0.5,
    accuracyText: '±0.5%FS ±1digit',
    ambientTempC: { min: -10, max: 50 },
    analogOutputs: ['none'],
    relayChannels: 0,
    hasRs485: false,
    tubeMaterials: ['STS316', 'STS316L', 'STS304', 'Titanium', 'Monel'],
    customTubeMaterialAllowed: false,
    tubeDiametersMm: ['3.2', '4.8', '6.4', '8.0'],
    connections: ['R1/8', 'G1/8', 'R1/4', 'G1/4', 'R3/8', 'G3/8'],
    customConnectionAllowed: false,
    electricalConnection: '배터리 내장 (외부 출력 없음)',
    displayText: '±5000 Backlight LCD (Peak / 자동전원차단 / ℃·℉ 전환), IP65',
    mandatoryChecks: [
      '등록된 표준 정격([-50~0], [-50~50], [0~50], [0~100], [0~200], [0~300], [0~400]°C) 중 적합한 주문 범위 및 정밀도(±0.5%FS ±1digit) 확인 필요 (tbh.pdf p.1)',
      '휴대용 배터리(AAA ×3) 표시 전용 모델로 외부 아날로그/릴레이/통신 출력이 없으며 주위 온도 -10~50℃ 제한 확인 필요',
      '보호관 재질만으로 화학적 호환성을 보증하지 않으며, 외경·삽입 길이(ℓ)·전체 길이(L)·체결부 주문 옵션 확인 필수 (tbh.pdf p.2)',
    ],
  },
};
