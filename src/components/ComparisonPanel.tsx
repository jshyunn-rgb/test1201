import { Download, Printer, X } from 'lucide-react';
import type { EvaluatedSensor } from '../types/sensor';

interface ComparisonPanelProps {
  selectedSensors: EvaluatedSensor[];
  onRemoveSensor: (id: string) => void;
  onClearSelection: () => void;
  onDownloadCsv: () => void;
  onPrintPdf: () => void;
}

export function ComparisonPanel({
  selectedSensors,
  onRemoveSensor,
  onClearSelection,
  onDownloadCsv,
  onPrintPdf,
}: ComparisonPanelProps) {
  if (selectedSensors.length === 0) {
    return (
      <section
        id="comparison"
        className="rounded-xl border border-slate-700/80 bg-[#243247] p-5 sm:p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white">제품 사양 비교</h2>
            <p className="mt-1 text-sm text-[#CBD5E1]">
              후보 결과 카드의 &apos;비교&apos; 체크박스로 2~3개 모델을 선택하면 원문 범위, 정확도, 출력, 온도, 재질, 옵션 및 출처를 나란히 비교할 수 있습니다.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const canCompare = selectedSensors.length >= 2;

  return (
    <section
      id="comparison"
      className="rounded-xl border border-slate-700/80 bg-[#243247] p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white">
            제품 사양 비교 ({selectedSensors.length}/3 선택)
          </h2>
          <p className="mt-1 text-xs text-[#CBD5E1]">
            {canCompare
              ? '모바일 화면에서는 아래 비교표 내부만 좌우로 스크롤할 수 있습니다.'
              : '비교표를 활성화하려면 후보 모델을 1개 더 선택해 주세요 (2~3개 권장).'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onDownloadCsv}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-[#0891B2] hover:bg-[#0E7490] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Report (CSV)</span>
          </button>

          <button
            type="button"
            onClick={onPrintPdf}
            className="min-h-[44px] px-4 py-2 rounded-lg border border-[#06B6D4]/70 bg-[#111827] hover:bg-[#111827]/80 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
          >
            <Printer className="w-3.5 h-3.5 text-[#06B6D4]" />
            <span>Download Report (PDF)</span>
          </button>

          <button
            type="button"
            onClick={onClearSelection}
            className="min-h-[44px] px-3 py-2 rounded-lg border border-slate-600 text-xs text-[#CBD5E1] hover:text-white hover:border-slate-400 whitespace-nowrap shrink-0 transition-colors"
          >
            선택 해제
          </button>
        </div>
      </div>

      {/* Horizontal scroll strictly scoped inside table container */}
      <div className="w-full overflow-x-auto rounded-lg border border-slate-700/80 bg-[#111827]">
        <table className="w-full min-w-[640px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-700/80 bg-[#1B2638]">
              <th scope="col" className="p-3.5 font-semibold text-[#CBD5E1] w-36">
                비교 항목
              </th>
              {selectedSensors.map((item) => (
                <th key={item.product.id} scope="col" className="p-3.5 font-bold text-white min-w-[180px]">
                  <div className="flex items-center justify-between gap-2">
                    <span>{item.product.model}</span>
                    <button
                      type="button"
                      onClick={() => onRemoveSensor(item.product.id)}
                      aria-label={`${item.product.model} 비교에서 제거`}
                      className="p-1 text-slate-400 hover:text-white rounded"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="mt-0.5 text-[11px] font-normal text-[#06B6D4]">
                    {item.product.manufacturer}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            <tr>
              <th scope="row" className="p-3.5 font-medium text-slate-400 align-top">
                원문 범위
              </th>
              {selectedSensors.map((item) => (
                <td key={item.product.id} className="p-3.5 text-white font-mono-tabular align-top">
                  {item.product.rangeRaw}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" className="p-3.5 font-medium text-slate-400 align-top">
                정확도 및 각주
              </th>
              {selectedSensors.map((item) => (
                <td key={item.product.id} className="p-3.5 text-white align-top space-y-1">
                  <div className="font-mono-tabular">{item.product.accuracyRaw}</div>
                  {item.footnotes.length > 0 && (
                    <div className="text-[11px] text-[#CBD5E1]">{item.footnotes.join(' / ')}</div>
                  )}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" className="p-3.5 font-medium text-slate-400 align-top">
                출력 및 배선
              </th>
              {selectedSensors.map((item) => (
                <td key={item.product.id} className="p-3.5 text-[#CBD5E1] align-top">
                  {item.product.outputRaw}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" className="p-3.5 font-medium text-slate-400 align-top">
                온도
              </th>
              {selectedSensors.map((item) => (
                <td key={item.product.id} className="p-3.5 text-[#CBD5E1] font-mono-tabular align-top">
                  {item.product.temperatureRaw}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" className="p-3.5 font-medium text-slate-400 align-top">
                재질
              </th>
              {selectedSensors.map((item) => (
                <td key={item.product.id} className="p-3.5 text-[#CBD5E1] align-top">
                  {item.product.materialRaw}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" className="p-3.5 font-medium text-slate-400 align-top">
                옵션 / 포트
              </th>
              {selectedSensors.map((item) => (
                <td key={item.product.id} className="p-3.5 text-[#CBD5E1] align-top">
                  {item.product.portRaw} · {item.product.optionsRaw}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" className="p-3.5 font-medium text-slate-400 align-top">
                출처
              </th>
              {selectedSensors.map((item) => (
                <td key={item.product.id} className="p-3.5 text-[#CBD5E1] align-top">
                  {item.sourcePages.join(', ') || item.product.sourceRef}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" className="p-3.5 font-medium text-amber-300 align-top">
                추가 확인 사항
              </th>
              {selectedSensors.map((item) => (
                <td key={item.product.id} className="p-3.5 text-[#CBD5E1] align-top">
                  <ul className="list-disc pl-4 space-y-1">
                    {item.verifications.map((v, i) => (
                      <li key={i}>{v}</li>
                    ))}
                  </ul>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
