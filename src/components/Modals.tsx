import { ExternalLink, FileText, Phone, X } from 'lucide-react';
import { SENSI_CONSULTATION_CONFIG } from '../data/catalogRules';

interface ConsultationModalProps {
  open: boolean;
  onClose: () => void;
}

export function ConsultationModal({ open, onClose }: ConsultationModalProps) {
  if (!open) return null;

  const hasContact =
    SENSI_CONSULTATION_CONFIG.phone.trim().length > 0 ||
    SENSI_CONSULTATION_CONFIG.inquiryUrl.trim().length > 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="consultation-modal-title"
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-700 bg-[#243247] p-6 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#06B6D4]">
              {SENSI_CONSULTATION_CONFIG.brandName}
            </p>
            <h2 id="consultation-modal-title" className="mt-1 text-lg font-bold text-white">
              기술 상담 및 견적 문의
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="문의 창 닫기"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-lg text-[#CBD5E1] hover:text-white hover:bg-[#111827]/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {hasContact ? (
          <div className="space-y-3 text-sm text-[#CBD5E1]">
            {SENSI_CONSULTATION_CONFIG.phone && (
              <div className="rounded-lg border border-slate-700 bg-[#111827] p-3.5 flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#06B6D4] shrink-0" />
                <div>
                  <div className="text-xs text-slate-400">센스아이 문의 전화</div>
                  <a
                    href={`tel:${SENSI_CONSULTATION_CONFIG.phone}`}
                    className="font-mono-tabular font-semibold text-white hover:text-[#06B6D4]"
                  >
                    {SENSI_CONSULTATION_CONFIG.phone}
                  </a>
                </div>
              </div>
            )}
            {SENSI_CONSULTATION_CONFIG.inquiryUrl && (
              <div className="rounded-lg border border-slate-700 bg-[#111827] p-3.5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-400">온라인 견적 및 기술 상담</div>
                  <div className="text-xs text-white break-all mt-0.5">
                    {SENSI_CONSULTATION_CONFIG.inquiryUrl}
                  </div>
                </div>
                <a
                  href={SENSI_CONSULTATION_CONFIG.inquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] px-3 py-2 rounded-lg bg-[#0891B2] hover:bg-[#0E7490] text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0"
                >
                  <span>이동</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-lg border border-slate-700 bg-[#111827] p-4 space-y-2">
            <p className="text-sm font-semibold text-white">
              기술 상담 및 견적 문의 정보를 준비 중입니다.
            </p>
            <p className="text-xs text-[#CBD5E1] leading-relaxed">
              운영 브랜드(SENS I)의 공식 전화번호 또는 온라인 문의 URL이 아직 등록되지 않았습니다.
              카탈로그 제조사 연락처는 센스아이 상담 창구로 대체 표시하지 않습니다.
            </p>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2 rounded-lg bg-[#0891B2] hover:bg-[#0E7490] text-white text-xs font-semibold transition-colors"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
}

interface PdfViewerModalProps {
  pdfInfo: { path: string; modelName: string } | null;
  onClose: () => void;
}

export function PdfViewerModal({ pdfInfo, onClose }: PdfViewerModalProps) {
  if (!pdfInfo) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-modal-title"
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-4xl rounded-xl border border-slate-700 bg-[#243247] p-4 sm:p-5 flex flex-col gap-4 max-h-[90vh]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="w-4 h-4 text-[#06B6D4] shrink-0" />
            <h2 id="pdf-modal-title" className="text-base font-bold text-white truncate">
              {pdfInfo.modelName} 카탈로그 PDF
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {pdfInfo.path && (
              <a
                href={pdfInfo.path}
                download
                className="min-h-[40px] px-3 py-2 rounded-lg bg-[#0891B2] hover:bg-[#0E7490] text-white text-xs font-semibold whitespace-nowrap inline-flex items-center"
              >
                PDF 다운로드
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="PDF 뷰어 닫기"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#CBD5E1] hover:text-white hover:bg-[#111827]/60"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {pdfInfo.path ? (
          <div className="flex-1 min-h-[360px] rounded-lg border border-slate-700 bg-[#111827] overflow-hidden flex flex-col">
            <iframe
              src={pdfInfo.path}
              title={`${pdfInfo.modelName} 카탈로그 PDF`}
              className="w-full flex-1 min-h-[360px] bg-white"
            />
            <p className="px-3 py-2 text-[11px] text-[#CBD5E1] border-t border-slate-700">
              로컬 경로: <span className="font-mono-tabular text-white">{pdfInfo.path}</span> ·
              파일이 첨부되지 않았거나 브라우저 내장 뷰어에서 열리지 않으면 상단 PDF 다운로드를 이용해 주세요.
            </p>
          </div>
        ) : (
          <div className="rounded-lg border border-slate-700 bg-[#111827] p-6 text-center space-y-2">
            <p className="text-sm font-semibold text-white">연결된 카탈로그 PDF 경로가 없습니다.</p>
            <p className="text-xs text-[#CBD5E1]">
              catalogs 폴더의 PDF 9개와 products.json 매핑을 프로젝트에 첨부하면 이곳에서 바로 열람할 수 있습니다.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
