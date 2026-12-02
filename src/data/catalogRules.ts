import type { CatalogRuleSpec, SearchQuery } from '../types/sensor';

/**
 * SENS I (센스아이) 문의 정보 설정.
 * 카탈로그 제조사(Sensys) 연락처를 센스아이 연락처로 사용하지 않습니다.
 * 미등록(빈 문자열) 상태일 경우 UI에 "기술 상담 및 견적 문의 정보를 준비 중입니다."를 표시합니다.
 */
export const SENSI_CONSULTATION_CONFIG = {
  brandName: 'SENS I (센스아이)',
  phone: '',
  inquiryUrl: '',
  note: '공식 문의 전화 또는 온라인 접수 URL을 등록하면 즉시 연결됩니다.',
} as const;

export const TEMPERATURE_REPRESENTATIVE_IMAGE = 'images/tsg-k.png';

/**
 * TBH 휴대용 온도 지시계 등록 정격 범위 (℃)
 * 등록된 7개 구간 외 임의 구간은 기본 후보로 간주하지 않습니다.
 */
export const TBH_REGISTERED_RANGES_C: ReadonlyArray<readonly [number, number]> = [
  [-50, 0],
  [-50, 50],
  [0, 50],
  [0, 100],
  [0, 200],
  [0, 300],
  [0, 400],
];

/**
 * DPI / DPO 미차압·차압 시리즈 명시 정격 범위 (kPa 기준)
 * ±100Pa, ±200Pa, ±1kPa, ±4kPa, ±10kPa, ±100kPa
 */
export const DPI_DPO_SYMMETRIC_RATINGS_KPA = [0.1, 0.2, 1, 4, 10, 100] as const;

/**
 * 별도 구조화된 카탈로그 공학 규칙 정의.
 * 출처 페이지, 각주(FS, RSS, 1 digit, 조정 범위 조건), 물리적 한계 및 의무 확인 사항을 보존합니다.
 */
export const CATALOG_RULES: Record<string, CatalogRuleSpec> = {
  DPI_DPO: {
    familyKey: 'DPI_DPO',
    displayName: 'DPI / DPO (미차압·차압)',
    categories: ['pressure', 'vacuum'],
    sourcePage: 'DPI / DPO 카탈로그 원문 사양 및 각주 참조',
    summary:
      '비부식성 가스 전용 차압/미차압 센서. 정격: ±100Pa, ±200Pa, ±1kPa, ±4kPa, ±10kPa, ±100kPa.',
    accuracyNote:
      '정확도에 1 digit가 포함되며, 조정 범위(Turn-down / Range adjustment)에 따라 정확도가 변동될 수 있습니다.',
    ratedRangesText: '±100Pa, ±200Pa, ±1kPa, ±4kPa, ±10kPa, ±100kPa',
    mandatoryVerifications: [
      '비부식성 건조 가스 매체 적합성 최종 확인 (부식성 가스·액체 사용 불가)',
      '정확도 각주 확인: ±1 digit 포함 여부 및 조정 범위(Span 조정)에 따른 오차 변화 확인',
      '차압 측정 시 허용 라인압(정압) 및 고·저압 포트 배관 조건 확인',
    ],
  },
  SCA: {
    familyKey: 'SCA',
    displayName: 'SCA (내화학성 게이지 압력)',
    categories: ['pressure', 'vacuum'],
    sourcePage: 'SCA 카탈로그 원문 사양 및 각주 참조',
    summary: '게이지압 전용. 약품/부식성 매체 적용 시 접액 재질 및 화학 적합성 별도 검증 필요.',
    accuracyNote: '카탈로그 원문 정확도 기준(FS/RSS 등) 및 온도 영향 확인 필요.',
    mandatoryVerifications: [
      '게이지압 전용 모델 확인 (절대압·차압 적용 불가)',
      '공정 약품/매체 농도·온도에 따른 내화학성(약품 적합성) 별도 확인 필수',
      '프로세스 포트 규격 및 배선 출력 사양 최종 확인',
    ],
  },
  PHPH: {
    familyKey: 'PHPH',
    displayName: 'PHPH (초고압 압력 트랜스미터)',
    categories: ['pressure', 'vacuum'],
    sourcePage: 'PHPH 카탈로그 원문 사양 및 각주 참조',
    summary:
      '게이지 2선식 전류형 최대 100MPa, 전압형 최대 150MPa 및 RS232 지원. 절대압 최대 70MPa. 35MPa 초과 시 접액 재질 변경.',
    accuracyNote: 'FS / RSS 및 온도 보상 범위 각주 확인 필요.',
    mandatoryVerifications: [
      '35MPa 초과 고압 영역 선택 시 접액부 재질 변경 사양 확인 필수',
      '출력·배선 조합 확인: 게이지 2선식 전류(최대 100MPa), 전압형·RS232(최대 150MPa), 절대압(최대 70MPa)',
      '고압 포트 체결 규격 및 과압(Over-pressure) 안전율 확인',
    ],
  },
  PSH: {
    familyKey: 'PSH',
    displayName: 'PSH (범용/산업용 압력 트랜스미터)',
    categories: ['pressure', 'vacuum'],
    sourcePage: 'PSH 카탈로그 원문 사양 및 각주 참조',
    summary: '최대 70MPa 지원. 배선 방식과 프로세스 포트 조합 주문 가능 여부 확인 필요.',
    accuracyNote: '카탈로그 원문 정확도(FS/RSS) 및 조건 각주 확인 필요.',
    mandatoryVerifications: [
      '최대 정격 70MPa 이내 적용 및 요구 출력 배선(2선/3선/전압)과 포트 조합 가능 여부 확인',
      '공정 매체와 접액 재질의 화학적 호환성 확인',
    ],
  },
  PXA: {
    familyKey: 'PXA',
    displayName: 'PXA (고정밀·방폭 압력/차압)',
    categories: ['pressure', 'vacuum'],
    sourcePage: 'PXA 카탈로그 원문 사양 및 각주 참조',
    summary:
      '0.25%FS 등급: 게이지/절대 최대 70MPa, 차압 최대 3.5MPa. 0.5%FS 등급: 게이지 71~500MPa.',
    accuracyNote:
      '0.25%FS와 0.5%FS 세부 모델/압력 범위가 분리되어 있으며, 차압 시 공통압력(라인압) 조건 확인 필요.',
    mandatoryVerifications: [
      '정확도 등급별 한계 확인 (0.25%FS: 게이지/절대 ≤70MPa, 차압 ≤3.5MPa / 0.5%FS: 게이지 71~500MPa)',
      '방폭 인증 등급 유효성 및 설치 구역(Zone/Ex) 적합성 별도 확인',
      '차압 선택 시 정압/공통압력(Line Pressure) 및 고·저압 포트 조건 별도 확인',
    ],
  },
  PL_SERIES: {
    familyKey: 'PL_SERIES',
    displayName: 'PLF / PLS / PLK (압력식 접촉형 레벨)',
    categories: ['level'],
    sourcePage: 'PLF / PLS / PLK 카탈로그 원문 사양 및 각주 참조',
    summary:
      '압력식 접촉형 수위/레벨 센서. 카탈로그 명시 정격(mH2O)만 사용 가능하며 밀도/탱크 압력 미확인 시 실제 액위 환산 금지.',
    accuracyNote: '제로/스팬 조정(조정 범위) 후 정확도 변화를 별도 확인해야 합니다.',
    mandatoryVerifications: [
      '액체 밀도(비중) 및 탱크 내부 압력(개방형/밀폐형) 확인 전 실제 액위(m) 직접 환산 금지',
      '카탈로그 명시 정격(mH2O) 중 주문 가능 정격 확인',
      '현장 범위 조정(Zero/Span) 후 정확도 변화 및 케이블/플랜지/나사 설치 방식 확인',
    ],
  },
  TSG_A: {
    familyKey: 'TSG_A',
    displayName: 'TSG**A (고정 설치형 온도 · 아날로그 전용)',
    categories: ['temperature'],
    sourcePage: 'TSG 카탈로그 사양표 (알람 유형 A 구분)',
    summary:
      'TSG**A는 완성 주문번호가 아닌 알람 유형 구분(아날로그 전용, 2선식 전류 가능). 제품군 범위 -50~400℃, PT100, 주위 -20~80℃, 16~28Vdc, IP65.',
    accuracyNote: '±0.5%FS ±1digit (FS 기준 및 ±1digit 조건 생략 불가).',
    mandatoryVerifications: [
      'TSG**A는 알람 유형 구분이며 실제 완성 주문번호(프로브/체결/케이블/주문 범위 옵션) 별도 확정 필요',
      '카탈로그 제품군(-50~400℃) 내 임의 주문 범위 제작 가능 여부 및 정격 오차(±0.5%FS ±1digit) 확인',
      '보호관 재질만으로 화학적 호환성을 보증하지 않으므로 공정 매체 적합성 별도 검증',
      '보호관 외경, 삽입 길이, 프로세스 체결 규격 및 전원(16~28Vdc) 확인',
    ],
  },
  TSG_B: {
    familyKey: 'TSG_B',
    displayName: 'TSG**B (고정 설치형 온도 · 2채널 릴레이 + 아날로그)',
    categories: ['temperature'],
    sourcePage: 'TSG 카탈로그 사양표 (알람 유형 B 구분)',
    summary:
      'TSG**B는 완성 주문번호가 아닌 알람 유형 구분(2채널 릴레이 + 아날로그 출력, 2선식 전류 제외). -50~400℃, PT100, 주위 -20~80℃, 16~28Vdc, IP65.',
    accuracyNote: '±0.5%FS ±1digit (FS 기준 및 ±1digit 조건 생략 불가).',
    mandatoryVerifications: [
      'TSG**B는 알람 유형 구분이며 실제 완성 주문번호 및 2채널 릴레이 접점 용량 확인 필요',
      '2선식(2W) 전류 출력 불가 — 아날로그 3W/4W 배선 구성 확인',
      '임의 주문 범위 가능 여부 미확정: 제조사 주문 가능 범위 및 ±0.5%FS ±1digit 정확도 확인',
      '보호관 재질·외경·삽입 길이·체결 규격 및 매체 화학 호환성 별도 확인',
    ],
  },
  TSG_C: {
    familyKey: 'TSG_C',
    displayName: 'TSG**C (고정 설치형 온도 · 1채널 릴레이 + RS485 + 아날로그)',
    categories: ['temperature'],
    sourcePage: 'TSG 카탈로그 사양표 (알람 유형 C 구분)',
    summary:
      'TSG**C는 완성 주문번호가 아닌 알람 유형 구분(1채널 릴레이 + RS485 Modbus RTU + 아날로그, 2선식 전류 제외). -50~400℃, PT100, 주위 -20~80℃, 16~28Vdc, IP65.',
    accuracyNote: '±0.5%FS ±1digit (FS 기준 및 ±1digit 조건 생략 불가).',
    mandatoryVerifications: [
      'TSG**C는 알람 유형 구분이며 실제 완성 주문번호 및 RS485 Modbus RTU 통신 파라미터 확인 필요',
      '2선식(2W) 전류 출력 불가 — 3W/4W 배선 및 16~28Vdc 전원 배선 확인',
      '임의 주문 범위 가능 여부 미확정: 정확한 주문 범위와 ±0.5%FS ±1digit 오차 확인',
      '보호관 재질·외경·삽입 길이·체결 규격 및 매체 화학 호환성 별도 확인',
    ],
  },
  TBH: {
    familyKey: 'TBH',
    displayName: 'TBH (휴대용 배터리 온도 지시계)',
    categories: ['temperature'],
    sourcePage: 'TBH 카탈로그 사양표',
    summary:
      '휴대용 표시 전용(출력 없음), AAA 배터리 3개, PT100, 주위 -10~50℃, IP65. 등록 정격: [-50,0], [-50,50], [0,50], [0,100], [0,200], [0,300], [0,400] ℃.',
    accuracyNote: '±0.5%FS ±1digit (FS 기준 및 ±1digit 조건 생략 불가).',
    ratedRangesText: '[-50,0], [-50,50], [0,50], [0,100], [0,200], [0,300], [0,400] ℃',
    mandatoryVerifications: [
      '등록된 7개 표준 정격 범위 중 요구 범위를 포함하는 정격 코드 및 실제 오차(±0.5%FS ±1digit) 확인',
      '아날로그/디지털 출력 없음(현장 지시 전용) 및 주위 온도 한계(-10~50℃) 준수 확인',
      '보호관 재질·외경·삽입 길이·체결 사양 및 화학적 호환성 별도 확인',
    ],
  },
};

export function createInitialQuery(category: SearchQuery['category'] = 'pressure'): SearchQuery {
  return {
    category,
    pressureRef: 'gauge',
    vacuumRef: 'gauge_negative',
    minVal: '',
    maxVal: '',
    pressureUnit: 'MPa',
    levelUnit: 'mH2O',
    media: 'non_corrosive_gas',
    requestedAccuracyPct: '',
    accuracyBasis: 'any',
    outputWiring: 'any',
    processTempMin: '',
    processTempMax: '',
    ambientTempMin: '',
    ambientTempMax: '',
    wettedMaterial: '',
    processPort: '',
    indicatorRequired: 'any',
    explosionProof: 'any',
    linePressure: '',
    highLowPortCondition: '',
    liquidDensity: '',
    tankPressure: 'unknown',
    levelInstallation: 'any',
    tempUnit: 'C',
    tempAmbientUnit: 'C',
    tempUsage: 'any',
    tempPower: 'any',
    tempOutputWiring: 'any',
    tempRelayChannels: 'any',
    tempRs485Required: 'any',
    thermowellMaterial: '',
    thermowellOd: '',
    insertionLength: '',
    thermowellConnection: '',
  };
}
