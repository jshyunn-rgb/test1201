export type SensorCategory = 'pressure' | 'temperature' | 'vacuum' | 'level';

export type PressureReference = 'gauge' | 'absolute' | 'compound' | 'differential';

export type VacuumReference = 'gauge_negative' | 'absolute' | 'differential';

export type PressureUnit = 'Pa' | 'kPa' | 'MPa' | 'bar' | 'mbar';

export type LevelUnit = 'mH2O' | 'cmH2O' | 'mmH2O' | 'kPa';

export type TempUnit = 'C' | 'F';

export type MediaType =
  | 'non_corrosive_gas'
  | 'corrosive_gas'
  | 'non_corrosive_liquid'
  | 'corrosive_liquid'
  | 'steam_high_temp';

export type AccuracyBasis = 'any' | 'FS' | 'RSS';

export type OutputWiringType =
  | 'any'
  | 'current_4_20_2w'
  | 'current_4_20_3w'
  | 'voltage'
  | 'rs232'
  | 'rs485'
  | 'none';

export type TempUsage = 'any' | 'fixed' | 'portable';
export type TempPower = 'any' | 'dc_16_28v' | 'battery_aaa';
export type TempOutputWiring = 'any' | 'analog_2w' | 'analog_3w_4w' | 'none';
export type RelayChannels = 'any' | '0' | '1' | '2';
export type TriStateRequirement = 'any' | 'yes' | 'no';

export type LevelTankPressure = 'unknown' | 'open_atmospheric' | 'sealed_pressurized';
export type LevelInstallation = 'any' | 'submersible' | 'top_flange' | 'bottom_threaded';

export interface SearchQuery {
  category: SensorCategory;
  // Pressure & Vacuum
  pressureRef: PressureReference;
  vacuumRef: VacuumReference;
  minVal: string;
  maxVal: string;
  pressureUnit: PressureUnit;
  levelUnit: LevelUnit;
  media: MediaType;
  requestedAccuracyPct: string;
  accuracyBasis: AccuracyBasis;
  outputWiring: OutputWiringType;
  processTempMin: string;
  processTempMax: string;
  ambientTempMin: string;
  ambientTempMax: string;
  wettedMaterial: string;
  processPort: string;
  indicatorRequired: TriStateRequirement;
  explosionProof: TriStateRequirement;
  // Differential pressure specific
  linePressure: string;
  highLowPortCondition: string;
  // Level specific
  liquidDensity: string;
  tankPressure: LevelTankPressure;
  levelInstallation: LevelInstallation;
  // Temperature specific
  tempUnit: TempUnit;
  tempAmbientUnit: TempUnit;
  tempUsage: TempUsage;
  tempPower: TempPower;
  tempOutputWiring: TempOutputWiring;
  tempRelayChannels: RelayChannels;
  tempRs485Required: TriStateRequirement;
  thermowellMaterial: string;
  thermowellOd: string;
  insertionLength: string;
  thermowellConnection: string;
}

/**
 * Raw product record structure expected from attached products.json (17 records).
 * Field names support flexible catalog JSON schemas while preserving original strings.
 */
export interface RawProductRecord {
  id?: string;
  model?: string;
  name?: string;
  series?: string;
  manufacturer?: string;
  category?: string;
  subCategory?: string;
  pressureReference?: string | string[];
  range?: string;
  rangeRaw?: string;
  accuracy?: string;
  accuracyRaw?: string;
  accuracyFootnote?: string;
  output?: string;
  wiring?: string;
  power?: string;
  temperature?: string;
  ambientTemp?: string;
  processTemp?: string;
  material?: string;
  wettedMaterial?: string;
  port?: string;
  options?: string | string[];
  image?: string;
  pdf?: string;
  catalogPdf?: string;
  source?: string;
  sourcePage?: string;
  footnotes?: string[];
  notes?: string;
  [key: string]: unknown;
}

export interface NormalizedProduct {
  id: string;
  model: string;
  familyKey: string;
  manufacturer: string;
  categoryRaw: string;
  rangeRaw: string;
  accuracyRaw: string;
  outputRaw: string;
  temperatureRaw: string;
  materialRaw: string;
  portRaw: string;
  optionsRaw: string;
  imagePath: string;
  pdfPath: string;
  sourceRef: string;
  originalFootnotes: string[];
  raw: RawProductRecord;
}

export type MatchStatus = 'candidate' | 'conditional' | 'excluded';

export interface EvaluatedSensor {
  product: NormalizedProduct;
  status: MatchStatus;
  reasons: string[];
  verifications: string[];
  footnotes: string[];
  sourcePages: string[];
}

export interface CatalogRuleSpec {
  familyKey: string;
  displayName: string;
  categories: SensorCategory[];
  sourcePage: string;
  summary: string;
  accuracyNote: string;
  ratedRangesText?: string;
  mandatoryVerifications: string[];
}
