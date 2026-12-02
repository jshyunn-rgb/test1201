import { useState } from 'react';
import { Check, FileText, AlertTriangle, Cpu } from 'lucide-react';
import type { EvaluatedSensor } from '../types/sensor';

interface SensorCardProps {
  item: EvaluatedSensor;
  isSelected: boolean;
  selectionDisabled: boolean;
  onToggleSelect: (id: string) => void;
  onViewPdf: (pdfPath: string, modelName: string) => void;
}

export function SensorCard({
  item,
  isSelected,
  selectionDisabled,
  onToggleSelect,
  onViewPdf,
}: SensorCardProps) {
  const { product, reasons, verifications, footnotes, sourcePages } = item;
  const [imgError, setImgError] = useState(false);

  return (
    <article
      className={`rounded-xl border transition-colors bg-[#243247] p-5 flex flex-col justify-between gap-5 ${
        isSelected ? 'border-[#06B6D4]' : 'border-slate-700/80'
      }`}
    >
      <div className="space-y-4">
        {/* Top Header: Model & Manufacturer + Checkbox */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-[#CBD5E1]">
              <span>제조사 {product.manufacturer}</span>
              <span aria-hidden="true">·</span>
              <span>{product.categoryRaw}</span>
            </div>
            <h3 className="mt-1 text-lg font-bold tracking-tight text-white break-words">
              {product.model}
            </h3>
            <p className="mt-0.5 text-xs font-medium text-[#06B6D4]">
              조건부 1차 후보 · 추가 기술 검토 필요
            </p>
          </div>

          <button
            type="button"
            onClick={() => onToggleSelect(product.id)}
            disabled={selectionDisabled && !isSelected}
            aria-pressed={isSelected}
            aria-label={`${product.model} 사양 비교 선택`}
            className={`min-h-[44px] min-w-[44px] px-3 py-2 rounded-lg border text-xs font-medium flex items-center gap-1.5 shrink-0 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4] ${
              isSelected
                ? 'bg-[#0891B2] border-[#06B6D4] text-white'
                : selectionDisabled
                  ? 'bg-[#111827]/50 border-slate-700 text-slate-500 cursor-not-allowed'
                  : 'bg-[#111827]/60 border-slate-600 text-[#CBD5E1] hover:border-[#06B6D4] hover:text-white'
            }`}
          >
            <span
              className={`w-4 h-4 rounded flex items-center justify-center border ${
                isSelected ? 'bg-white text-[#0891B2] border-white' : 'border-slate-400'
              }`}
            >
              {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
            </span>
            <span>비교</span>
          </button>
        </div>

        {/* Image + Key Catalog Specs */}
        <div className="grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-4 items-start">
          <div className="w-full sm:w-[120px] h-[110px] rounded-lg border border-slate-700/80 bg-[#111827] overflow-hidden flex items-center justify-center shrink-0">
            {product.imagePath && !imgError ? (
              <img
                src={product.imagePath}
                alt={`${product.manufacturer} ${product.model} 카탈로그 제품 사진`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-contain p-2"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-center px-2 py-3 text-slate-400">
                <Cpu className="w-6 h-6 text-[#06B6D4] mb-1.5" />
                <span className="text-[11px] font-mono-tabular leading-tight break-all">
                  {product.imagePath || '카탈로그 이미지'}
                </span>
              </div>
            )}
          </div>

          <dl className="grid grid-cols-1 gap-2 text-xs min-w-0">
            <div className="flex flex-col sm:flex-row sm:gap-2">
              <dt className="text-slate-400 shrink-0 sm:w-20">원문 범위</dt>
              <dd className="text-white font-mono-tabular break-words">{product.rangeRaw}</dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:gap-2">
              <dt className="text-slate-400 shrink-0 sm:w-20">정확도</dt>
              <dd className="text-white font-mono-tabular break-words">{product.accuracyRaw}</dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:gap-2">
              <dt className="text-slate-400 shrink-0 sm:w-20">출력/전원</dt>
              <dd className="text-[#CBD5E1] break-words">{product.outputRaw}</dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:gap-2">
              <dt className="text-slate-400 shrink-0 sm:w-20">온도/재질</dt>
              <dd className="text-[#CBD5E1] break-words">
                {product.temperatureRaw} · {product.materialRaw}
              </dd>
            </div>
            <div className="flex flex-col sm:flex-row sm:gap-2">
              <dt className="text-slate-400 shrink-0 sm:w-20">포트/옵션</dt>
              <dd className="text-[#CBD5E1] break-words">
                {product.portRaw} · {product.optionsRaw}
              </dd>
            </div>
          </dl>
        </div>

        {/* Selection Reasons */}
        <div className="border-t border-slate-700/70 pt-3.5 space-y-2">
          <h4 className="text-xs font-semibold text-[#06B6D4]">후보 선정 이유</h4>
          <ul className="space-y-1 text-xs text-[#CBD5E1] leading-relaxed list-disc pl-4">
            {reasons.map((reason, idx) => (
              <li key={idx}>{reason}</li>
            ))}
          </ul>
        </div>

        {/* Additional Verification Required */}
        <div className="rounded-lg border border-amber-500/30 bg-[#111827]/70 p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>추가 확인 사항</span>
          </div>
          <ul className="space-y-1 text-xs text-[#CBD5E1] leading-relaxed list-disc pl-4">
            {verifications.map((v, idx) => (
              <li key={idx}>{v}</li>
            ))}
          </ul>
          {footnotes.length > 0 && (
            <p className="pt-1.5 border-t border-slate-700/70 text-[11px] text-slate-300 leading-relaxed">
              원문 각주 및 조건: {footnotes.join(' / ')}
            </p>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="pt-3 border-t border-slate-700/70 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-slate-400 truncate max-w-[200px]">
          출처: {sourcePages.join(', ') || product.sourceRef}
        </span>

        <button
          type="button"
          onClick={() => onViewPdf(product.pdfPath, product.model)}
          className="min-h-[44px] px-4 py-2 rounded-lg bg-[#0891B2] hover:bg-[#0E7490] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>PDF 보기</span>
        </button>
      </div>
    </article>
  );
}
