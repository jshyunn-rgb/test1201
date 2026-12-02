import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  Activity,
  AlertCircle,
  Download,
  FolderUp,
  Gauge,
  Printer,
  Thermometer,
  Waves,
} from 'lucide-react';
import { ComparisonPanel } from './components/ComparisonPanel';
import { ConsultationModal, PdfViewerModal } from './components/Modals';
import { PrintableReport } from './components/PrintableReport';
import { SearchForm } from './components/SearchForm';
import { SensorCard } from './components/SensorCard';
import { createInitialQuery, TEMPERATURE_REPRESENTATIVE_IMAGE } from './data/catalogRules';
import type { EvaluatedSensor, NormalizedProduct, SearchQuery, SensorCategory } from './types/sensor';
import { evaluateProducts, normalizeCatalogRecords, validateQuery } from './utils/matcher';
import { downloadSensorReportCsv } from './utils/reportGenerator';

interface CategoryCardMeta {
  id: SensorCategory;
  title: string;
  subtitle: string;
  detail: string;
  imageHint?: string;
}

const CATEGORY_CARDS: CategoryCardMeta[] = [
  {
    id: 'pressure',
    title: '압력',
    subtitle: '게이지 · 절대 · 연성 · 차압',
    detail: '비부식성/부식성 매체, 정격, 배선 및 방폭 조건별 1차 선별',
  },
  {
    id: 'temperature',
    title: '온도',
    subtitle: 'TSG 고정형 3종 · TBH 휴대형',
    detail: 'PT100 기반 알람(A/B/C) 및 휴대용 배터리 지시계 선별',
    imageHint: TEMPERATURE_REPRESENTATIVE_IMAGE,
  },
  {
    id: 'vacuum',
    title: '진공',
    subtitle: '게이지 음압 · 절대압 · 차압',
    detail: '전용 고진공 제품 없음 (일반 압력·차압 정격 범위 내 선별)',
  },
  {
    id: 'level',
    title: '레벨',
    subtitle: '압력식 접촉형 (PLF/PLS/PLK)',
    detail: '명시 mH2O 정격 기준 선별 (밀도·탱크 압력 별도 확인)',
  },
];

export default function App() {
  const [query, setQuery] = useState<SearchQuery>(() => createInitialQuery('pressure'));
  const [products, setProducts] = useState<NormalizedProduct[]>([]);
  const [assetState, setAssetState] = useState<'loading' | 'loaded' | 'missing'>('loading');
  const [assetError, setAssetError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showExcluded, setShowExcluded] = useState(false);
  const [consultationOpen, setConsultationOpen] = useState(false);
  const [pdfViewer, setPdfViewer] = useState<{ path: string; modelName: string } | null>(null);
  const [tempCardImgError, setTempCardImgError] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadLocalCatalog() {
      try {
        const res = await fetch('./products.json', { cache: 'no-store' });
        const contentType = res.headers.get('content-type') ?? '';
        if (!res.ok || !contentType.includes('application/json')) {
          if (!cancelled) {
            setAssetState('missing');
          }
          return;
        }
        const json: unknown = await res.json();
        const normalized = normalizeCatalogRecords(json);
        if (!cancelled) {
          if (normalized.length > 0) {
            setProducts(normalized);
            setAssetState('loaded');
          } else {
            setAssetState('missing');
          }
        }
      } catch {
        if (!cancelled) {
          setAssetState('missing');
        }
      }
    }
    void loadLocalCatalog();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLocalFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAssetError(null);

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed: unknown = JSON.parse(String(reader.result ?? ''));
        const normalized = normalizeCatalogRecords(parsed);
        if (normalized.length === 0) {
          setAssetError('선택한 JSON 파일에서 유효한 센서 레코드를 찾지 못했습니다.');
          return;
        }
        setProducts(normalized);
        setAssetState('loaded');
        setHasSearched(false);
        setSelectedIds([]);
      } catch {
        setAssetError('유효한 JSON 형식이 아닙니다. 첨부된 products.json 파일을 선택해 주세요.');
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  // Selection or input change resets active results and comparison selection
  const handleSelectCategory = (category: SensorCategory) => {
    setQuery(createInitialQuery(category));
    setHasSearched(false);
    setValidationError(null);
    setSelectedIds([]);
    setShowExcluded(false);
  };

  const handleUpdateQuery = (patch: Partial<SearchQuery>) => {
    setQuery((prev) => ({ ...prev, ...patch }));
    setHasSearched(false);
    setValidationError(null);
    setSelectedIds([]);
    setShowExcluded(false);
  };

  const handleResetForm = () => {
    setQuery(createInitialQuery(query.category));
    setHasSearched(false);
    setValidationError(null);
    setSelectedIds([]);
    setShowExcluded(false);
  };

  const handleSubmitSearch = () => {
    const validation = validateQuery(query);
    if (!validation.valid) {
      setValidationError(validation.error ?? '입력 조건을 확인해 주세요.');
      setHasSearched(false);
      return;
    }
    setValidationError(null);
    setHasSearched(true);
    setSelectedIds([]);
    setShowExcluded(false);
  };

  const evaluatedList = useMemo<EvaluatedSensor[]>(() => {
    if (!hasSearched || products.length === 0) return [];
    return evaluateProducts(products, query);
  }, [hasSearched, products, query]);

  const matchedCandidates = useMemo(
    () => evaluatedList.filter((item) => item.status !== 'excluded'),
    [evaluatedList]
  );

  const excludedCandidates = useMemo(
    () => evaluatedList.filter((item) => item.status === 'excluded'),
    [evaluatedList]
  );

  const selectedSensors = useMemo(
    () => matchedCandidates.filter((item) => selectedIds.includes(item.product.id)),
    [matchedCandidates, selectedIds]
  );

  // Sensors included in Download Report: checked comparison items if any, otherwise all matched candidates
  const reportTargetSensors = selectedSensors.length > 0 ? selectedSensors : matchedCandidates;

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleDownloadCsv = () => {
    if (reportTargetSensors.length === 0) return;
    downloadSensorReportCsv(reportTargetSensors, query);
  };

  const handlePrintPdf = () => {
    if (reportTargetSensors.length === 0) return;
    window.print();
  };

  const renderCategoryIcon = (id: SensorCategory) => {
    switch (id) {
      case 'pressure':
        return <Gauge className="w-5 h-5 text-[#06B6D4]" />;
      case 'temperature':
        return <Thermometer className="w-5 h-5 text-[#06B6D4]" />;
      case 'vacuum':
        return <Activity className="w-5 h-5 text-[#06B6D4]" />;
      case 'level':
        return <Waves className="w-5 h-5 text-[#06B6D4]" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#111827] text-white overflow-x-hidden">
      {/* Screen UI (hidden when printing PDF summary report) */}
      <div className="no-print flex flex-col min-h-screen">
        {/* Top Bar Contract: 3 zones, single line, gap-8 */}
        <header className="border-b border-slate-800 bg-[#111827]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
            <a
              href="#top"
              className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
            >
              SENS I
            </a>

            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#CBD5E1]">
              <a
                href="#finder"
                className="hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                맞춤형 센서 찾기
              </a>
              <a
                href="#comparison"
                className="hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                제품 사양 비교
              </a>
              <button
                type="button"
                onClick={() => setConsultationOpen(true)}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                기술 상담
              </button>
            </nav>

            <div className="shrink-0">
              <button
                type="button"
                onClick={() => setConsultationOpen(true)}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#0891B2] hover:bg-[#0E7490] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
              >
                기술 상담 및 견적 문의
              </button>
            </div>
          </div>
        </header>

        <main id="top" className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-8 sm:py-10 space-y-8">
          {/* Hero Heading */}
          <section className="space-y-3">
            <p className="text-xs font-medium text-[#06B6D4]">
              운영 브랜드 SENS I (센스아이) · 제조사 Sensys 카탈로그 기반
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
              Smart Sensor Finder
            </h1>
            <p className="text-sm sm:text-base text-[#CBD5E1] max-w-2xl leading-relaxed">
              당신의 기술 조건에 최적화된 센서를 찾아드립니다.
            </p>
          </section>

          {/* Asset Attachment Status (no fabricated products.json data) */}
          {assetState === 'missing' && (
            <section
              aria-live="polite"
              className="rounded-xl border border-amber-500/50 bg-[#243247] p-5 space-y-4"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                <div className="space-y-1.5 min-w-0">
                  <h2 className="text-sm sm:text-base font-bold text-white">
                    카탈로그 자산 첨부가 필요합니다 (임의 데이터 미생성)
                  </h2>
                  <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                    현재 프로젝트에 <code className="text-white font-mono-tabular">products.json</code>(17개 모델/출력형 레코드),{' '}
                    <code className="text-white font-mono-tabular">images/</code>(9개 사진),{' '}
                    <code className="text-white font-mono-tabular">catalogs/</code>(9개 PDF) 파일이 첨부되지 않아 임의 데이터를 생성하지 않았습니다.
                    <code className="text-white font-mono-tabular">public/</code> 폴더에 첨부하거나 아래 버튼으로 로컬{' '}
                    <code className="text-white font-mono-tabular">products.json</code>을 브라우저에서 직접 불러올 수 있습니다(서버 전송 없음).
                  </p>
                </div>
              </div>

              {assetError && (
                <p className="text-xs text-rose-300 font-medium">{assetError}</p>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleLocalFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[44px] px-4 py-2 rounded-lg bg-[#0891B2] hover:bg-[#0E7490] text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors"
                >
                  <FolderUp className="w-4 h-4" />
                  <span>로컬 products.json 불러오기</span>
                </button>
              </div>
            </section>
          )}

          {/* Sensor Category Cards: Mobile 2x2, PC 4-column */}
          <section aria-label="센서 종류 선택" className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-sm font-semibold text-[#CBD5E1]">1. 센서 종류 선택</h2>
              {assetState === 'loaded' && (
                <span className="text-xs text-[#CBD5E1] font-mono-tabular">
                  등록 카탈로그 레코드 {products.length}건
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {CATEGORY_CARDS.map((card) => {
                const active = query.category === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => handleSelectCategory(card.id)}
                    aria-pressed={active}
                    className={`text-left rounded-xl border p-4 sm:p-5 flex flex-col justify-between gap-3 transition-colors min-h-[132px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4] ${
                      active
                        ? 'bg-[#243247] border-[#06B6D4]'
                        : 'bg-[#243247]/70 border-slate-700/80 hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      {renderCategoryIcon(card.id)}
                      {card.imageHint && !tempCardImgError && (
                        <img
                          src={card.imageHint}
                          alt="온도 센서 대표 사진"
                          referrerPolicy="no-referrer"
                          onError={() => setTempCardImgError(true)}
                          className="w-9 h-9 rounded object-contain bg-[#111827] border border-slate-700 p-0.5 shrink-0"
                        />
                      )}
                    </div>

                    <div className="space-y-1 min-w-0">
                      <div className="text-base font-bold text-white">{card.title}</div>
                      <div className="text-xs font-medium text-[#06B6D4] leading-snug">
                        {card.subtitle}
                      </div>
                      <p className="hidden sm:block text-[11px] text-[#CBD5E1] leading-relaxed">
                        {card.detail}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Core Search Form */}
          <SearchForm
            query={query}
            validationError={validationError}
            onUpdateQuery={handleUpdateQuery}
            onSubmitSearch={handleSubmitSearch}
            onResetForm={handleResetForm}
          />

          {/* Search Results Section */}
          {hasSearched && (
            <section aria-live="polite" className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <h2 className="text-lg font-bold text-white">
                    1차 후보 선별 결과 ({matchedCandidates.length}건)
                  </h2>
                  <p className="text-xs text-[#CBD5E1] mt-0.5">
                    모든 후보 제품은 미확인 조건 및 정확한 주문 옵션에 대한 추가 기술 검토가 필요합니다.
                  </p>
                </div>

                {matchedCandidates.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadCsv}
                      className="min-h-[44px] px-4 py-2 rounded-lg bg-[#0891B2] hover:bg-[#0E7490] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>
                        Download Report (CSV
                        {selectedSensors.length > 0 ? ` · ${selectedSensors.length}건` : ''})
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handlePrintPdf}
                      className="min-h-[44px] px-4 py-2 rounded-lg border border-[#06B6D4]/70 bg-[#243247] hover:bg-[#243247]/80 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5 text-[#06B6D4]" />
                      <span>
                        Download Report (PDF
                        {selectedSensors.length > 0 ? ` · ${selectedSensors.length}건` : ''})
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {assetState !== 'loaded' ? (
                <div className="rounded-xl border border-slate-700 bg-[#243247] p-6 text-center space-y-2">
                  <p className="text-sm font-semibold text-white">
                    카탈로그 데이터(products.json)가 아직 로드되지 않았습니다.
                  </p>
                  <p className="text-xs text-[#CBD5E1]">
                    상단의 &apos;로컬 products.json 불러오기&apos;를 사용하거나 프로젝트에 products.json, images, catalogs 폴더를 첨부해 주세요.
                  </p>
                </div>
              ) : matchedCandidates.length === 0 ? (
                <div className="rounded-xl border border-slate-700 bg-[#243247] p-6 text-center space-y-3">
                  <p className="text-sm sm:text-base font-semibold text-white">
                    입력하신 조건에 일치하는 제품이 없습니다. 기술 상담을 통해 확인해 주세요.
                  </p>
                  <button
                    type="button"
                    onClick={() => setConsultationOpen(true)}
                    className="min-h-[44px] px-5 py-2 rounded-lg bg-[#0891B2] hover:bg-[#0E7490] text-white text-xs font-semibold inline-flex items-center justify-center whitespace-nowrap transition-colors"
                  >
                    기술 상담 및 견적 문의
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {matchedCandidates.map((item) => (
                    <SensorCard
                      key={item.product.id}
                      item={item}
                      isSelected={selectedIds.includes(item.product.id)}
                      selectionDisabled={selectedIds.length >= 3}
                      onToggleSelect={handleToggleSelect}
                      onViewPdf={(pdfPath, modelName) =>
                        setPdfViewer({ path: pdfPath, modelName })
                      }
                    />
                  ))}
                </div>
              )}

              {excludedCandidates.length > 0 && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setShowExcluded((v) => !v)}
                    className="min-h-[40px] text-xs font-medium text-[#CBD5E1] hover:text-white underline underline-offset-4"
                  >
                    {showExcluded
                      ? `제외된 레코드 숨기기 (${excludedCandidates.length}건)`
                      : `제외된 레코드 및 제외 사유 확인 (${excludedCandidates.length}건)`}
                  </button>

                  {showExcluded && (
                    <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                      {excludedCandidates.map((item) => (
                        <div
                          key={item.product.id}
                          className="rounded-lg border border-slate-800 bg-[#243247]/50 p-3.5 text-xs space-y-1"
                        >
                          <div className="font-semibold text-white">
                            {item.product.model}{' '}
                            <span className="font-normal text-slate-400">
                              ({item.product.manufacturer})
                            </span>
                          </div>
                          <p className="text-[#CBD5E1]">{item.reasons.join(' ')}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* Product Comparison Section */}
          <ComparisonPanel
            selectedSensors={selectedSensors}
            onRemoveSensor={(id) =>
              setSelectedIds((prev) => prev.filter((item) => item !== id))
            }
            onClearSelection={() => setSelectedIds([])}
            onDownloadCsv={handleDownloadCsv}
            onPrintPdf={handlePrintPdf}
          />
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-800 bg-[#111827] mt-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-[#CBD5E1]">
            <div className="space-y-1">
              <div className="font-semibold text-white">
                SENS I · SENSOR + AI <span aria-hidden="true">/</span> 연습용 예시 페이지
              </div>
              <p className="text-slate-400">
                추천 결과는 등록된 카탈로그를 기준으로 한 후보이며 실제 적용 전 기술 검토가 필요합니다. 공개 배포 전 사진 및 PDF 사용 허락을 확인하세요.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setConsultationOpen(true)}
              className="min-h-[44px] px-4 py-2 rounded-lg border border-slate-700 hover:border-[#06B6D4] text-xs font-medium text-white self-start sm:self-auto whitespace-nowrap shrink-0 transition-colors"
            >
              기술 상담 및 견적 문의
            </button>
          </div>
        </footer>

        {/* Modals */}
        <ConsultationModal
          open={consultationOpen}
          onClose={() => setConsultationOpen(false)}
        />
        <PdfViewerModal
          pdfInfo={pdfViewer}
          onClose={() => setPdfViewer(null)}
        />
      </div>

      {/* Printable A4 Summary Report for PDF Save */}
      <PrintableReport sensors={reportTargetSensors} query={query} />
    </div>
  );
}
