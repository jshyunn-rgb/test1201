import type { EvaluatedSensor, SearchQuery } from '../types/sensor';

const CATEGORY_LABELS: Record<SearchQuery['category'], string> = {
  pressure: '압력 (Pressure)',
  temperature: '온도 (Temperature)',
  vacuum: '진공 (Vacuum)',
  level: '레벨 (Level)',
};

const MEDIA_LABELS: Record<SearchQuery['media'], string> = {
  non_corrosive_gas: '비부식성 가스',
  corrosive_gas: '부식성 가스',
  non_corrosive_liquid: '비부식성 액체',
  corrosive_liquid: '부식성 액체',
  steam_high_temp: '고온 스팀/증기',
};

export function summarizeQueryConditions(query: SearchQuery): Array<{ label: string; value: string }> {
  const items: Array<{ label: string; value: string }> = [
    { label: '센서 종류', value: CATEGORY_LABELS[query.category] },
  ];

  if (query.category === 'temperature') {
    const unitSymbol = query.tempUnit === 'C' ? '℃' : '℉';
    const ambSymbol = query.tempAmbientUnit === 'C' ? '℃' : '℉';
    items.push({ label: '측정 범위', value: `${query.minVal} ~ ${query.maxVal} ${unitSymbol}` });
    if (query.ambientTempMin || query.ambientTempMax) {
      items.push({
        label: '주위 온도',
        value: `${query.ambientTempMin || '-'} ~ ${query.ambientTempMax || '-'} ${ambSymbol}`,
      });
    }
    items.push({
      label: '설치 용도',
      value:
        query.tempUsage === 'fixed'
          ? '고정 설치형'
          : query.tempUsage === 'portable'
          ? '휴대용'
          : '무관',
    });
    items.push({
      label: '아날로그 출력/배선',
      value:
        query.tempOutputWiring === 'analog_2w'
          ? '4~20mA (2선식 2W)'
          : query.tempOutputWiring === 'analog_3w_4w'
          ? '아날로그 출력 (3W/4W)'
          : query.tempOutputWiring === 'none'
          ? '출력 없음'
          : '무관',
    });
    items.push({
      label: '릴레이 / RS485',
      value: `릴레이 ${query.tempRelayChannels === 'any' ? '무관' : `${query.tempRelayChannels}채널`} · RS485 ${
        query.tempRs485Required === 'yes'
          ? '필요'
          : query.tempRs485Required === 'no'
          ? '불필요'
          : '무관'
      }`,
    });
    return items;
  }

  if (query.category === 'level') {
    items.push({ label: '측정 범위', value: `${query.minVal} ~ ${query.maxVal} ${query.levelUnit}` });
    items.push({ label: '액체 밀도(비중)', value: query.liquidDensity || '미입력 (확인 필요)' });
    items.push({
      label: '탱크 압력',
      value:
        query.tankPressure === 'open_atmospheric'
          ? '개방형 (대기압)'
          : query.tankPressure === 'sealed_pressurized'
          ? '밀폐형 (가압)'
          : '미확인',
    });
    return items;
  }

  const refLabel =
    query.category === 'vacuum'
      ? query.vacuumRef === 'gauge_negative'
        ? '게이지 음압'
        : query.vacuumRef === 'absolute'
        ? '절대압'
        : '차압'
      : query.pressureRef === 'gauge'
      ? '게이지압'
      : query.pressureRef === 'absolute'
      ? '절대압'
      : query.pressureRef === 'compound'
      ? '연성압'
      : '차압';

  items.push({ label: '압력 기준', value: refLabel });
  items.push({ label: '측정 범위', value: `${query.minVal} ~ ${query.maxVal} ${query.pressureUnit}` });
  items.push({ label: '매체', value: MEDIA_LABELS[query.media] });
  if (query.requestedAccuracyPct) {
    items.push({
      label: '요구 정확도',
      value: `${query.requestedAccuracyPct}% (${query.accuracyBasis === 'any' ? '기준 무관' : query.accuracyBasis})`,
    });
  }
  return items;
}

function escapeCsvCell(value: string): string {
  const normalized = value.replace(/\r?\n/g, ' | ');
  if (/[",]/.test(normalized)) {
    return `"${normalized.replace(/"/g, '""')}"`;
  }
  return normalized;
}

export function downloadSensorReportCsv(
  sensors: EvaluatedSensor[],
  query: SearchQuery
): void {
  const timestamp = new Date().toISOString().slice(0, 10);
  const conditionSummary = summarizeQueryConditions(query)
    .map((c) => `${c.label}: ${c.value}`)
    .join(' / ');

  const headers = [
    '모델명 (Model)',
    '제조사 (Manufacturer)',
    '카테고리 (Category)',
    '선별 상태 (Status)',
    '원문 측정 범위 (Catalog Range)',
    '정확도 및 각주 (Accuracy & Footnotes)',
    '출력 및 배선 (Output & Wiring)',
    '온도 조건 (Temperature)',
    '접액/보호관 재질 (Material)',
    '포트/옵션 (Port & Options)',
    '출처 페이지 (Source)',
    '후보 선정 이유 (Selection Reasons)',
    '추가 확인 사항 (Additional Verification Required)',
  ];

  const rows = sensors.map((item) => {
    const p = item.product;
    const statusText =
      item.status === 'candidate'
        ? '1차 후보'
        : item.status === 'conditional'
        ? '조건부 후보 (추가 기술 검토 필요)'
        : '제외';

    return [
      p.model,
      p.manufacturer,
      p.categoryRaw,
      statusText,
      p.rangeRaw,
      [p.accuracyRaw, ...item.footnotes].filter(Boolean).join(' / '),
      p.outputRaw,
      p.temperatureRaw,
      p.materialRaw,
      [p.portRaw, p.optionsRaw].filter((v) => v && v !== '-').join(' / ') || '-',
      item.sourcePages.join(', ') || p.sourceRef,
      item.reasons.join(' '),
      item.verifications.join(' '),
    ];
  });

  const metadataLines = [
    ['리포트 제목', 'SENS I · Smart Sensor Finder 요약 리포트'],
    ['생성 일자', timestamp],
    ['조회 조건', conditionSummary],
    ['주의 사항', '본 결과는 등록된 카탈로그를 기준으로 한 1차 후보이며 실제 적용 전 기술 검토가 필요합니다.'],
    [],
  ];

  const csvContent = [
    ...metadataLines.map((r) => r.map(escapeCsvCell).join(',')),
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  // UTF-8 BOM for clean Korean display in Excel and spreadsheet apps
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `SENS_I_Sensor_Report_${timestamp}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
