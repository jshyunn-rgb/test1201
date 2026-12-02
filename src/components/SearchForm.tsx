import { RotateCcw, Search, Info } from 'lucide-react';
import type {
  AccuracyBasis,
  LevelInstallation,
  LevelTankPressure,
  LevelUnit,
  MediaType,
  OutputWiringType,
  PressureReference,
  PressureUnit,
  RelayChannels,
  SearchQuery,
  TempOutputWiring,
  TempPower,
  TempUnit,
  TempUsage,
  TriStateRequirement,
  VacuumReference,
} from '../types/sensor';

interface SearchFormProps {
  query: SearchQuery;
  validationError: string | null;
  onUpdateQuery: (patch: Partial<SearchQuery>) => void;
  onSubmitSearch: () => void;
  onResetForm: () => void;
}

const inputBaseClass =
  'w-full min-h-[44px] rounded-lg border border-slate-600 bg-[#111827] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#06B6D4] focus:outline-none focus:ring-1 focus:ring-[#06B6D4]';

const labelBaseClass = 'block text-xs font-medium text-[#CBD5E1] mb-1.5';

export function SearchForm({
  query,
  validationError,
  onUpdateQuery,
  onSubmitSearch,
  onResetForm,
}: SearchFormProps) {
  const isTemp = query.category === 'temperature';
  const isLevel = query.category === 'level';
  const isVacuum = query.category === 'vacuum';
  const isPressure = query.category === 'pressure';

  const isDifferential =
    (isPressure && query.pressureRef === 'differential') ||
    (isVacuum && query.vacuumRef === 'differential');

  return (
    <section
      id="finder"
      className="rounded-xl border border-slate-700/80 bg-[#243247] p-5 sm:p-6 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-700/70 pb-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-white">맞춤형 센서 찾기</h2>
          <p className="mt-1 text-xs sm:text-sm text-[#CBD5E1]">
            입력 조건 변경 시 기존 후보 결과와 비교 선택은 초기화됩니다. 추천은 1차 후보 선별이며 최종 적용 전 기술 검토가 필요합니다.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetForm}
          className="min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-600 text-xs font-medium text-[#CBD5E1] hover:text-white hover:border-slate-400 inline-flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap shrink-0 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>조건 초기화</span>
        </button>
      </div>

      {/* Category Specific Notices */}
      {isVacuum && (
        <div className="rounded-lg border border-[#06B6D4]/40 bg-[#111827]/70 p-3.5 flex items-start gap-2.5 text-xs text-[#CBD5E1]">
          <Info className="w-4 h-4 text-[#06B6D4] shrink-0 mt-0.5" />
          <span>
            <strong className="text-white">진공 측정 안내:</strong> 전용 고진공(High Vacuum) 제품은 등록되어 있지 않습니다. 게이지 음압, 절대압, 차압 기준에 따라 일반 압력·차압 카탈로그 범위 내 1차 후보만 선별합니다.
          </span>
        </div>
      )}

      {isLevel && (
        <div className="rounded-lg border border-[#06B6D4]/40 bg-[#111827]/70 p-3.5 flex items-start gap-2.5 text-xs text-[#CBD5E1]">
          <Info className="w-4 h-4 text-[#06B6D4] shrink-0 mt-0.5" />
          <span>
            <strong className="text-white">레벨 측정 안내:</strong> 압력식 접촉형(PLF/PLS/PLK)만 등록되어 있습니다. 명시 정격(mH2O)만 사용하며, 액체 밀도와 탱크 압력 확인 전 실제 액위 환산을 금지합니다.
          </span>
        </div>
      )}

      {isTemp && (
        <div className="rounded-lg border border-[#06B6D4]/40 bg-[#111827]/70 p-3.5 flex items-start gap-2.5 text-xs text-[#CBD5E1]">
          <Info className="w-4 h-4 text-[#06B6D4] shrink-0 mt-0.5" />
          <span>
            <strong className="text-white">온도 센서 안내:</strong> 고정 설치형 TSG 3종(TSG**A/B/C는 완성 주문번호가 아닌 알람 유형 구분) 및 휴대용 표시형 TBH가 등록되어 있습니다. ℉ 입력 시 검증 공식 ℃=(℉-32)×5/9로 변환 비교합니다.
          </span>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmitSearch();
        }}
        className="space-y-6"
      >
        {/* Group 1: Reference & Measurement Range */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {isPressure && (
            <div>
              <label htmlFor="pressure-ref" className={labelBaseClass}>
                압력 기준 (필수)
              </label>
              <select
                id="pressure-ref"
                value={query.pressureRef}
                onChange={(e) =>
                  onUpdateQuery({ pressureRef: e.target.value as PressureReference })
                }
                className={inputBaseClass}
              >
                <option value="gauge">게이지압 (Gauge)</option>
                <option value="absolute">절대압 (Absolute)</option>
                <option value="compound">연성압 (Compound)</option>
                <option value="differential">차압 (Differential)</option>
              </select>
            </div>
          )}

          {isVacuum && (
            <div>
              <label htmlFor="vacuum-ref" className={labelBaseClass}>
                진공 기준 (필수)
              </label>
              <select
                id="vacuum-ref"
                value={query.vacuumRef}
                onChange={(e) =>
                  onUpdateQuery({ vacuumRef: e.target.value as VacuumReference })
                }
                className={inputBaseClass}
              >
                <option value="gauge_negative">게이지 음압 (Negative Gauge)</option>
                <option value="absolute">절대압 (Absolute)</option>
                <option value="differential">차압 (Differential)</option>
              </select>
            </div>
          )}

          <div>
            <label htmlFor="min-val" className={labelBaseClass}>
              최소 측정값 (필수 · 음수 허용)
            </label>
            <input
              id="min-val"
              type="number"
              step="any"
              required
              placeholder={isTemp ? '예: -50 또는 0' : isVacuum ? '예: -100' : '예: 0'}
              value={query.minVal}
              onChange={(e) => onUpdateQuery({ minVal: e.target.value })}
              className={`${inputBaseClass} font-mono-tabular`}
            />
          </div>

          <div>
            <label htmlFor="max-val" className={labelBaseClass}>
              최대 측정값 (필수)
            </label>
            <input
              id="max-val"
              type="number"
              step="any"
              required
              placeholder={isTemp ? '예: 100 또는 200' : isLevel ? '예: 10' : '예: 120'}
              value={query.maxVal}
              onChange={(e) => onUpdateQuery({ maxVal: e.target.value })}
              className={`${inputBaseClass} font-mono-tabular`}
            />
          </div>

          {!isTemp && !isLevel && (
            <div>
              <label htmlFor="pressure-unit" className={labelBaseClass}>
                압력 단위
              </label>
              <select
                id="pressure-unit"
                value={query.pressureUnit}
                onChange={(e) =>
                  onUpdateQuery({ pressureUnit: e.target.value as PressureUnit })
                }
                className={inputBaseClass}
              >
                <option value="Pa">Pa</option>
                <option value="kPa">kPa</option>
                <option value="MPa">MPa</option>
                <option value="bar">bar</option>
                <option value="mbar">mbar</option>
              </select>
            </div>
          )}

          {isLevel && (
            <div>
              <label htmlFor="level-unit" className={labelBaseClass}>
                레벨 단위
              </label>
              <select
                id="level-unit"
                value={query.levelUnit}
                onChange={(e) => onUpdateQuery({ levelUnit: e.target.value as LevelUnit })}
                className={inputBaseClass}
              >
                <option value="mH2O">mH2O</option>
                <option value="cmH2O">cmH2O</option>
                <option value="mmH2O">mmH2O</option>
                <option value="kPa">kPa (수두 환산)</option>
              </select>
            </div>
          )}

          {isTemp && (
            <div>
              <label htmlFor="temp-unit" className={labelBaseClass}>
                측정 온도 단위
              </label>
              <select
                id="temp-unit"
                value={query.tempUnit}
                onChange={(e) => onUpdateQuery({ tempUnit: e.target.value as TempUnit })}
                className={inputBaseClass}
              >
                <option value="C">℃ (섭씨)</option>
                <option value="F">℉ (화씨 → ℃ 변환 비교)</option>
              </select>
            </div>
          )}
        </div>

        {/* Group 2: Temperature-Specific Fields OR Pressure/Vacuum/Level Fields */}
        {isTemp ? (
          <div className="space-y-5 border-t border-slate-700/70 pt-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label htmlFor="temp-amb-min" className={labelBaseClass}>
                  주위 온도 최소
                </label>
                <input
                  id="temp-amb-min"
                  type="number"
                  step="any"
                  placeholder="예: -10"
                  value={query.ambientTempMin}
                  onChange={(e) => onUpdateQuery({ ambientTempMin: e.target.value })}
                  className={`${inputBaseClass} font-mono-tabular`}
                />
              </div>

              <div>
                <label htmlFor="temp-amb-max" className={labelBaseClass}>
                  주위 온도 최대
                </label>
                <input
                  id="temp-amb-max"
                  type="number"
                  step="any"
                  placeholder="예: 50 또는 60"
                  value={query.ambientTempMax}
                  onChange={(e) => onUpdateQuery({ ambientTempMax: e.target.value })}
                  className={`${inputBaseClass} font-mono-tabular`}
                />
              </div>

              <div>
                <label htmlFor="temp-amb-unit" className={labelBaseClass}>
                  주위 온도 단위
                </label>
                <select
                  id="temp-amb-unit"
                  value={query.tempAmbientUnit}
                  onChange={(e) =>
                    onUpdateQuery({ tempAmbientUnit: e.target.value as TempUnit })
                  }
                  className={inputBaseClass}
                >
                  <option value="C">℃ (섭씨)</option>
                  <option value="F">℉ (화씨)</option>
                </select>
              </div>

              <div>
                <label htmlFor="temp-usage" className={labelBaseClass}>
                  용도 (고정 / 휴대)
                </label>
                <select
                  id="temp-usage"
                  value={query.tempUsage}
                  onChange={(e) => onUpdateQuery({ tempUsage: e.target.value as TempUsage })}
                  className={inputBaseClass}
                >
                  <option value="any">무관</option>
                  <option value="fixed">고정 설치형 (TSG 계열)</option>
                  <option value="portable">휴대용 표시 전용 (TBH)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label htmlFor="temp-power" className={labelBaseClass}>
                  전원
                </label>
                <select
                  id="temp-power"
                  value={query.tempPower}
                  onChange={(e) => onUpdateQuery({ tempPower: e.target.value as TempPower })}
                  className={inputBaseClass}
                >
                  <option value="any">무관</option>
                  <option value="dc_16_28v">16~28Vdc (TSG)</option>
                  <option value="battery_aaa">AAA 배터리 3개 (TBH)</option>
                </select>
              </div>

              <div>
                <label htmlFor="temp-output" className={labelBaseClass}>
                  아날로그 출력 및 배선 수
                </label>
                <select
                  id="temp-output"
                  value={query.tempOutputWiring}
                  onChange={(e) =>
                    onUpdateQuery({ tempOutputWiring: e.target.value as TempOutputWiring })
                  }
                  className={inputBaseClass}
                >
                  <option value="any">무관</option>
                  <option value="analog_2w">4~20mA (2선식 2W)</option>
                  <option value="analog_3w_4w">아날로그 출력 (3W/4W)</option>
                  <option value="none">출력 없음 (표시 전용)</option>
                </select>
              </div>

              <div>
                <label htmlFor="temp-relay" className={labelBaseClass}>
                  릴레이 채널 수
                </label>
                <select
                  id="temp-relay"
                  value={query.tempRelayChannels}
                  onChange={(e) =>
                    onUpdateQuery({ tempRelayChannels: e.target.value as RelayChannels })
                  }
                  className={inputBaseClass}
                >
                  <option value="any">무관</option>
                  <option value="0">없음 (0채널)</option>
                  <option value="1">1채널 릴레이 (TSG**C)</option>
                  <option value="2">2채널 릴레이 (TSG**B)</option>
                </select>
              </div>

              <div>
                <label htmlFor="temp-rs485" className={labelBaseClass}>
                  RS485 필요 여부
                </label>
                <select
                  id="temp-rs485"
                  value={query.tempRs485Required}
                  onChange={(e) =>
                    onUpdateQuery({
                      tempRs485Required: e.target.value as TriStateRequirement,
                    })
                  }
                  className={inputBaseClass}
                >
                  <option value="any">무관</option>
                  <option value="yes">필요 (Modbus RTU)</option>
                  <option value="no">불필요</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label htmlFor="tw-material" className={labelBaseClass}>
                  보호관 재질
                </label>
                <input
                  id="tw-material"
                  type="text"
                  placeholder="예: SUS316L"
                  value={query.thermowellMaterial}
                  onChange={(e) => onUpdateQuery({ thermowellMaterial: e.target.value })}
                  className={inputBaseClass}
                />
              </div>

              <div>
                <label htmlFor="tw-od" className={labelBaseClass}>
                  보호관 외경
                </label>
                <input
                  id="tw-od"
                  type="text"
                  placeholder="예: Ø6.4, Ø8"
                  value={query.thermowellOd}
                  onChange={(e) => onUpdateQuery({ thermowellOd: e.target.value })}
                  className={inputBaseClass}
                />
              </div>

              <div>
                <label htmlFor="tw-length" className={labelBaseClass}>
                  삽입 길이
                </label>
                <input
                  id="tw-length"
                  type="text"
                  placeholder="예: 100mm, 150mm"
                  value={query.insertionLength}
                  onChange={(e) => onUpdateQuery({ insertionLength: e.target.value })}
                  className={inputBaseClass}
                />
              </div>

              <div>
                <label htmlFor="tw-conn" className={labelBaseClass}>
                  체결 규격
                </label>
                <input
                  id="tw-conn"
                  type="text"
                  placeholder="예: PT 1/2, 플랜지"
                  value={query.thermowellConnection}
                  onChange={(e) => onUpdateQuery({ thermowellConnection: e.target.value })}
                  className={inputBaseClass}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5 border-t border-slate-700/70 pt-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label htmlFor="media-type" className={labelBaseClass}>
                  측정 매체
                </label>
                <select
                  id="media-type"
                  value={query.media}
                  onChange={(e) => onUpdateQuery({ media: e.target.value as MediaType })}
                  className={inputBaseClass}
                >
                  <option value="non_corrosive_gas">비부식성 가스</option>
                  <option value="corrosive_gas">부식성 가스</option>
                  <option value="non_corrosive_liquid">비부식성 액체</option>
                  <option value="corrosive_liquid">부식성 액체</option>
                  <option value="steam_high_temp">고온 스팀/증기</option>
                </select>
              </div>

              <div>
                <label htmlFor="acc-pct" className={labelBaseClass}>
                  요구 정확도 (% 이내)
                </label>
                <input
                  id="acc-pct"
                  type="number"
                  step="any"
                  min="0"
                  placeholder="예: 0.25 또는 0.5"
                  value={query.requestedAccuracyPct}
                  onChange={(e) => onUpdateQuery({ requestedAccuracyPct: e.target.value })}
                  className={`${inputBaseClass} font-mono-tabular`}
                />
              </div>

              <div>
                <label htmlFor="acc-basis" className={labelBaseClass}>
                  정확도 기준
                </label>
                <select
                  id="acc-basis"
                  value={query.accuracyBasis}
                  onChange={(e) =>
                    onUpdateQuery({ accuracyBasis: e.target.value as AccuracyBasis })
                  }
                  className={inputBaseClass}
                >
                  <option value="any">기준 무관 (원문 기준 유지)</option>
                  <option value="FS">FS (Full Scale)</option>
                  <option value="RSS">RSS</option>
                </select>
              </div>

              <div>
                <label htmlFor="output-wiring" className={labelBaseClass}>
                  출력 및 배선 수
                </label>
                <select
                  id="output-wiring"
                  value={query.outputWiring}
                  onChange={(e) =>
                    onUpdateQuery({ outputWiring: e.target.value as OutputWiringType })
                  }
                  className={inputBaseClass}
                >
                  <option value="any">무관</option>
                  <option value="current_4_20_2w">4~20mA (2선식)</option>
                  <option value="current_4_20_3w">4~20mA (3선식)</option>
                  <option value="voltage">전압형 (0~5V / 1~5V / 0~10V)</option>
                  <option value="rs232">RS232</option>
                  <option value="rs485">RS485</option>
                </select>
              </div>
            </div>

            {isDifferential && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-lg border border-slate-700 bg-[#111827]/60 p-4">
                <div>
                  <label htmlFor="line-pressure" className={labelBaseClass}>
                    차압 라인압 / 정압 조건
                  </label>
                  <input
                    id="line-pressure"
                    type="text"
                    placeholder="예: 최대 1.0 MPa 정압"
                    value={query.linePressure}
                    onChange={(e) => onUpdateQuery({ linePressure: e.target.value })}
                    className={inputBaseClass}
                  />
                </div>
                <div>
                  <label htmlFor="hl-port" className={labelBaseClass}>
                    고·저압 포트 조건
                  </label>
                  <input
                    id="hl-port"
                    type="text"
                    placeholder="예: H/L 포트 매체 구분, 튜브/나사 규격"
                    value={query.highLowPortCondition}
                    onChange={(e) => onUpdateQuery({ highLowPortCondition: e.target.value })}
                    className={inputBaseClass}
                  />
                </div>
              </div>
            )}

            {isLevel && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-lg border border-slate-700 bg-[#111827]/60 p-4">
                <div>
                  <label htmlFor="liquid-density" className={labelBaseClass}>
                    액체 밀도 / 비중 (SG)
                  </label>
                  <input
                    id="liquid-density"
                    type="text"
                    placeholder="예: 1.0 (물) 또는 1.2"
                    value={query.liquidDensity}
                    onChange={(e) => onUpdateQuery({ liquidDensity: e.target.value })}
                    className={inputBaseClass}
                  />
                </div>
                <div>
                  <label htmlFor="tank-pressure" className={labelBaseClass}>
                    탱크 압력 조건
                  </label>
                  <select
                    id="tank-pressure"
                    value={query.tankPressure}
                    onChange={(e) =>
                      onUpdateQuery({ tankPressure: e.target.value as LevelTankPressure })
                    }
                    className={inputBaseClass}
                  >
                    <option value="unknown">미확인 (별도 검토 필요)</option>
                    <option value="open_atmospheric">개방형 탱크 (대기압)</option>
                    <option value="sealed_pressurized">밀폐형 탱크 (가압/진공)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="level-install" className={labelBaseClass}>
                    설치 방식
                  </label>
                  <select
                    id="level-install"
                    value={query.levelInstallation}
                    onChange={(e) =>
                      onUpdateQuery({ levelInstallation: e.target.value as LevelInstallation })
                    }
                    className={inputBaseClass}
                  >
                    <option value="any">무관</option>
                    <option value="submersible">투입식 (케이블 현수)</option>
                    <option value="top_flange">상부 플랜지</option>
                    <option value="bottom_threaded">하부 나사 체결</option>
                  </select>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
              <div>
                <label htmlFor="proc-temp-min" className={labelBaseClass}>
                  공정 온도 최소 (℃)
                </label>
                <input
                  id="proc-temp-min"
                  type="number"
                  step="any"
                  placeholder="예: -20"
                  value={query.processTempMin}
                  onChange={(e) => onUpdateQuery({ processTempMin: e.target.value })}
                  className={`${inputBaseClass} font-mono-tabular`}
                />
              </div>
              <div>
                <label htmlFor="proc-temp-max" className={labelBaseClass}>
                  공정 온도 최대 (℃)
                </label>
                <input
                  id="proc-temp-max"
                  type="number"
                  step="any"
                  placeholder="예: 80"
                  value={query.processTempMax}
                  onChange={(e) => onUpdateQuery({ processTempMax: e.target.value })}
                  className={`${inputBaseClass} font-mono-tabular`}
                />
              </div>
              <div>
                <label htmlFor="amb-temp-min" className={labelBaseClass}>
                  주위 온도 최소 (℃)
                </label>
                <input
                  id="amb-temp-min"
                  type="number"
                  step="any"
                  placeholder="예: -10"
                  value={query.ambientTempMin}
                  onChange={(e) => onUpdateQuery({ ambientTempMin: e.target.value })}
                  className={`${inputBaseClass} font-mono-tabular`}
                />
              </div>
              <div>
                <label htmlFor="amb-temp-max" className={labelBaseClass}>
                  주위 온도 최대 (℃)
                </label>
                <input
                  id="amb-temp-max"
                  type="number"
                  step="any"
                  placeholder="예: 50"
                  value={query.ambientTempMax}
                  onChange={(e) => onUpdateQuery({ ambientTempMax: e.target.value })}
                  className={`${inputBaseClass} font-mono-tabular`}
                />
              </div>
              <div>
                <label htmlFor="wetted-mat" className={labelBaseClass}>
                  접액 재질
                </label>
                <input
                  id="wetted-mat"
                  type="text"
                  placeholder="예: SUS316L"
                  value={query.wettedMaterial}
                  onChange={(e) => onUpdateQuery({ wettedMaterial: e.target.value })}
                  className={inputBaseClass}
                />
              </div>
              <div>
                <label htmlFor="process-port" className={labelBaseClass}>
                  포트 규격
                </label>
                <input
                  id="process-port"
                  type="text"
                  placeholder="예: R1/4, G1/2"
                  value={query.processPort}
                  onChange={(e) => onUpdateQuery({ processPort: e.target.value })}
                  className={inputBaseClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="indicator-req" className={labelBaseClass}>
                  표시기 필요 여부
                </label>
                <select
                  id="indicator-req"
                  value={query.indicatorRequired}
                  onChange={(e) =>
                    onUpdateQuery({
                      indicatorRequired: e.target.value as TriStateRequirement,
                    })
                  }
                  className={inputBaseClass}
                >
                  <option value="any">무관</option>
                  <option value="yes">필요 (현장 표시기)</option>
                  <option value="no">불필요</option>
                </select>
              </div>
              <div>
                <label htmlFor="ex-proof" className={labelBaseClass}>
                  방폭 여부
                </label>
                <select
                  id="ex-proof"
                  value={query.explosionProof}
                  onChange={(e) =>
                    onUpdateQuery({ explosionProof: e.target.value as TriStateRequirement })
                  }
                  className={inputBaseClass}
                >
                  <option value="any">무관</option>
                  <option value="yes">방폭 인증 필요</option>
                  <option value="no">일반 비방폭</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {validationError && (
          <div
            role="alert"
            className="rounded-lg border border-rose-500/60 bg-rose-950/40 px-4 py-3 text-xs sm:text-sm font-medium text-rose-200"
          >
            {validationError}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            className="w-full sm:w-auto min-h-[48px] px-7 py-2.5 rounded-lg bg-[#0891B2] hover:bg-[#0E7490] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
          >
            <Search className="w-4 h-4" />
            <span>1차 후보 센서 찾기</span>
          </button>
        </div>
      </form>
    </section>
  );
}
