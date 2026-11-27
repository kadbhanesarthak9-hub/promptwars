import React from 'react';
import { FileSearch } from 'lucide-react';
import GlassPanel from './GlassPanel';

export default function EmptyState({
  icon: Icon = FileSearch,
  title = 'No session data available',
  description = 'Run an in-browser scan or reset sample records to populate this intelligence view.',
  action,
  className = '',
}) {
  return (
    <GlassPanel
      variant="subtle"
      hudAccent
      className={`flex flex-col items-center justify-center py-12 text-center ${className}`}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-spatial-cyan/30 bg-spatial-cyan/10 text-spatial-cyan shadow-sm">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-base font-bold text-spatial-text">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-spatial-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </GlassPanel>
  );
}
