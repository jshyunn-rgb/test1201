import {
  CATALOG_RULES,
  DPI_DPO_SYMMETRIC_RATINGS_KPA,
  TBH_REGISTERED_RANGES_C,
  TEMPERATURE_REPRESENTATIVE_IMAGE,
} from '../data/catalogRules';
import type {
  EvaluatedSensor,
  LevelUnit,
  NormalizedProduct,
  PressureUnit,
  RawProductRecord,
  SearchQuery,
  TempUnit,
} from '../types/sensor';

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateQuery(query: SearchQuery): ValidationResult {
  if (query.minVal.trim() === '' || query.maxVal.trim() === '') {
    return { valid: false, error: '최소 측정값과 최대 측정값을 모두 입력해 주세요.' };
  }
  const minNum = Number(query.minVal);
  const maxNum = Number(query.maxVal);
  if (!Number.isFinite(minNum) || !Number.isFinite(maxNum)) {
    return { valid: false, error: '측정값은 유효한 숫자로 입력해야 합니다.' };
  }
  if (minNum >= maxNum) {
    return {
      valid: false,
      error: '측정 범위 오류: 최소 측정값은 최대 측정값보다 작아야 합니다 (min < max).',
    };
  }

  if (query.requestedAccuracyPct.trim() !== '') {
    const acc = Number(query.requestedAccuracyPct);
    if (!Number.isFinite(acc) || acc <= 0) {
      return { valid: false, error: '요구 정확도(%)는 0보다 큰 숫자로 입력해 주세요.' };
    }
  }

  if (query.ambientTempMin.trim() !== '' && query.ambientTempMax.trim() !== '') {
    const aMin = Number(query.ambientTempMin);
    const aMax = Number(query.ambientTempMax);
    if (!Number.isFinite(aMin) || !Number.isFinite(aMax) || aMin > aMax) {
      return { valid: false, error: '주위 온도 최소값은 최대값 이하로 입력해 주세요.' };
    }
  }

  if (query.processTempMin.trim() !== '' && query.processTempMax.trim() !== '') {
    const pMin = Number(query.processTempMin);
    const pMax = Number(query.processTempMax);
    if (!Number.isFinite(pMin) || !Number.isFinite(pMax) || pMin > pMax) {
      return { valid: false, error: '공정 온도 최소값은 최대값 이하로 입력해 주세요.' };
    }
  }

  return { valid: true };
}

export function toKpa(value: number, unit: PressureUnit): number {
  switch (unit) {
    case 'Pa':
      return value * 0.001;
    case 'kPa':
      return value;
    case 'MPa':
      return value * 1000;
    case 'bar':
      return value * 100;
    case 'mbar':
      return value * 0.1;
  }
}

export function toMH2O(value: number, unit: LevelUnit): number {
  switch (unit) {
    case 'mH2O':
      return value;
    case 'cmH2O':
      return value * 0.01;
    case 'mmH2O':
      return value * 0.001;
    case 'kPa':
      return value / 9.80665;
  }
}

/**
 * 검증된 온도 단위 변환: ℃ = (℉ - 32) * 5 / 9
 */
export function toCelsius(value: number, unit: TempUnit): number {
  if (unit === 'C') return value;
  return ((value - 32) * 5) / 9;
}

export function detectFamilyKey(raw: RawProductRecord): string {
  const probe = `${raw.model ?? ''} ${raw.series ?? ''} ${raw.name ?? ''} ${raw.id ?? ''}`
    .toUpperCase()
    .replace(/\s+/g, '');

  if (probe.includes('DPI') || probe.includes('DPO')) return 'DPI_DPO';
  if (probe.includes('SCA')) return 'SCA';
  if (probe.includes('PHPH') || probe.includes('PHP')) return 'PHPH';
  if (probe.includes('PSH')) return 'PSH';
  if (probe.includes('PXA')) return 'PXA';
  if (probe.includes('PLF') || probe.includes('PLS') || probe.includes('PLK')) return 'PL_SERIES';
  if (probe.includes('TSG') && (probe.includes('A') || probe.includes('**A'))) return 'TSG_A';
  if (probe.includes('TSG') && (probe.includes('B') || probe.includes('**B'))) return 'TSG_B';
  if (probe.includes('TSG') && (probe.includes('C') || probe.includes('**C'))) return 'TSG_C';
  if (probe.includes('TBH')) return 'TBH';
  return 'UNKNOWN';
}

function asText(val: unknown): string {
  if (Array.isArray(val)) return val.filter(Boolean).join(', ');
  if (typeof val === 'string') return val.trim();
  if (typeof val === 'number') return String(val);
  return '';
}

export function normalizeCatalogRecords(input: unknown): NormalizedProduct[] {
  let list: RawProductRecord[] = [];
  if (Array.isArray(input)) {
    list = input as RawProductRecord[];
  } else if (input && typeof input === 'object') {
    const obj = input as Record<string, unknown>;
    if (Array.isArray(obj.products)) list = obj.products as RawProductRecord[];
    else if (Array.isArray(obj.items)) list = obj.items as RawProductRecord[];
    else if (Array.isArray(obj.records)) list = obj.records as RawProductRecord[];
  }

  return list.map((raw, idx) => {
    const familyKey = detectFamilyKey(raw);
    const model =
      asText(raw.model) || asText(raw.name) || asText(raw.series) || `Model-${idx + 1}`;
    const isTemp = ['TSG_A', 'TSG_B', 'TSG_C', 'TBH'].includes(familyKey);

    let imagePath = asText(raw.image) || asText(raw.imagePath) || asText(raw.img);
    if (!imagePath && isTemp) {
      imagePath = TEMPERATURE_REPRESENTATIVE_IMAGE;
    }
    if (imagePath && !imagePath.startsWith('images/') && !imagePath.startsWith('/') && !imagePath.startsWith('http')) {
      imagePath = `images/${imagePath}`;
    }

    let pdfPath = asText(raw.catalogPdf) || asText(raw.pdf) || asText(raw.catalog);
    if (pdfPath && !pdfPath.startsWith('catalogs/') && !pdfPath.startsWith('/') && !pdfPath.startsWith('http')) {
      pdfPath = `catalogs/${pdfPath}`;
    }

    const footnotes: string[] = [];
    if (Array.isArray(raw.footnotes)) {
      for (const f of raw.footnotes) {
        if (typeof f === 'string' && f.trim()) footnotes.push(f.trim());
      }
    }
    if (typeof raw.accuracyFootnote === 'string' && raw.accuracyFootnote.trim()) {
      footnotes.push(raw.accuracyFootnote.trim());
    }
    if (typeof raw.notes === 'string' && raw.notes.trim()) {
      footnotes.push(raw.notes.trim());
    }

    return {
      id: asText(raw.id) || `${model.replace(/\s+/g, '_')}_${idx}`,
      model,
      familyKey,
      manufacturer: asText(raw.manufacturer) || 'Sensys',
      categoryRaw: asText(raw.category) || asText(raw.subCategory) || '-',
      rangeRaw: asText(raw.rangeRaw) || asText(raw.range) || '-',
      accuracyRaw: asText(raw.accuracyRaw) || asText(raw.accuracy) || '-',
      outputRaw:
        [asText(raw.output), asText(raw.wiring), asText(raw.power)].filter(Boolean).join(' / ') ||
        '-',
      temperatureRaw:
        [asText(raw.temperature), asText(raw.processTemp), asText(raw.ambientTemp)]
          .filter(Boolean)
          .join(' / ') || '-',
      materialRaw: asText(raw.wettedMaterial) || asText(raw.material) || '-',
      portRaw: asText(raw.port) || '-',
      optionsRaw: asText(raw.options) || '-',
      imagePath,
      pdfPath,
      sourceRef: asText(raw.sourcePage) || asText(raw.source) || CATALOG_RULES[familyKey]?.sourcePage || '-',
      originalFootnotes: footnotes,
      raw,
    };
  });
}

function parseNumericPercent(text: string): number | null {
  const m = text.match(/(\d+(?:\.\d+)?)\s*%/);
  return m ? Number(m[1]) : null;
}

function parseOutputCapabilities(product: NormalizedProduct): {
  supports2w: boolean;
  supports3w: boolean;
  supportsVoltage: boolean;
  supportsRs232: boolean;
  supportsRs485: boolean;
  noOutput: boolean;
} {
  const text = `${product.model} ${product.outputRaw} ${product.optionsRaw}`.toLowerCase();
  const outputOnly = `${product.raw.output ?? product.outputRaw}`.toLowerCase();
  const has2w =
    outputOnly.includes('2선') ||
    outputOnly.includes('2w') ||
    outputOnly.includes('2wire') ||
    outputOnly.includes('2 wire');
  const has3w =
    outputOnly.includes('3선') ||
    outputOnly.includes('3w') ||
    outputOnly.includes('3wire') ||
    outputOnly.includes('4w') ||
    outputOnly.includes('4선') ||
    outputOnly.includes('4wire');
  const hasVoltage =
    outputOnly.includes('0~5') ||
    outputOnly.includes('1~5') ||
    outputOnly.includes('0~10') ||
    outputOnly.includes('전압');
  const hasRs232 = text.includes('rs232') || text.includes('rs-232');
  const hasRs485 = text.includes('rs485') || text.includes('rs-485') || text.includes('modbus');
  const noOutput = text.includes('출력 없음') || text.includes('none') || product.familyKey === 'TBH';

  return {
    supports2w: has2w && !text.includes('2w 제외') && !text.includes('2선식 전류(2w) 제외'),
    supports3w: has3w,
    supportsVoltage: hasVoltage,
    supportsRs232: hasRs232,
    supportsRs485: hasRs485,
    noOutput,
  };
}

function addConditionSummaryVerifications(query: SearchQuery, verifications: string[]) {
  if (query.wettedMaterial.trim()) {
    verifications.push(`요청 접액/보호관 재질('${query.wettedMaterial.trim()}') 주문 옵션 및 화학적 호환성 확인 필요`);
  }
  if (query.processPort.trim()) {
    verifications.push(`요청 프로세스 포트('${query.processPort.trim()}') 제작 가능 규격 확인 필요`);
  }
  if (query.indicatorRequired === 'yes') {
    verifications.push('현장 표시기(Indicator) 내장/부착 옵션 가능 여부 확인 필요');
  }
  if (query.explosionProof === 'yes') {
    verifications.push('방폭 인증(Ex) 등급 유효성 및 설치 구역 적합성 별도 확인 필요');
  }
  if (query.processTempMin.trim() || query.processTempMax.trim()) {
    verifications.push(
      `요청 공정 온도(${query.processTempMin || '?'} ~ ${query.processTempMax || '?'}℃) 허용 한계 및 냉각/사이폰 필요 여부 확인`
    );
  }
  if (query.ambientTempMin.trim() || query.ambientTempMax.trim()) {
    verifications.push(
      `요청 주위 온도(${query.ambientTempMin || '?'} ~ ${query.ambientTempMax || '?'}℃) 및 온도 드리프트 영향 확인`
    );
  }
}

export function evaluateProducts(
  products: NormalizedProduct[],
  query: SearchQuery
): EvaluatedSensor[] {
  const minNum = Number(query.minVal);
  const maxNum = Number(query.maxVal);
  const reqAcc = query.requestedAccuracyPct.trim() ? Number(query.requestedAccuracyPct) : null;

  return products.map((product): EvaluatedSensor => {
    const rule = CATALOG_RULES[product.familyKey];
    const reasons: string[] = [];
    const verifications: string[] = [];
    const footnotes = [...product.originalFootnotes];
    if (rule?.accuracyNote && !footnotes.includes(rule.accuracyNote)) {
      footnotes.push(rule.accuracyNote);
    }

    const sourcePages = [product.sourceRef].filter((s) => s && s !== '-');

    // Helper to exclude quickly
    const exclude = (reason: string): EvaluatedSensor => ({
      product,
      status: 'excluded',
      reasons: [reason],
      verifications: [],
      footnotes,
      sourcePages,
    });

    // 1. Category Routing
    if (query.category === 'temperature') {
      if (!['TSG_A', 'TSG_B', 'TSG_C', 'TBH'].includes(product.familyKey)) {
        return exclude('온도 센서 카테고리에 속하지 않는 모델입니다.');
      }

      const reqMinC = toCelsius(minNum, query.tempUnit);
      const reqMaxC = toCelsius(maxNum, query.tempUnit);
      const ambMinC = query.ambientTempMin.trim()
        ? toCelsius(Number(query.ambientTempMin), query.tempAmbientUnit)
        : null;
      const ambMaxC = query.ambientTempMax.trim()
        ? toCelsius(Number(query.ambientTempMax), query.tempAmbientUnit)
        : null;

      if (reqMinC < -50 || reqMaxC > 400) {
        return exclude(
          `등록된 온도 제품군 최대 측정 가능 범위(-50~400℃)를 벗어납니다 (요청 환산: ${reqMinC.toFixed(1)}~${reqMaxC.toFixed(1)}℃).`
        );
      }

      if (reqAcc !== null && reqAcc < 0.5) {
        return exclude('등록된 PT100 온도 센서의 기본 정확도는 ±0.5%FS ±1digit입니다.');
      }

      if (product.familyKey === 'TBH') {
        if (query.tempUsage === 'fixed') {
          return exclude('TBH는 휴대용 표시 전용 모델로 고정 설치형 용도에 해당하지 않습니다.');
        }
        if (query.tempPower === 'dc_16_28v') {
          return exclude('TBH는 AAA 배터리 3개 전용으로 16~28Vdc 외부 전원을 지원하지 않습니다.');
        }
        if (query.tempOutputWiring === 'analog_2w' || query.tempOutputWiring === 'analog_3w_4w') {
          return exclude('TBH는 현장 표시 전용 모델로 아날로그 출력이 없습니다.');
        }
        if (query.tempRelayChannels === '1' || query.tempRelayChannels === '2') {
          return exclude('TBH는 릴레이 출력을 지원하지 않습니다.');
        }
        if (query.tempRs485Required === 'yes') {
          return exclude('TBH는 RS485 Modbus RTU 통신을 지원하지 않습니다.');
        }
        if ((ambMinC !== null && ambMinC < -10) || (ambMaxC !== null && ambMaxC > 50)) {
          return exclude('TBH 주위 온도 허용 범위(-10~50℃)를 벗어납니다.');
        }

        const matchingRanges = TBH_REGISTERED_RANGES_C.filter(
          ([rMin, rMax]) => rMin <= reqMinC && reqMaxC <= rMax
        );
        if (matchingRanges.length === 0) {
          return exclude(
            `TBH 등록 정격(${TBH_REGISTERED_RANGES_C.map(([a, b]) => `[${a},${b}]`).join(', ')} ℃) 중 요청 범위를 포함하는 정격이 없습니다.`
          );
        }

        reasons.push(
          `휴대용 배터리(AAA×3) 표시 전용 PT100 모델이며 등록 정격 ${matchingRanges
            .map(([a, b]) => `[${a}~${b}℃]`)
            .join(', ')} 범위가 요청 구간을 포함합니다.`
        );
        reasons.push('기본 정확도: ±0.5%FS ±1digit (IP65, 주위 -10~50℃).');
        verifications.push(...(rule?.mandatoryVerifications ?? []));
        if (query.thermowellMaterial || query.thermowellOd || query.insertionLength || query.thermowellConnection) {
          verifications.push(
            `보호관 조건(재질: ${query.thermowellMaterial || '미지정'}, 외경: ${query.thermowellOd || '미지정'}, 삽입 길이: ${query.insertionLength || '미지정'}, 체결: ${query.thermowellConnection || '미지정'}) 주문 사양 확인 필요`
          );
        }
        verifications.push('보호관 재질만으로 화학적 호환성을 보증하지 않으며, 나머지 미확인 주문 옵션 검토가 필요합니다.');

        return {
          product,
          status: 'conditional',
          reasons,
          verifications,
          footnotes,
          sourcePages,
        };
      }

      // TSG_A, TSG_B, TSG_C
      if (query.tempUsage === 'portable') {
        return exclude('TSG 시리즈는 고정 설치형(16~28Vdc)으로 휴대용 배터리 용도에 해당하지 않습니다.');
      }
      if (query.tempPower === 'battery_aaa') {
        return exclude('TSG 시리즈는 16~28Vdc 외부 전원 전용으로 AAA 배터리 구동을 지원하지 않습니다.');
      }
      if ((ambMinC !== null && ambMinC < -20) || (ambMaxC !== null && ambMaxC > 80)) {
        return exclude('TSG 주위 온도 허용 범위(-20~80℃)를 벗어납니다.');
      }

      if (product.familyKey === 'TSG_A') {
        if (query.tempRelayChannels === '1' || query.tempRelayChannels === '2') {
          return exclude('TSG**A는 아날로그 출력 전용 알람 유형으로 릴레이 출력을 제공하지 않습니다.');
        }
        if (query.tempRs485Required === 'yes') {
          return exclude('TSG**A는 RS485 Modbus RTU 통신을 지원하지 않습니다 (TSG**C 필요).');
        }
        if (query.tempOutputWiring === 'none') {
          return exclude('TSG**A는 아날로그 출력 전용 모델입니다.');
        }
        reasons.push(
          '고정 설치형 PT100(-50~400℃, 16~28Vdc, IP65) 아날로그 전용(A형)으로 2선식(2W) 및 3W/4W 아날로그 구성 후보입니다.'
        );
      } else if (product.familyKey === 'TSG_B') {
        if (query.tempOutputWiring === 'analog_2w') {
          return exclude('TSG**B(2채널 릴레이)는 2선식(2W) 전류 출력을 지원하지 않습니다 (2W는 TSG**A 전용).');
        }
        if (query.tempOutputWiring === 'none') {
          return exclude('TSG**B는 아날로그 출력을 포함합니다.');
        }
        if (query.tempRelayChannels === '0' || query.tempRelayChannels === '1') {
          return exclude('TSG**B는 2채널 릴레이 구성입니다.');
        }
        if (query.tempRs485Required === 'yes') {
          return exclude('TSG**B는 RS485 통신을 지원하지 않습니다 (TSG**C 필요).');
        }
        reasons.push(
          '고정 설치형 PT100(-50~400℃, 16~28Vdc, IP65) 2채널 릴레이 + 아날로그 출력(B형, 2W 제외) 후보입니다.'
        );
      } else if (product.familyKey === 'TSG_C') {
        if (query.tempOutputWiring === 'analog_2w') {
          return exclude('TSG**C(RS485)는 2선식(2W) 전류 출력을 지원하지 않습니다 (2W는 TSG**A 전용).');
        }
        if (query.tempOutputWiring === 'none') {
          return exclude('TSG**C는 아날로그 출력을 포함합니다.');
        }
        if (query.tempRelayChannels === '0' || query.tempRelayChannels === '2') {
          return exclude('TSG**C는 1채널 릴레이 + RS485 Modbus RTU 구성입니다.');
        }
        if (query.tempRs485Required === 'no') {
          return exclude('RS485 미사용 조건에서는 TSG**C 대신 TSG**A 또는 TSG**B를 검토하세요.');
        }
        reasons.push(
          '고정 설치형 PT100(-50~400℃, 16~28Vdc, IP65) 1채널 릴레이 + RS485 Modbus RTU + 아날로그(C형, 2W 제외) 후보입니다.'
        );
      }

      reasons.push('기본 정확도: ±0.5%FS ±1digit (FS 및 ±1digit 조건 유지).');
      verifications.push(...(rule?.mandatoryVerifications ?? []));
      if (query.thermowellMaterial || query.thermowellOd || query.insertionLength || query.thermowellConnection) {
        verifications.push(
          `보호관 조건(재질: ${query.thermowellMaterial || '미지정'}, 외경: ${query.thermowellOd || '미지정'}, 삽입 길이: ${query.insertionLength || '미지정'}, 체결: ${query.thermowellConnection || '미지정'}) 조합 가능 여부 확인 필요`
        );
      }
      return {
        product,
        status: 'conditional',
        reasons,
        verifications,
        footnotes,
        sourcePages,
      };
    }

    // 2. Level Category
    if (query.category === 'level') {
      if (product.familyKey !== 'PL_SERIES') {
        return exclude('압력식 접촉형 레벨 센서(PLF/PLS/PLK)에 속하지 않는 모델입니다.');
      }

      const maxMH2O = toMH2O(maxNum, query.levelUnit);
      const minMH2O = toMH2O(minNum, query.levelUnit);

      if (minMH2O < 0) {
        return exclude('레벨 측정 범위는 0 이상의 액위 정격으로 입력해 주세요.');
      }

      // Check explicit mH2O ratings from product.rangeRaw (Gauge: 1,3.5,10,20,35,70,200,350; Absolute: 10,20,35,70,200,350)
      const isAbsoluteLevel = product.model.toLowerCase().includes('absolute') || product.rangeRaw.toLowerCase().includes('absolute');
      const discreteRatings = isAbsoluteLevel
        ? [10, 20, 35, 70, 200, 350]
        : [1, 3.5, 10, 20, 35, 70, 200, 350];
      const enclosingRating = discreteRatings.find((r) => maxMH2O <= r);
      if (!enclosingRating) {
        return exclude(`카탈로그 명시 최대 정격(${discreteRatings[discreteRatings.length - 1]} mH2O)을 초과합니다.`);
      }
      reasons.push(
        `압력식 접촉형 레벨 센서 후보 (요청 최대 ${maxMH2O.toFixed(2)} mH2O → 명시 정격 ${enclosingRating} mH2O 구간 포함, 조정 범위 100~30%).`
      );

      if (query.liquidDensity.trim() === '') {
        verifications.push('액체 밀도(비중) 미입력: 밀도 확인 전 실제 액위 환산 금지');
      } else {
        verifications.push(`입력된 액체 비중(${query.liquidDensity}) 기준 수두압 환산 검증 필요`);
      }

      if (query.tankPressure === 'unknown') {
        verifications.push('탱크 내부 압력(개방형 대기압 vs 밀폐 가압형) 확인 전 실제 액위 환산 금지');
      } else if (query.tankPressure === 'sealed_pressurized') {
        verifications.push('밀폐 가압 탱크 조건: 게이지식 접촉형만으로는 탱크 상부 압력 보정이 불가능할 수 있으므로 차압식 등 별도 검토 필요');
      }

      verifications.push(...(rule?.mandatoryVerifications ?? []));
      addConditionSummaryVerifications(query, verifications);

      return {
        product,
        status: 'conditional',
        reasons,
        verifications: Array.from(new Set(verifications)),
        footnotes,
        sourcePages,
      };
    }

    // 3. Pressure & Vacuum Categories
    if (['TSG_A', 'TSG_B', 'TSG_C', 'TBH', 'PL_SERIES'].includes(product.familyKey)) {
      return exclude('선택하신 압력/진공 측정 카테고리에 해당하지 않는 제품입니다.');
    }

    const reqRef =
      query.category === 'vacuum'
        ? query.vacuumRef === 'gauge_negative'
          ? 'gauge'
          : query.vacuumRef
        : query.pressureRef;

    const minKpa = toKpa(minNum, query.pressureUnit);
    const maxKpa = toKpa(maxNum, query.pressureUnit);
    const absMaxKpa = Math.max(Math.abs(minKpa), Math.abs(maxKpa));

    if (query.category === 'vacuum') {
      verifications.push('전용 고진공(High Vacuum) 제품은 등록되어 있지 않으므로 요구 진공도(저/중진공 한계) 확인 필요');
    }

    // Output / Wiring capability checks
    const caps = parseOutputCapabilities(product);
    if (query.outputWiring === 'current_4_20_2w' && !caps.supports2w && product.familyKey !== 'PSH') {
      return exclude('요청하신 4~20mA 2선식(2W) 전류 출력을 지원하지 않는 출력형입니다.');
    }
    if (query.outputWiring === 'rs232' && !caps.supportsRs232) {
      return exclude('요청하신 RS232 출력을 지원하지 않습니다.');
    }
    if (query.outputWiring === 'rs485' && !caps.supportsRs485) {
      return exclude('요청하신 RS485 출력을 지원하지 않습니다.');
    }

    // Accuracy filter if specified
    const recordAccPct = parseNumericPercent(product.accuracyRaw);
    if (reqAcc !== null && recordAccPct !== null && recordAccPct > reqAcc) {
      return exclude(
        `요구 정확도(${reqAcc}%)보다 제품 사양(${product.accuracyRaw})이 낮아 제외되었습니다.`
      );
    }

    // Family-specific rules
    if (product.familyKey === 'DPI_DPO') {
      if (reqRef !== 'differential' && reqRef !== 'gauge') {
        return exclude('DPI/DPO는 차압 및 게이지(음압 포함) 용도만 지원하며 절대압/연성압에는 적용할 수 없습니다.');
      }
      if (query.media !== 'non_corrosive_gas') {
        return exclude('DPI/DPO는 비부식성 가스 전용입니다. 부식성 매체나 액체에는 사용할 수 없습니다.');
      }
      if (query.indicatorRequired === 'yes' && product.optionsRaw.includes('디스플레이 없음')) {
        return exclude('DPIB는 디스플레이가 없는 모델입니다 (표시기 필요 시 DPIA/DPIC/DPOH/DPO□ 검토).');
      }
      const fittingRating = DPI_DPO_SYMMETRIC_RATINGS_KPA.find(
        (rating) => minKpa >= -rating && maxKpa <= rating
      );
      if (!fittingRating) {
        return exclude(
          `DPI/DPO 명시 정격(±100Pa, ±200Pa, ±1kPa, ±4kPa, ±10kPa, ±100kPa) 범위를 초과합니다 (요청 최대: ${absMaxKpa} kPa).`
        );
      }
      reasons.push(
        `비부식성 가스 차압/미차압 정격(±${fittingRating >= 1 ? `${fittingRating}kPa` : `${fittingRating * 1000}Pa`})에 부합하는 1차 후보입니다.`
      );
      verifications.push(...(rule?.mandatoryVerifications ?? []));
      if (query.linePressure.trim() || query.highLowPortCondition.trim()) {
        verifications.push(
          `차압 라인압(${query.linePressure || '미입력'}) 및 고·저압 포트 조건(${query.highLowPortCondition || '미입력'}) 허용 한계 확인 필요`
        );
      }
      addConditionSummaryVerifications(query, verifications);
      return {
        product,
        status: 'conditional',
        reasons,
        verifications: Array.from(new Set(verifications)),
        footnotes,
        sourcePages,
      };
    }

    if (product.familyKey === 'SCA') {
      if (reqRef !== 'gauge') {
        return exclude('SCA는 게이지압 전용으로 절대압·연성압·차압 조건에는 사용할 수 없습니다.');
      }
      if (minKpa < 0 || maxKpa > 1000) {
        return exclude('SCA 카탈로그 압력 범위(0 ~ 100kPa ... 1MPa Gauge)를 벗어납니다.');
      }
      if (maxKpa < 100) {
        verifications.push('SCA 카탈로그 기본 범위는 0~100kPa ... 1MPa입니다. 100kPa 미만 정격 제작 가능 여부 확인이 필요합니다.');
      }
      reasons.push('게이지압 측정 1차 후보입니다 (내화학성 검토 대상, 0~100kPa...1MPa).');
      if (query.media === 'corrosive_liquid' || query.media === 'corrosive_gas') {
        reasons.push('부식성 매체가 선택되어 약품 적합성 별도 확인 조건부 후보로 분류되었습니다.');
      }
      verifications.push(...(rule?.mandatoryVerifications ?? []));
      addConditionSummaryVerifications(query, verifications);
      return {
        product,
        status: 'conditional',
        reasons,
        verifications: Array.from(new Set(verifications)),
        footnotes,
        sourcePages,
      };
    }

    if (product.familyKey === 'PHPH') {
      if (reqRef === 'differential') {
        return exclude('PHPH/PHP□는 게이지압·연성압·절대압 모델로 차압에는 적용할 수 없습니다.');
      }
      if (reqRef === 'absolute' && (minKpa < 0 || maxKpa > 70000)) {
        return exclude('PHPH/PHP□ 절대압 정격 범위(0~100kPa ... 70MPa)를 벗어납니다.');
      }
      if (reqRef === 'gauge' || reqRef === 'compound') {
        if (minKpa < -100) {
          return exclude('PHPH/PHP□ 연성압 최소 음압(-100kPa)을 벗어납니다.');
        }
        if (query.outputWiring === 'current_4_20_2w' && maxKpa > 100000) {
          return exclude('PHPH 2선식 전류형(4~20mA 2W) 최대 게이지 압력은 100MPa입니다 (요청값 초과).');
        }
        if ((query.outputWiring === 'voltage' || query.outputWiring === 'rs232') && maxKpa > 150000) {
          return exclude('PHP□ 전압형 및 RS232 최대 게이지 압력은 150MPa입니다.');
        }
        if (maxKpa > 150000) {
          return exclude('PHPH/PHP□ 최대 정격(150MPa)을 초과합니다.');
        }
        if (maxKpa > 100000 && caps.supports2w && !caps.supportsVoltage && !caps.supportsRs232) {
          return exclude('PHPH는 2선 전류형(최대 100MPa)으로 100MPa 초과 범위를 지원하지 않습니다.');
        }
      }

      if (maxKpa > 35000) {
        verifications.push('35MPa 초과 압력 구간이므로 접액 재질 변경(Stainless Steel 303, Titanium 87% Alloy) 사양 확인 필수');
      }
      if ((reqRef === 'gauge' || reqRef === 'compound') && maxKpa > 100000) {
        verifications.push('100MPa 초과~150MPa 구간은 전압형 또는 RS232 출력(PHP□)만 가능 (2선 전류형 PHPH 불가)');
      }
      reasons.push(`고정밀 ${reqRef === 'absolute' ? '절대압' : reqRef === 'compound' ? '연성압' : '게이지압'} 범위 조건에 부합하는 ${product.model} 1차 후보입니다.`);
      verifications.push(...(rule?.mandatoryVerifications ?? []));
      addConditionSummaryVerifications(query, verifications);
      return {
        product,
        status: 'conditional',
        reasons,
        verifications: Array.from(new Set(verifications)),
        footnotes,
        sourcePages,
      };
    }

    if (product.familyKey === 'PSH') {
      if (reqRef === 'differential') {
        return exclude('PSH는 차압 전용 모델이 아닙니다.');
      }
      if (minKpa < -100 || maxKpa > 70000) {
        return exclude('PSH 카탈로그 정격 범위(-100kPa~0 ... 70MPa)를 벗어납니다.');
      }
      reasons.push('70MPa 이하 압력 조건의 PSH 1차 후보입니다.');
      verifications.push(...(rule?.mandatoryVerifications ?? []));
      addConditionSummaryVerifications(query, verifications);
      return {
        product,
        status: 'conditional',
        reasons,
        verifications: Array.from(new Set(verifications)),
        footnotes,
        sourcePages,
      };
    }

    if (product.familyKey === 'PXA') {
      const is05Variant =
        product.accuracyRaw.includes('0.5') ||
        product.model.toUpperCase().includes('0.5') ||
        product.rangeRaw.includes('500') ||
        product.rangeRaw.includes('71');
      const is025Variant = product.accuracyRaw.includes('0.25') && !is05Variant;

      if (is025Variant) {
        if (reqRef === 'differential') {
          if (minKpa < 0 || maxKpa > 3500 || maxKpa < 5) {
            return exclude('PXA 0.25%FS 차압형 카탈로그 범위(0~5kPa ... 3.5MPa)를 벗어납니다.');
          }
        }
        if ((reqRef === 'gauge' || reqRef === 'absolute') && (minKpa < -100 || maxKpa > 70000)) {
          return exclude('PXA 0.25%FS 게이지/절대압 최대 정격(70MPa)을 초과합니다.');
        }
        if (reqRef === 'compound') {
          if (minKpa < -100 || maxKpa > 70000) {
            return exclude('PXA 0.25%FS 연성압 최대 정격(70MPa)을 벗어납니다.');
          }
          verifications.push('연성압(Compound) 정격 주문 가능 여부 카탈로그 별도 확인 필요');
        }
        reasons.push('PXA 0.25%FS 고정밀 압력/차압 1차 후보입니다.');
      } else if (is05Variant) {
        if (reqAcc !== null && reqAcc < 0.5) {
          return exclude('PXA 0.5%FS형은 요청 정확도(예: 0.25%FS)를 만족하지 못합니다.');
        }
        if (reqRef !== 'gauge') {
          return exclude('PXA 0.5%FS(71~500MPa)형은 게이지압 범위로 등록되어 있습니다.');
        }
        if (maxKpa < 71000 || maxKpa > 500000) {
          return exclude('PXA 0.5%FS형은 71~500MPa 게이지 범위 모델입니다.');
        }
        reasons.push('PXA 0.5%FS 초고압 게이지(71~500MPa) 1차 후보입니다.');
      } else {
        if (reqRef === 'differential' && (minKpa < 0 || maxKpa > 3500 || maxKpa < 5)) {
          return exclude('PXA 차압 카탈로그 범위(0~5kPa ... 3.5MPa, 0.25%FS)를 벗어납니다.');
        }
        if (reqRef === 'absolute' && maxKpa > 70000) {
          return exclude('PXA 절대압 최대 정격(70MPa, 0.25%FS)을 초과합니다.');
        }
        if (reqRef === 'gauge') {
          if (maxKpa > 500000) {
            return exclude('PXA 최대 게이지 정격(500MPa)을 초과합니다.');
          }
          if (maxKpa > 70000 && reqAcc !== null && reqAcc < 0.5) {
            return exclude('70MPa 초과 구간(71~500MPa)의 PXA는 0.5%FS 사양이므로 요청 정확도를 만족하지 못합니다.');
          }
        }
        reasons.push('PXA 고정밀/방폭 압력·차압 1차 후보입니다.');
      }

      if (reqRef === 'differential') {
        verifications.push(
          `차압 공통압력/라인압(${query.linePressure || '미입력'}, 최대 7MPa) 및 고·저압 포트(${query.highLowPortCondition || '미입력'}) 조건 별도 확인 필수`
        );
      }
      verifications.push(...(rule?.mandatoryVerifications ?? []));
      addConditionSummaryVerifications(query, verifications);
      return {
        product,
        status: 'conditional',
        reasons,
        verifications: Array.from(new Set(verifications)),
        footnotes,
        sourcePages,
      };
    }

    // Fallback for any additional catalog record from products.json
    reasons.push('카탈로그 레코드가 로드되었으나 세부 규칙 매핑이 일반 검토 대상으로 분류되었습니다.');
    verifications.push('원본 카탈로그 PDF에서 정격, 정확도, 배선, 재질 및 포트 조합을 직접 확인하세요.');
    addConditionSummaryVerifications(query, verifications);
    return {
      product,
      status: 'conditional',
      reasons,
      verifications: Array.from(new Set(verifications)),
      footnotes,
      sourcePages,
    };
  });
}
