import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Eraser,
  EyeOff,
  FileWarning,
  Info,
  Radar,
  ScanSearch,
  Sparkles,
} from 'lucide-react';
import { usePrivacy } from '../context/PrivacyContext';
import { SAMPLE_SCAN_PRESETS } from '../data/mockPrivacyData';
import {
  containsBinaryNullBytes,
  getCategoryMeta,
  getFileExtension,
  MAX_TEXT_LENGTH,
} from '../utils/piiUtils';
import GlassPanel from '../components/ui/GlassPanel';
import SectionHeader from '../components/ui/SectionHeader';
import UploadDropzone from '../components/scanner/UploadDropzone';
import ScanProgress from '../components/ui/ScanProgress';
import RiskBadge from '../components/ui/RiskBadge';

export default function ScannerPage() {
  const navigate = useNavigate();
  const { runDemoScan, addToast } = usePrivacy();

  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [inputText, setInputText] = useState('');
  const [inputError, setInputError] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scanStage, setScanStage] = useState('Initializing in-browser scanner...');
  const [completedScan, setCompletedScan] = useState(null);

  useEffect(() => {
    if (!isScanning) return undefined;
    const stages = [
      { pct: 24, label: 'Inspecting document metadata in browser memory...' },
      { pct: 55, label: 'Sweeping cyan scanner beam across PII signatures...' },
      { pct: 84, label: 'Scoring sensitivity classes & preparing offset redaction map...' },
      { pct: 100, label: 'Finalizing ephemeral session report...' },
    ];
    let step = 0;
    setProgress(15);
    setScanStage(stages[0].label);

    const timer = setInterval(() => {
      if (step < stages.length) {
        setProgress(stages[step].pct);
        setScanStage(stages[step].label);
        step += 1;
      }
    }, 240);

    return () => clearInterval(timer);
  }, [isScanning]);

  const handleFileSelect = async (file, err) => {
    setFileError(err);
    setInputError('');
    setCompletedScan(null);
    if (!file) {
      setSelectedFile(null);
      return;
    }

    const ext = getFileExtension(file.name);
    if (ext === 'txt' || ext === 'csv') {
      try {
        const content = await file.text();
        if (containsBinaryNullBytes(content)) {
          setSelectedFile(null);
          setInputText('');
          setFileError(
            'Rejected binary data disguised as TXT/CSV. Please select a valid plain-text file.'
          );
          return;
        }
        if (!content.trim()) {
          setSelectedFile(null);
          setInputText('');
          setFileError('Selected TXT/CSV file appears empty. Please select a non-empty file.');
          return;
        }
        const bounded =
          content.length > MAX_TEXT_LENGTH ? content.slice(0, MAX_TEXT_LENGTH) : content;
        setSelectedFile(file);
        setInputText(bounded);
        if (content.length > MAX_TEXT_LENGTH) {
          addToast({
            title: 'Input Truncated for Safety',
            message: `Content truncated to ${MAX_TEXT_LENGTH.toLocaleString()} characters.`,
            type: 'warning',
          });
        }
      } catch {
        setSelectedFile(null);
        setInputText('');
        setFileError('Unable to read plain-text contents from the selected file.');
        return;
      }
    } else {
      setSelectedFile(file);
      setInputText('');
    }

    addToast({
      title: 'File Staged in Memory',
      message: `${file.name} is ready for zero-persistence in-browser scanning.`,
      type: 'info',
    });
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setFileError('');
  };

  const handleLoadPreset = (preset) => {
    setSelectedFile(null);
    setFileError('');
    setInputText(preset.text);
    setInputError('');
    setCompletedScan(null);
    addToast({
      title: 'Sample Text Loaded',
      message: `Loaded "${preset.label}" sample snippet into memory.`,
      type: 'info',
    });
  };

  const handleScan = async () => {
    setInputError('');
    if (!selectedFile && !inputText.trim()) {
      setInputError(
        'Please upload a supported file (PDF, DOCX, TXT, CSV) or paste text before scanning.'
      );
      return;
    }

    setCompletedScan(null);
    setIsScanning(true);

    setTimeout(async () => {
      try {
        const result = await runDemoScan({
          file: selectedFile,
          text: inputText,
        });
        setCompletedScan(result);
      } catch (err) {
        const message = err?.message || 'Unable to scan the provided input.';
        if (selectedFile) {
          setFileError(message);
        } else {
          setInputError(message);
        }
        addToast({
          title: 'Scan Rejected',
          message,
          type: 'warning',
        });
      } finally {
        setIsScanning(false);
      }
    }, 850);
  };

  const handleResetForm = () => {
    setSelectedFile(null);
    setInputText('');
    setFileError('');
    setInputError('');
    setCompletedScan(null);
  };

  const handleTextChange = (e) => {
    const val = e.target.value;
    if (val.length > MAX_TEXT_LENGTH) {
      setInputText(val.slice(0, MAX_TEXT_LENGTH));
      setInputError(
        `Input exceeded ${MAX_TEXT_LENGTH.toLocaleString()} characters and was safely truncated.`
      );
      return;
    }
    setInputText(val);
    if (inputError) setInputError('');
  };

  const statusLabel = isScanning
    ? 'Scanning'
    : completedScan
      ? 'Completed'
      : selectedFile
        ? 'File Selected'
        : inputText.trim()
          ? 'Text Ready'
          : 'Standby';

  const completedCategories = completedScan
    ? [...new Set(completedScan.detections.map((d) => d.categoryId))]
    : [];

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Scanner Bay • Zero-Persistence In-Browser Engine"
        title="Spatial Privacy Scanner"
        description="Stage local files or paste text for deterministic 8-category PII analysis inside browser memory. TXT/CSV and pasted text run real client-side detection; binary PDF/DOCX render safe demo previews."
        actions={
          <div className="inline-flex items-center gap-2 rounded-full border border-spatial-cyan/35 bg-spatial-panel px-3.5 py-1.5 font-mono text-[11px] font-semibold text-spatial-cyan">
            <span className="h-2 w-2 rounded-full bg-spatial-cyan shadow-[0_0_8px_#55D6E8]" />
            <span>STATUS: {statusLabel.toUpperCase()}</span>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Dropzone & Text Terminal */}
        <GlassPanel variant="strong" hud className="spatial-enter space-y-5 lg:col-span-7">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-spatial-cyan">
              01 &bull; Document Ingestion Bay
            </p>
            <h2 className="mt-1 text-base font-bold text-spatial-text">
              Upload Document or Paste Sensitive Text
            </h2>
          </div>

          <UploadDropzone
            selectedFile={selectedFile}
            onFileSelect={handleFileSelect}
            onClearFile={handleClearFile}
            error={fileError}
          />

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="scanner-textarea" className="text-xs font-semibold text-spatial-text">
                Direct Text Buffer
              </label>
              <span className="font-mono text-[11px] text-spatial-muted">
                {inputText.length.toLocaleString()} / {MAX_TEXT_LENGTH.toLocaleString()} chars
              </span>
            </div>
            <textarea
              id="scanner-textarea"
              rows={8}
              value={inputText}
              onChange={handleTextChange}
              placeholder="Paste KYC records, customer spreadsheets, email threads, Aadhaar/PAN, or bank details to analyze in memory..."
              className="w-full rounded-2xl border border-spatial-border bg-spatial-bg/90 p-4 font-mono text-xs leading-relaxed text-spatial-text placeholder:text-spatial-muted/65 focus:border-spatial-cyan focus:outline-none focus:ring-2 focus:ring-spatial-cyan/40"
            />
            {inputError && (
              <p
                role="alert"
                className="flex items-center gap-1.5 text-xs font-medium text-spatial-danger"
              >
                <FileWarning className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{inputError}</span>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handleResetForm}
              className="inline-flex items-center gap-1.5 rounded-full border border-spatial-border bg-spatial-elevated px-4 py-2 text-xs font-semibold text-spatial-muted transition hover:border-spatial-cyan/50 hover:text-spatial-text focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
            >
              <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Input</span>
            </button>

            <button
              type="button"
              onClick={handleScan}
              disabled={isScanning}
              className="inline-flex items-center gap-2 rounded-full bg-spatial-cyan px-6 py-2.5 text-xs font-bold text-spatial-onAccent shadow-cyanGlow transition hover:brightness-110 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
            >
              <ScanSearch className="h-4 w-4" aria-hidden="true" />
              <span>{isScanning ? 'Scanning in Memory...' : 'Run Privacy Scan'}</span>
            </button>
          </div>
        </GlassPanel>

        {/* Right: Quick Sample Presets, Telemetry Status & Results Card */}
        <div className="space-y-5 lg:col-span-5">
          <GlassPanel className="spatial-enter space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-spatial-cyan" aria-hidden="true" />
              <h2 className="text-sm font-bold text-spatial-text">Synthetic Test Presets</h2>
            </div>
            <p className="text-xs text-spatial-muted">
              Load sanitized synthetic scenarios covering KYC, HR, and Financial documents.
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
              {SAMPLE_SCAN_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleLoadPreset(preset)}
                  className="flex items-center justify-between gap-2 rounded-xl border border-spatial-border bg-spatial-bg/70 px-3.5 py-2.5 text-left transition hover:border-spatial-cyan/55 hover:bg-spatial-elevated focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-spatial-text">
                      {preset.label}
                    </p>
                    <p className="truncate text-[11px] text-spatial-muted">{preset.description}</p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-spatial-cyan" aria-hidden="true" />
                </button>
              ))}
            </div>
          </GlassPanel>

          <GlassPanel className="spatial-enter space-y-2.5">
            <div className="flex items-center gap-2 text-spatial-cyan">
              <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
              <h3 className="text-xs font-bold uppercase tracking-wider">
                Local Processing Guarantees
              </h3>
            </div>
            <ul className="space-y-1.5 text-xs text-spatial-muted">
              <li>&bull; 100% browser RAM execution; zero network upload or remote API calls.</li>
              <li>&bull; Max file size 5 MB; max text buffer 100,000 characters.</li>
              <li>&bull; PDF &amp; DOCX generate safe structural previews without binary execution.</li>
            </ul>
          </GlassPanel>

          {isScanning && <ScanProgress progress={progress} stage={scanStage} />}

          {completedScan && !isScanning && (
            <GlassPanel variant="strong" hud className="space-y-4 border-spatial-cyan/45">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-spatial-safe" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-bold text-spatial-text">
                      {completedScan.documentName}
                    </p>
                    <p className="font-mono text-[11px] text-spatial-muted">
                      {completedScan.fileType} &bull; {completedScan.fileSize}
                    </p>
                  </div>
                </div>
                <RiskBadge level={completedScan.riskLevel} />
              </div>

              <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
                <div className="rounded-xl border border-spatial-border bg-spatial-bg/75 p-3">
                  <p className="text-[10px] uppercase text-spatial-muted">Flagged Entities</p>
                  <p className="mt-1 text-xl font-bold text-spatial-text">
                    {completedScan.piiCount}
                  </p>
                </div>
                <div className="rounded-xl border border-spatial-border bg-spatial-bg/75 p-3">
                  <p className="text-[10px] uppercase text-spatial-muted">Risk Index</p>
                  <p className="mt-1 text-xl font-bold text-spatial-cyan">
                    {completedScan.riskScore}/100
                  </p>
                </div>
              </div>

              {completedCategories.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {completedCategories.map((catId) => {
                    const meta = getCategoryMeta(catId);
                    return (
                      <span
                        key={catId}
                        className="rounded-full border border-spatial-cyan/30 bg-spatial-cyan/10 px-2.5 py-0.5 text-[10px] font-semibold text-spatial-cyan"
                      >
                        {meta.label}
                      </span>
                    );
                  })}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/results')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-spatial-border bg-spatial-elevated py-2 text-xs font-semibold text-spatial-text transition hover:border-spatial-cyan/50 hover:text-spatial-cyan"
                >
                  <Radar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>View Results</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/redaction')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-spatial-cyan py-2 text-xs font-bold text-spatial-onAccent shadow-cyanGlow transition hover:brightness-110"
                >
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Redact Now</span>
                </button>
              </div>
            </GlassPanel>
          )}
        </div>
      </div>
    </div>
  );
}
