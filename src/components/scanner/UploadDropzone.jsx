import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { UploadCloud, FileText, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  ALLOWED_EXTENSIONS,
  MAX_FILE_SIZE_BYTES,
  formatFileSize,
  getFileExtension,
} from '../../utils/piiUtils';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export default function UploadDropzone({ selectedFile, onFileSelect, onClearFile, error }) {
  const inputRef = useRef(null);
  const zoneRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const prefersReduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      if (prefersReduced) return;
      gsap.fromTo(
        '.dropzone-scan-beam',
        { y: -24, opacity: 0.35 },
        {
          y: 230,
          opacity: 0.85,
          duration: 2.6,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        }
      );
    },
    { scope: zoneRef, dependencies: [prefersReduced] }
  );

  const validateAndEmit = (file) => {
    if (!file) return;
    const ext = getFileExtension(file.name);
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      onFileSelect(
        null,
        `Unsupported file type ".${ext || 'unknown'}". Please select PDF, DOCX, TXT, or CSV.`
      );
      return;
    }
    if (file.size === 0) {
      onFileSelect(null, 'Selected file is empty (0 bytes). Please choose a non-empty file.');
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      onFileSelect(
        null,
        `File exceeds the ${formatFileSize(MAX_FILE_SIZE_BYTES)} browser safety limit.`
      );
      return;
    }
    onFileSelect(file, '');
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) validateAndEmit(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) validateAndEmit(file);
    e.target.value = '';
  };

  return (
    <div ref={zoneRef} className="space-y-3">
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload document dropzone"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`group relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-3xl border border-dashed px-6 py-10 text-center transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-spatial-cyan ${
          isDragging
            ? 'scale-[1.01] border-spatial-cyan bg-spatial-cyan/15 shadow-cyanGlow'
            : 'border-spatial-border bg-spatial-panel/70 hover:border-spatial-cyan/65 hover:bg-spatial-elevated/80'
        }`}
      >
        {/* Animated Cyan Scanning Beam inside the AI Scanner Dropzone */}
        <div
          aria-hidden="true"
          className="dropzone-scan-beam scanner-beam pointer-events-none absolute inset-x-0 top-0 h-10 opacity-45"
        />

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,.txt,.csv"
          onChange={handleFileChange}
          className="hidden"
          aria-hidden="true"
        />

        <div className="relative z-10 mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-spatial-cyan/35 bg-spatial-cyan/15 text-spatial-cyan shadow-sm transition-transform duration-300 group-hover:-translate-y-0.5">
          <UploadCloud className="h-6 w-6" aria-hidden="true" />
        </div>

        <p className="relative z-10 text-sm font-bold text-spatial-text">
          {isDragging ? 'Drop document to engage AI scanner' : 'Drag & drop a document here'}
        </p>
        <p className="relative z-10 mt-1 text-xs text-spatial-muted">
          Supports <span className="font-semibold text-spatial-cyan">PDF, DOCX, TXT, CSV</span> in browser-only memory mode
        </p>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            inputRef.current?.click();
          }}
          className="relative z-10 mt-4 inline-flex items-center gap-2 rounded-full bg-spatial-cyan px-5 py-2 text-xs font-bold text-spatial-onAccent shadow-cyanGlow transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
        >
          Browse Files
        </button>
      </div>

      {error && (
        <div
          role="alert"
          style={{
            backgroundColor: 'var(--risk-high-bg)',
            color: 'var(--risk-high-text)',
            borderColor: 'var(--risk-high-border)',
          }}
          className="flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-medium"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {selectedFile && (
        <div className="glass-panel-subtle flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-spatial-cyan/30 bg-spatial-cyan/15 text-spatial-cyan">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-bold text-spatial-text">{selectedFile.name}</p>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-spatial-safe" aria-hidden="true" />
              </div>
              <p className="text-xs text-spatial-muted">
                {getFileExtension(selectedFile.name).toUpperCase()} • {formatFileSize(selectedFile.size)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClearFile}
            aria-label="Remove selected file"
            className="inline-flex items-center gap-1 rounded-full border border-spatial-border bg-spatial-elevated/80 px-3 py-1.5 text-xs font-semibold text-spatial-text transition hover:border-spatial-danger/50 hover:bg-spatial-danger/15 hover:text-spatial-danger focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Remove</span>
          </button>
        </div>
      )}
    </div>
  );
}
