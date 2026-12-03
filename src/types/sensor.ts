export type SensorCategoryId = 'pressure' | 'temperature' | 'vacuum' | 'level';

export type PressureReference = 'gauge' | 'absolute' | 'compound' | 'differential';

export type VacuumReference = 'gauge_vacuum' | 'absolute' | 'differential';

export type PressureUnit = 'Pa' | 'kPa' | 'MPa' | 'bar';

export type LevelUnit = 'mH2O' | 'm';

export type TemperatureUnit = 'C' | 'F';

export type MediaType =
  | 'any'
  | 'non_corrosive_gas'
  | 'corrosive_gas'
  | 'non_corrosive_liquid'
  | 'corrosive_liquid'
  | 'seawater';

export type AccuracyBasis = 'any' | 'FS' | 'FS_RSS' | 'FS_DIGIT';

export type PressureOutputOption =
  | 'any'
  | '4-20mA_2W'
  | '4-20mA_3W'
  | '4-20mA_4W'
  | '0-5V'
  | '1-5V'
  | '0-10V'
  | 'RS485'
  | 'RS232'
  | 'relay_alarm'
  | 'npn_pnp';

export type DisplayRequirement = 'any' | 'required' | 'none';

export type ExplosionProofRequirement = 'any' | 'required' | 'not_required';

export type LevelTankPressure = 'unknown' | 'open_atmospheric' | 'sealed_pressurized';

export type LevelMountType = 'any' | 'flange' | 'g3_4_m' | 'g1_f';

export type TempApplication = 'any' | 'fixed' | 'portable';

export type TempPower = 'any' | 'dc_16_28v' | 'battery_aaa';

export type TempAnalogOutput =
  | 'any'
  | 'none'
  | '4-20mA_2W'
  | '4-20mA_3W'
  | '0-5V'
  | '1-5V'
  | '0-10V';

export type TempRelayRequirement = 'any' | 'none' | '1ch' | '2ch';

export type TempRs485Requirement = 'any' | 'required' | 'not_required';

export type TempTubeMaterial =
  | 'any'
  | 'STS316'
  | 'STS316L'
  | 'STS304'
  | 'Inconel600'
  | 'Titanium'
  | 'Monel'
  | 'other';

export type TempTubeDiameter = 'any' | '3.2' | '4.8' | '6.4' | '8.0';

export type TempConnection =
  | 'any'
  | 'R1/8'
  | 'G1/8'
  | 'R1/4'
  | 'G1/4'
  | 'R3/8'
  | 'G3/8'
  | 'R1/2'
  | 'G1/2'
  | 'flange'
  | 'other';

export interface CatalogProductRecord {
  model: string;
  manufacturer: string;
  category: string;
  range_catalog: string;
  accuracy_catalog: string;
  output_catalog: string;
  operating_temperature_catalog: string;
  materials_catalog: string;
  notes: string;
  source: string;
  source_page: number;
  image: string;
  catalog: string;
}

export interface FinderQuery {
  category: SensorCategoryId;

  // Common range inputs (strings to allow smooth decimal/negative editing)
  minRange: string;
  maxRange: string;

  // Pressure / Vacuum specific
  pressureRef: PressureReference;
  vacuumRef: VacuumReference;
  pressureUnit: PressureUnit;
  media: MediaType;
  requiredAccuracyPct: string; // e.g., "0.25", "0.5", ""
  accuracyBasis: AccuracyBasis;
  pressureOutput: PressureOutputOption;
  ambientTempMin: string;
  ambientTempMax: string;
  processTempMin: string;
  processTempMax: string;
  wettedMaterial: string;
  portSpec: string;
  displayReq: DisplayRequirement;
  explosionProof: ExplosionProofRequirement;

  // Differential specific
  diffLinePressure: string;
  diffLinePressureUnit: PressureUnit;
  diffPortNote: string;

  // Level specific
  levelUnit: LevelUnit;
  levelTankPressure: LevelTankPressure;
  levelDensity: string;
  levelMount: LevelMountType;

  // Temperature specific
  tempUnit: TemperatureUnit;
  tempApp: TempApplication;
  tempPower: TempPower;
  tempAnalogOutput: TempAnalogOutput;
  tempRelay: TempRelayRequirement;
  tempRs485: TempRs485Requirement;
  tempTubeMaterial: TempTubeMaterial;
  tempTubeDiameter: TempTubeDiameter;
  tempInsertionLength: string;
  tempConnection: TempConnection;
}

export interface CandidateResult {
  product: CatalogProductRecord;
  matchStatus: 'candidate' | 'conditional';
  matchedVariantLabel?: string;
  matchedDiscreteRatings?: string[];
  selectionReasons: string[];
  verificationItems: string[];
  sourceCitations: string[];
}

export interface SearchOutcome {
  candidates: CandidateResult[];
  globalNotices: string[];
  validationError: string | null;
}
