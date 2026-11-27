import { PII_CATEGORIES, SAMPLE_SCAN_PRESETS } from '../data/mockPrivacyData.js';

export const ALLOWED_EXTENSIONS = ['pdf', 'docx', 'txt', 'csv'];
export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB client-side safety cap
export const MAX_TEXT_LENGTH = 100_000; // 100k chars cap to guard against UI/ReDoS exhaustion

export function getFileExtension(fileName = '') {
  const parts = String(fileName).split('.');
  return parts.length > 1 ? parts.pop().toLowerCase() : '';
}

export function formatFileSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function sanitizeDownloadFilename(fileName = 'document') {
  const base = String(fileName).replace(/\.[^/.]+$/, '');
  const clean = base
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/\.{2,}/g, '_')
    .replace(/_+/g, '_')
    .replace(/^[._-]+|[._-]+$/g, '');
  return clean || 'protected_document';
}

export function containsBinaryNullBytes(text = '') {
  return /\u0000/.test(text);
}

export function getCategoryMeta(categoryId) {
  return (
    PII_CATEGORIES.find((c) => c.id === categoryId) || {
      id: categoryId,
      label: 'Sensitive Attribute',
      placeholder: '[REDACTED]',
      severity: 'Medium',
      color: '#38BDF8',
      bgClass: 'bg-sky-400/15 text-sky-200 border-sky-400/30',
      darkBgClass: 'bg-sky-400/15 text-sky-200 border-sky-400/30',
    }
  );
}

export function getPlaceholderForCategory(categoryId, redactionStyle = 'bracketed', originalValue = '') {
  const meta = getCategoryMeta(categoryId);
  if (redactionStyle === 'masked') {
    const cleanLen = Math.max(4, Math.min(14, originalValue.length || 8));
    return '•'.repeat(cleanLen);
  }
  if (redactionStyle === 'hashed') {
    let hash = 0;
    for (let i = 0; i < originalValue.length; i += 1) {
      hash = (hash * 31 + originalValue.charCodeAt(i)) >>> 0;
    }
    return `[SHIELD-${categoryId.toUpperCase()}-${hash.toString(16).slice(0, 4).toUpperCase()}]`;
  }
  return meta.placeholder;
}

function intervalsOverlap(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

/**
 * Frontend-only deterministic PII pattern detector.
 * Uses context-aware labeled rules first, prevents overlapping spans,
 * and records exact [start, end) character offsets for highlighting & redaction.
 */
export function detectMockPIIFromText(rawText, enabledCategories = {}) {
  if (!rawText || !rawText.trim()) return [];
  const text = rawText.length > MAX_TEXT_LENGTH ? rawText.slice(0, MAX_TEXT_LENGTH) : rawText;

  const rules = [
    {
      categoryId: 'email',
      regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
      confidence: 99,
    },
    {
      categoryId: 'bank_account',
      regex:
        /(?:Bank[ \t]+Account(?:[ \t]+Details|[ \t]+No\.?|[ \t]+Number)?|(?:Bank[ \t]+)?Account(?:[ \t]+No\.?|[ \t]+Number)?|Bank[ \t]+A\/C|Bank[ \t]+Details|Bank)[ \t]*:[ \t]*((?:[A-Za-z]+[ \t]*(?:Bank)?[ \t]*A\/C[ \t]*)?\d(?:[ \t-]?\d){8,17}(?:[ \t]*\(IFSC:[ \t]*[A-Z]{4}0[A-Z0-9]{6}\))?)/gi,
      captureGroup: 1,
      confidence: 97,
    },
    {
      categoryId: 'bank_account',
      regex:
        /(?:(?:HDFC|ICICI|SBI|Axis|Kotak)[ \t]*(?:Bank)?[ \t]*A\/C[ \t]*\d{9,18}(?:[ \t]*\(IFSC:[ \t]*[A-Z]{4}0[A-Z0-9]{6}\))?|\bIFSC:[ \t]*[A-Z]{4}0[A-Z0-9]{6}\b|\bA\/C[ \t]*(?:No\.?|Number)?[ \t]*:?[ \t]*\d{9,18}\b)/gi,
      confidence: 95,
    },
    {
      categoryId: 'pan',
      regex: /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g,
      confidence: 98,
    },
    {
      categoryId: 'aadhaar',
      regex: /(?<!\d)\d{4}[ \t-]?\d{4}[ \t-]?\d{4}(?!\d)/g,
      confidence: 97,
    },
    {
      categoryId: 'dob',
      regex: /\b(?:0?[1-9]|[12][0-9]|3[01])[\/\-](?:0?[1-9]|1[0-2])[\/\-](?:19|20)\d{2}\b/g,
      confidence: 96,
    },
    {
      categoryId: 'phone',
      regex: /(?<!\d)(?:\+?\d{1,3}[ \t-]?)?(?:\(?\d{2,5}\)?[ \t-]?)?\d{4,5}[ \t-]?\d{4,5}(?!\d)/g,
      confidence: 94,
    },
    {
      categoryId: 'address',
      regex:
        /(?:(?:Residential|Home|Permanent|Current|Mailing|Correspondence|Registered)[ \t]+)?(?:Address|Office)[ \t]*:[ \t]*([^\r\n]+?)(?=[ \t]*(?:$|\r|\n|\b(?:Email(?:[ \t]+Address)?|Primary[ \t]+Email|Phone(?:[ \t]+Number)?|Contact[ \t]+Phone|DOB|Date[ \t]+of[ \t]+Birth|PAN(?:[ \t]+Number)?|Aadhaar(?:[ \t]+Number)?|Bank(?:[ \t]+Account)?(?:[ \t]+Details)?|Full[ \t]+Name|Customer(?:[ \t]+Name)?|Employee[ \t]+Name)[ \t]*:))/gi,
      captureGroup: 1,
      confidence: 93,
    },
    {
      categoryId: 'address',
      regex: /(?:(?:Flat|Apt|Suite|Plot|House)?[ \t]*\d+[A-Za-z]?,?[ \t]+[A-Za-z0-9 \t,.-]{8,65}\b\d{5,6}\b)/g,
      confidence: 91,
    },
    {
      categoryId: 'full_name',
      regex:
        /(?:(?:Applicant(?:[ \t]+Full)?[ \t]+Name|Employee[ \t]+Name|Customer[ \t]+Name|Client[ \t]+Name|Full[ \t]+Name|Customer|Signatory|Lead[ \t]+Auditor|Applicant|Name)[ \t]*:[ \t]*)([A-Z][a-z]+(?:[-'’][A-Z]?[a-z]+)*(?:[ \t]+(?![A-Za-z]+[ \t]*:)[A-Z][a-z]+(?:[-'’][A-Z]?[a-z]+)*){1,2})/g,
      captureGroup: 1,
      confidence: 93,
    },
  ];

  const found = [];
  const occupiedSpans = [];

  rules.forEach(({ categoryId, regex, captureGroup, confidence }) => {
    if (enabledCategories[categoryId] === false) return;
    const matches = text.matchAll(regex);
    for (const match of matches) {
      const fullMatch = match[0];
      const rawValue = captureGroup ? match[captureGroup] : fullMatch;
      if (!rawValue) continue;

      const trimmed = rawValue.trim();
      if (!trimmed || trimmed.length < 4) continue;

      const groupOffset = captureGroup ? fullMatch.indexOf(rawValue) : 0;
      if (groupOffset < 0) continue;
      const leadingTrim = rawValue.length - rawValue.trimStart().length;
      const start = match.index + groupOffset + leadingTrim;
      const end = start + trimmed.length;

      if (categoryId === 'phone') {
        const digitsOnly = trimmed.replace(/\D/g, '');
        if (digitsOnly.length < 10 || digitsOnly.length > 13) continue;
        if (/^\d{4}[ \t-]?\d{4}[ \t-]?\d{4}$/.test(trimmed)) continue;
        const prefixContext = text.slice(Math.max(0, start - 40), start);
        if (
          /(?:Invoice|Order|Ticket|Tracking|Reference|Ref|Account|A\/C|Pin|Postal|Zip|Code|Port|Version|ID)[ \t]*(?:No\.?|Number|Code|ID)?[ \t]*[:#]?[ \t]*$/i.test(
            prefixContext
          )
        ) {
          continue;
        }
      }

      const overlaps = occupiedSpans.some((span) => intervalsOverlap(start, end, span.start, span.end));
      if (overlaps) continue;

      occupiedSpans.push({ start, end });
      found.push({
        id: `det-${start}-${end}-${categoryId}`,
        categoryId,
        value: trimmed,
        start,
        end,
        confidence,
        selected: true,
      });
    }
  });

  return found.sort((a, b) => a.start - b.start);
}

export function computeRiskSummary(detections = []) {
  if (!detections.length) {
    return { riskScore: 8, riskLevel: 'Low' };
  }
  const weights = {
    aadhaar: 22,
    pan: 20,
    bank_account: 22,
    address: 14,
    phone: 10,
    email: 9,
    full_name: 8,
    dob: 6,
  };
  const totalWeight = detections.reduce((sum, item) => sum + (weights[item.categoryId] || 10), 0);
  const riskScore = Math.min(98, Math.max(14, Math.round(18 + totalWeight * 0.72)));
  let riskLevel = 'Low';
  if (riskScore >= 70) riskLevel = 'High';
  else if (riskScore >= 38) riskLevel = 'Medium';
  return { riskScore, riskLevel };
}

function resolveDetectionSpans(sourceText = '', detections = []) {
  if (!sourceText || !detections.length) return [];

  const resolved = [];
  const occupied = [];

  detections.forEach((d) => {
    if (
      typeof d.start === 'number' &&
      typeof d.end === 'number' &&
      d.start >= 0 &&
      d.end <= sourceText.length &&
      d.start < d.end &&
      sourceText.slice(d.start, d.end) === d.value
    ) {
      const overlaps = occupied.some((s) => intervalsOverlap(d.start, d.end, s.start, s.end));
      if (!overlaps) {
        occupied.push({ start: d.start, end: d.end });
        resolved.push({ detection: d, start: d.start, end: d.end });
      }
    }
  });

  const legacy = detections
    .filter(
      (d) =>
        d.value &&
        !(
          typeof d.start === 'number' &&
          typeof d.end === 'number' &&
          sourceText.slice(d.start, d.end) === d.value
        )
    )
    .slice()
    .sort((a, b) => b.value.length - a.value.length);

  legacy.forEach((d) => {
    let searchFrom = 0;
    while (searchFrom < sourceText.length) {
      const idx = sourceText.indexOf(d.value, searchFrom);
      if (idx === -1) break;
      const start = idx;
      const end = idx + d.value.length;
      const overlaps = occupied.some((s) => intervalsOverlap(start, end, s.start, s.end));
      if (!overlaps) {
        occupied.push({ start, end });
        resolved.push({ detection: d, start, end });
      }
      searchFrom = end;
    }
  });

  return resolved.sort((a, b) => a.start - b.start);
}

export function buildRedactedText(sourceText = '', detections = [], redactionStyle = 'bracketed') {
  if (!sourceText) return '';
  const selectedDetections = detections.filter((d) => d.selected);
  const spans = resolveDetectionSpans(sourceText, selectedDetections);
  if (!spans.length) return sourceText;

  let result = '';
  let cursor = 0;

  spans.forEach(({ detection, start, end }) => {
    if (start > cursor) {
      result += sourceText.slice(cursor, start);
    }
    result += getPlaceholderForCategory(detection.categoryId, redactionStyle, detection.value);
    cursor = end;
  });

  if (cursor < sourceText.length) {
    result += sourceText.slice(cursor);
  }

  return result;
}

export function getHighlightSegments(sourceText = '', detections = []) {
  if (!sourceText) return [{ text: '', isMatch: false }];
  const spans = resolveDetectionSpans(sourceText, detections);
  if (!spans.length) {
    return [{ text: sourceText, isMatch: false }];
  }

  const segments = [];
  let cursor = 0;

  spans.forEach(({ detection, start, end }) => {
    if (start > cursor) {
      segments.push({ text: sourceText.slice(cursor, start), isMatch: false });
    }
    segments.push({
      text: sourceText.slice(start, end),
      isMatch: true,
      detection,
      start,
      end,
    });
    cursor = end;
  });

  if (cursor < sourceText.length) {
    segments.push({ text: sourceText.slice(cursor), isMatch: false });
  }

  return segments;
}

export function simulateBinaryFileScan(file) {
  const ext = getFileExtension(file.name).toUpperCase();
  const preset = ext === 'PDF' ? SAMPLE_SCAN_PRESETS[0] : SAMPLE_SCAN_PRESETS[1];
  return {
    sourceText: `[FRONTEND DEMO PREVIEW FOR ${file.name}]\nNote: Binary ${ext} parsing is intentionally disabled in strict frontend-only mode to eliminate browser binary parser attack surface. Displaying illustrative sample text below.\n\n${preset.text}`,
    isSimulatedBinary: true,
  };
}
