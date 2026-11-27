import React from 'react';
import { getCategoryMeta, getHighlightSegments } from '../../utils/piiUtils';

export default function PIIHighlight({ text, detections = [], onSelectDetection }) {
  const segments = getHighlightSegments(text, detections);

  return (
    <div className="whitespace-pre-wrap break-words font-mono text-[13px] leading-7 text-spatial-text">
      {segments.map((seg, idx) => {
        if (!seg.isMatch) {
          return <span key={`seg-${idx}`}>{seg.text}</span>;
        }
        const meta = getCategoryMeta(seg.detection.categoryId || seg.detection.category);
        const isSelected = seg.detection.selected;

        return (
          <button
            key={`seg-${idx}`}
            type="button"
            onClick={() => onSelectDetection?.(seg.detection.id)}
            title={`${meta.label} (${seg.detection.confidence}% demo confidence) — Click to toggle redaction`}
            className={`mx-0.5 inline-flex items-center gap-1 rounded-lg border px-1.5 py-0.5 text-left font-mono text-[12px] font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-spatial-cyan ${
              isSelected
                ? 'border-spatial-cyan/55 bg-spatial-cyan/20 text-spatial-text shadow-cyanGlow'
                : 'border-dashed border-spatial-border bg-spatial-elevated/70 text-spatial-muted opacity-75'
            }`}
          >
            <span>{seg.text}</span>
            <span className="rounded bg-spatial-bg/80 px-1 py-0 text-[9px] font-bold uppercase tracking-wider text-spatial-cyan">
              {meta.label.split(' ')[0]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
