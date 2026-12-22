import React, { useEffect, useState } from 'react';
import { AlertCircle, ZoomIn, ZoomOut, Maximize2, X } from 'lucide-react';
import ExportButton from '../ExportButton';
import PdfAttachmentUploader from '../PdfAttachmentUploader';
import ScaledA4 from '../../features/templates/ScaledA4';

const ZOOMS = [1, 1.25, 1.5, 2];

export const PreviewPanel = ({
  title,
  badge,
  error,
  children,
  onPDFDownload,
  onJPGDownload,
  onSaveCloud,
  shareControl,
  attachedPdf = null,
  onAttachPdf,
  onRemovePdf,
}) => {
  const [zoomIdx, setZoomIdx] = useState(0);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const zoom = ZOOMS[zoomIdx];

  useEffect(() => {
    if (!fullscreenOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setFullscreenOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [fullscreenOpen]);

  return (
    <div className="space-y-4 lg:sticky lg:top-20 h-fit">
      {error && (
        <div role="alert" className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-semibold flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Preview */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200">
          <div className="min-w-0">
            <div className="lv2-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">{title || 'Live preview'}</div>
            <div className="font-display font-bold text-slate-900 tracking-tight truncate">{badge || 'A4 portrait'}</div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setZoomIdx((i) => Math.max(0, i - 1))}
              disabled={zoomIdx === 0}
              className="h-8 w-8 grid place-items-center rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-30 transition-colors"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="lv2-mono text-[11px] text-slate-500 w-10 text-center">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoomIdx((i) => Math.min(ZOOMS.length - 1, i + 1))}
              disabled={zoomIdx === ZOOMS.length - 1}
              className="h-8 w-8 grid place-items-center rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-30 transition-colors"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setFullscreenOpen(true)}
              className="ml-1 inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Full size</span>
            </button>
          </div>
        </div>
        <div className="lv2-paper p-4 sm:p-6 overflow-auto max-h-[78vh]">
          <div className="mx-auto transition-[width] duration-300" style={{ width: `${zoom * 100}%`, maxWidth: zoom === 1 ? 'min(560px, calc((78vh - 3rem) * 0.7096))' : 'none' }}>
            <ScaledA4 className="shadow-[0_1px_1px_rgba(15,23,42,0.04),0_8px_16px_-6px_rgba(15,23,42,0.08),0_28px_60px_-20px_rgba(15,23,42,0.22)]">
              {children}
            </ScaledA4>
          </div>
        </div>
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-200 lv2-mono text-[10px] uppercase tracking-wider text-slate-400">
          <span>A4 · 210 × 296 mm</span>
          <span>Updates as you type</span>
        </div>
      </div>

      <PdfAttachmentUploader attachedPdf={attachedPdf} onAttach={onAttachPdf} onRemove={onRemovePdf} />

      {shareControl}
      <div id="cover-export">
        <ExportButton
          onDownloadPDF={onPDFDownload}
          onDownloadJPG={onJPGDownload}
          onSaveCloud={onSaveCloud}
          attachedPdf={attachedPdf}
        />
      </div>

      {fullscreenOpen && (
        <div
          className="fixed inset-0 z-[70] bg-[#1a1a50]/85 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Full size preview"
          onClick={() => setFullscreenOpen(false)}
        >
          <div className="w-full max-w-[min(92vw,calc((100dvh-110px)*0.7096))]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-4 mb-3 text-white">
              <div className="min-w-0">
                <div className="lv2-mono text-[10px] uppercase tracking-[0.16em] text-[#F3CF45]">A4 · 210 × 296 mm</div>
                <div className="font-display font-bold truncate">{badge}</div>
              </div>
              <button
                type="button"
                onClick={() => setFullscreenOpen(false)}
                className="shrink-0 h-9 w-9 grid place-items-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                aria-label="Close full size preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ScaledA4 className="shadow-2xl">{children}</ScaledA4>
          </div>
        </div>
      )}
    </div>
  );
};

export default PreviewPanel;
