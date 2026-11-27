import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { usePrivacy } from '../context/PrivacyContext';
import { PII_CATEGORIES } from '../data/mockPrivacyData';
import { buildRedactedText, sanitizeDownloadFilename } from '../utils/piiUtils';
import GlassPanel from '../components/ui/GlassPanel';
import SectionHeader from '../components/ui/SectionHeader';
import EmptyState from '../components/ui/EmptyState';

export default function RedactionPage() {
  const navigate = useNavigate();
  const {
    scans,
    activeScan,
    setActiveScanId,
    settings,
    setCategorySelectionForScan,
    selectAllDetectionsForScan,
    markScanRedacted,
    addToast,
  } = usePrivacy();

  const [showOriginal, setShowOriginal] = useState(true);
  const [redactionStyle, setRedactionStyle] = useState(settings.redactionStyle || 'bracketed');
  const [copied, setCopied] = useState(false);
  const [actionBanner, setActionBanner] = useState('');

  useEffect(() => {
    setRedactionStyle(settings.redactionStyle || 'bracketed');
  }, [settings.redactionStyle]);

  const activeCategoryIds = useMemo(() => {
    if (!activeScan) return [];
    const presentIds = new Set(activeScan.detections.map((d) => d.categoryId));
    return PII_CATEGORIES.filter((cat) => presentIds.has(cat.id));
  }, [activeScan]);

  const redactedText = useMemo(() => {
    if (!activeScan) return '';
    return buildRedactedText(activeScan.sourceText, activeScan.detections, redactionStyle);
  }, [activeScan, redactionStyle]);

  if (!activeScan) {
    return (
      <EmptyState
        icon={EyeOff}
        title="No Document Loaded in Redaction Studio"
        description="Run a scan in the Scanner Bay to preview side-by-side original and masked output."
        action={
          <button
            type="button"
            onClick={() => navigate('/scanner')}
            className="rounded-full bg-spatial-cyan px-5 py-2.5 text-xs font-bold text-spatial-onAccent shadow-cyanGlow"
          >
            Open Scanner Bay
          </button>
        }
      />
    );
  }

  const activeMaskCount = activeScan.detections.filter((d) => d.selected).length;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(redactedText);
      setCopied(true);
      setActionBanner('Protected text copied to your clipboard.');
      markScanRedacted(activeScan.id);
      if (settings.notifications?.exportConfirmations !== false) {
        addToast({
          title: 'Protected Text Copied',
          message: 'Redacted output is ready to paste.',
          type: 'success',
        });
      }
      setTimeout(() => setCopied(false), 2500);
    } catch {
      addToast({
        title: 'Clipboard Unavailable',
        message: 'Please select and copy the protected text panel manually.',
        type: 'warning',
      });
    }
  };

  const handleDownloadTxt = () => {
    const safeBase = sanitizeDownloadFilename(activeScan.documentName);
    const blob = new Blob([redactedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${safeBase}_redacted.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    markScanRedacted(activeScan.id);
    setActionBanner(`Downloaded "${safeBase}_redacted.txt".`);
    if (settings.notifications?.exportConfirmations !== false) {
      addToast({
        title: 'Redacted TXT Exported',
        message: `Saved "${safeBase}_redacted.txt" cleanly from browser memory.`,
        type: 'success',
      });
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Sanitization Studio • Exact Character-Offset Masking"
        title="Redaction Studio"
        description="Preview original vs. sanitized output side-by-side, choose redaction token style, toggle PII classes, and export clean TXT."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor="redaction-scan-select" className="sr-only">
              Select document to redact
            </label>
            <select
              id="redaction-scan-select"
              value={activeScan.id}
              onChange={(e) => setActiveScanId(e.target.value)}
              className="rounded-full border border-spatial-border bg-spatial-panel px-4 py-2 text-xs font-semibold text-spatial-text focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
            >
              {scans.map((scan) => (
                <option key={scan.id} value={scan.id}>
                  {scan.documentName} ({scan.piiCount} PII)
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => navigate('/results')}
              className="inline-flex items-center gap-1.5 rounded-full border border-spatial-border bg-spatial-elevated px-4 py-2 text-xs font-semibold text-spatial-text transition hover:border-spatial-cyan/50 hover:text-spatial-cyan"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Results</span>
            </button>
          </div>
        }
      />

      {actionBanner && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-spatial-safe/35 bg-spatial-safe/10 px-4 py-2.5 text-xs font-medium text-spatial-safe"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{actionBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionBanner('')}
            className="text-[11px] underline hover:opacity-80"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Control Bar */}
      <GlassPanel className="spatial-enter space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-spatial-muted">
              Token Style:
            </span>
            {[
              { id: 'bracketed', label: '[NAME REDACTED]' },
              { id: 'masked', label: '••••••' },
              { id: 'hashed', label: '[SHIELD-TOKEN]' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRedactionStyle(opt.id)}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] font-semibold transition ${
                  redactionStyle === opt.id
                    ? 'border-spatial-cyan bg-spatial-cyan/15 text-spatial-cyan'
                    : 'border-spatial-border bg-spatial-bg text-spatial-muted hover:text-spatial-text'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowOriginal((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full border border-spatial-border bg-spatial-elevated px-3.5 py-1.5 text-xs font-semibold text-spatial-text hover:border-spatial-cyan/50"
            >
              {showOriginal ? (
                <EyeOff className="h-3.5 w-3.5 text-spatial-cyan" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5 text-spatial-cyan" aria-hidden="true" />
              )}
              <span>{showOriginal ? 'Hide Original' : 'Show Original'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-full border border-spatial-border bg-spatial-elevated px-4 py-1.5 text-xs font-semibold text-spatial-text hover:border-spatial-cyan/55 hover:text-spatial-cyan"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-spatial-safe" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-spatial-cyan" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied' : 'Copy Safe Text'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 rounded-full bg-spatial-cyan px-4 py-1.5 text-xs font-bold text-spatial-onAccent shadow-cyanGlow hover:brightness-110"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export TXT</span>
            </button>
          </div>
        </div>

        {/* Category Toggle Switches */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-spatial-border/70 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {activeCategoryIds.map((cat) => {
              const items = activeScan.detections.filter((d) => d.categoryId === cat.id);
              const allOn = items.every((d) => d.selected);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategorySelectionForScan(activeScan.id, cat.id, !allOn)}
                  className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                    allOn
                      ? 'border-spatial-cyan/55 bg-spatial-cyan/15 text-spatial-cyan'
                      : 'border-spatial-border bg-spatial-bg text-spatial-muted hover:text-spatial-text'
                  }`}
                >
                  {cat.label} ({items.filter((d) => d.selected).length}/{items.length})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px]">
            <button
              type="button"
              onClick={() => selectAllDetectionsForScan(activeScan.id, true)}
              className="text-spatial-cyan hover:underline"
            >
              Redact All
            </button>
            <span className="text-spatial-border">|</span>
            <button
              type="button"
              onClick={() => selectAllDetectionsForScan(activeScan.id, false)}
              className="text-spatial-muted hover:text-spatial-text"
            >
              Unmask All
            </button>
          </div>
        </div>
      </GlassPanel>

      {/* Comparison Split Panels */}
      <div className={`grid grid-cols-1 gap-5 ${showOriginal ? 'lg:grid-cols-2' : ''}`}>
        {showOriginal && (
          <GlassPanel className="spatial-enter space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-spatial-warn">
                Original Source Buffer (Session RAM)
              </span>
              <span className="font-mono text-[11px] text-spatial-muted">
                {activeScan.sourceText.length} chars
              </span>
            </div>
            <pre className="max-h-[440px] overflow-auto whitespace-pre-wrap break-words rounded-2xl border border-spatial-border bg-spatial-bg/90 p-4 font-mono text-xs leading-relaxed text-spatial-text">
              {activeScan.sourceText}
            </pre>
          </GlassPanel>
        )}

        <GlassPanel variant="strong" hud className="spatial-enter space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-spatial-safe">
              Sanitized Output ({activeMaskCount} Masked)
            </span>
            <span className="font-mono text-[11px] text-spatial-cyan">
              Exact Offset Replacement
            </span>
          </div>
          <pre className="max-h-[440px] overflow-auto whitespace-pre-wrap break-words rounded-2xl border border-spatial-cyan/35 bg-spatial-bg/95 p-4 font-mono text-xs leading-relaxed text-spatial-text">
            {redactedText}
          </pre>
        </GlassPanel>
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-spatial-border/70 bg-spatial-panel/60 px-4 py-2.5 text-xs text-spatial-muted">
        <Info className="h-4 w-4 shrink-0 text-spatial-cyan" aria-hidden="true" />
        <span>
          Redaction operates strictly at exact character offsets in memory without modifying or uploading original documents.
        </span>
      </div>
    </div>
  );
}
