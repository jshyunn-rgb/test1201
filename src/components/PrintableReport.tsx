import type { EvaluatedSensor, SearchQuery } from '../types/sensor';
import { summarizeQueryConditions } from '../utils/reportGenerator';

interface PrintableReportProps {
  sensors: EvaluatedSensor[];
  query: SearchQuery;
}

export function PrintableReport({ sensors, query }: PrintableReportProps) {
  const conditions = summarizeQueryConditions(query);
  const today = new Date().toLocaleDateString('ko-KR');

  return (
    <div className="print-only text-slate-900 bg-white space-y-6">
      <header className="border-b-2 border-slate-900 pb-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-cyan-700 uppercase">
            SENS I · Smart Sensor Finder
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            선정 센서 사양 및 기술 검토 요약 리포트
          </h1>
        </div>
        <div className="text-right text-xs text-slate-600 font-mono-tabular">
          <div>생성일: {today}</div>
          <div>대상 모델: {sensors.length}건</div>
        </div>
      </header>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1">
          1. 입력 기술 조건
        </h2>
        <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
          {conditions.map((item) => (
            <div key={item.label} className="flex justify-between gap-2 border-b border-slate-100 py-1">
              <span className="text-slate-600 font-medium">{item.label}</span>
              <span className="text-slate-900 font-semibold font-mono-tabular">{item.value}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1">
          2. 선택 센서 사양 및 추가 확인 사항
        </h2>

        {sensors.length === 0 ? (
          <p className="text-xs text-slate-600">선택된 센서 후보가 없습니다.</p>
        ) : (
          <div className="space-y-4">
            {sensors.map((item, idx) => (
              <div
                key={item.product.id}
                className="border border-slate-300 rounded-lg p-4 space-y-2.5 break-inside-avoid"
              >
                <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-2">
                  <div>
                    <span className="text-xs text-slate-500 mr-2">#{idx + 1}</span>
                    <span className="text-base font-bold text-slate-900">{item.product.model}</span>
                    <span className="text-xs text-slate-600 ml-2">
                      ({item.product.manufacturer} · {item.product.categoryRaw})
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-amber-800">
                    조건부 1차 후보 (추가 기술 검토 필요)
                  </span>
                </div>

                <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                  <div>
                    <dt className="inline text-slate-500">원문 범위: </dt>
                    <dd className="inline font-mono-tabular text-slate-900">{item.product.rangeRaw}</dd>
                  </div>
                  <div>
                    <dt className="inline text-slate-500">정확도: </dt>
                    <dd className="inline font-mono-tabular text-slate-900">{item.product.accuracyRaw}</dd>
                  </div>
                  <div>
                    <dt className="inline text-slate-500">출력/배선: </dt>
                    <dd className="inline text-slate-900">{item.product.outputRaw}</dd>
                  </div>
                  <div>
                    <dt className="inline text-slate-500">온도/재질: </dt>
                    <dd className="inline text-slate-900">
                      {item.product.temperatureRaw} · {item.product.materialRaw}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline text-slate-500">포트/옵션: </dt>
                    <dd className="inline text-slate-900">
                      {item.product.portRaw} · {item.product.optionsRaw}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline text-slate-500">출처: </dt>
                    <dd className="inline text-slate-900">
                      {item.sourcePages.join(', ') || item.product.sourceRef}
                    </dd>
                  </div>
                </dl>

                <div className="text-xs">
                  <div className="font-semibold text-slate-800">후보 선정 이유</div>
                  <ul className="list-disc pl-4 text-slate-700 mt-0.5 space-y-0.5">
                    {item.reasons.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded p-2.5 text-xs">
                  <div className="font-semibold text-amber-900">
                    추가 확인 사항 (Additional Verification Required)
                  </div>
                  <ul className="list-disc pl-4 text-slate-800 mt-1 space-y-0.5">
                    {item.verifications.map((v, i) => (
                      <li key={i}>{v}</li>
                    ))}
                  </ul>
                  {item.footnotes.length > 0 && (
                    <p className="mt-1.5 text-[11px] text-slate-600">
                      원문 각주: {item.footnotes.join(' / ')}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="border-t border-slate-300 pt-3 text-[11px] text-slate-600 flex justify-between gap-4">
        <span>SENS I · SENSOR + AI / 연습용 예시 페이지</span>
        <span>
          추천 결과는 등록된 카탈로그를 기준으로 한 1차 후보이며 실제 적용 전 기술 검토가 필요합니다.
        </span>
      </footer>
    </div>
  );
}
