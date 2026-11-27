import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  History as HistoryIcon,
  Search,
  Trash2,
} from 'lucide-react';
import { usePrivacy } from '../context/PrivacyContext';
import GlassPanel from '../components/ui/GlassPanel';
import SectionHeader from '../components/ui/SectionHeader';
import RiskBadge from '../components/ui/RiskBadge';
import EmptyState from '../components/ui/EmptyState';
import ConfirmationDialog from '../components/ui/ConfirmationDialog';

const PAGE_SIZE = 6;

export default function HistoryPage() {
  const navigate = useNavigate();
  const { scans, setActiveScanId, deleteScan, purgeSessionMemory, resetDemoData } = usePrivacy();

  const [query, setQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [wipeOpen, setWipeOpen] = useState(false);

  const filteredScans = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scans.filter((scan) => {
      const matchesQuery =
        !q ||
        scan.documentName.toLowerCase().includes(q) ||
        scan.fileType.toLowerCase().includes(q);
      const matchesRisk = riskFilter === 'All' || scan.riskLevel === riskFilter;
      const matchesStatus = statusFilter === 'All' || scan.status === statusFilter;
      return matchesQuery && matchesRisk && matchesStatus;
    });
  }, [scans, query, riskFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredScans.length / PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [query, riskFilter, statusFilter]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const pagedScans = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredScans.slice(start, start + PAGE_SIZE);
  }, [filteredScans, page]);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Session Audit Trail • Ephemeral In-Memory Records"
        title="Scan History"
        description="Search, filter, inspect, redact, or clear scan records created during this temporary browser session."
        actions={
          scans.length > 0 && (
            <button
              type="button"
              onClick={() => setWipeOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-spatial-danger/45 bg-spatial-danger/10 px-4 py-2 text-xs font-semibold text-spatial-danger transition hover:bg-spatial-danger/20"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Wipe All Memory</span>
            </button>
          )
        }
      />

      {/* Search & Filters */}
      <GlassPanel className="spatial-enter flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-spatial-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by document name or type..."
            aria-label="Search scan history"
            className="w-full rounded-full border border-spatial-border bg-spatial-bg py-2 pl-10 pr-4 text-xs text-spatial-text placeholder:text-spatial-muted focus:border-spatial-cyan focus:outline-none focus:ring-2 focus:ring-spatial-cyan/40"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by risk level"
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="rounded-full border border-spatial-border bg-spatial-bg px-3.5 py-2 text-xs font-semibold text-spatial-text focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
          >
            {['All', 'High', 'Medium', 'Low'].map((lvl) => (
              <option key={lvl} value={lvl}>
                Risk: {lvl}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by scan status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-full border border-spatial-border bg-spatial-bg px-3.5 py-2 text-xs font-semibold text-spatial-text focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
          >
            {['All', 'Action Required', 'Redacted', 'Protected'].map((st) => (
              <option key={st} value={st}>
                Status: {st}
              </option>
            ))}
          </select>
        </div>
      </GlassPanel>

      {scans.length === 0 ? (
        <EmptyState
          icon={HistoryIcon}
          title="No Scan History in Session"
          description="Session history starts fresh on each tab load and clears automatically on wipe or close."
          action={
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/scanner')}
                className="rounded-full bg-spatial-cyan px-5 py-2 text-xs font-bold text-spatial-onAccent shadow-cyanGlow"
              >
                Run New Scan
              </button>
              <button
                type="button"
                onClick={resetDemoData}
                className="rounded-full border border-spatial-border bg-spatial-elevated px-4 py-2 text-xs font-semibold text-spatial-text"
              >
                Restore Demo Samples
              </button>
            </div>
          }
        />
      ) : filteredScans.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No Matching Records"
          description="No session scans match your current search query or filter criteria."
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setRiskFilter('All');
                setStatusFilter('All');
              }}
              className="rounded-full border border-spatial-cyan/50 bg-spatial-cyan/15 px-4 py-2 text-xs font-semibold text-spatial-cyan"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <GlassPanel variant="strong" hud className="spatial-enter space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-spatial-border/80 font-mono text-[10px] uppercase tracking-wider text-spatial-muted">
                  <th className="py-3 pr-4">Document</th>
                  <th className="px-3 py-3">Format</th>
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3">PII Matches</th>
                  <th className="px-3 py-3">Risk</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="py-3 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-spatial-border/50">
                {pagedScans.map((scan) => (
                  <tr key={scan.id} className="transition hover:bg-spatial-elevated/40">
                    <td className="py-3 pr-4 font-semibold text-spatial-text">
                      <span className="block max-w-[220px] truncate">{scan.documentName}</span>
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-spatial-muted">
                      {scan.fileType} &bull; {scan.fileSize}
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-spatial-muted">
                      {scan.scanDate}
                    </td>
                    <td className="px-3 py-3 font-mono font-bold text-spatial-cyan">
                      {scan.piiCount}
                    </td>
                    <td className="px-3 py-3">
                      <RiskBadge level={scan.riskLevel} />
                    </td>
                    <td className="px-3 py-3">
                      <span className="rounded-full border border-spatial-border bg-spatial-bg px-2.5 py-0.5 font-mono text-[10px] font-semibold text-spatial-text">
                        {scan.status}
                      </span>
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveScanId(scan.id);
                            navigate('/results');
                          }}
                          title="Inspect detection results"
                          className="rounded-lg border border-spatial-border bg-spatial-elevated p-1.5 text-spatial-text hover:border-spatial-cyan/50 hover:text-spatial-cyan"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveScanId(scan.id);
                            navigate('/redaction');
                          }}
                          title="Open in Redaction Studio"
                          className="rounded-lg border border-spatial-cyan/35 bg-spatial-cyan/15 p-1.5 text-spatial-cyan hover:bg-spatial-cyan/25"
                        >
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteScan(scan.id)}
                          title="Delete record from memory"
                          className="rounded-lg border border-spatial-danger/35 bg-spatial-danger/10 p-1.5 text-spatial-danger hover:bg-spatial-danger/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-spatial-border/70 pt-3 text-xs text-spatial-muted">
            <span className="font-mono text-[11px]">
              Showing {pagedScans.length} of {filteredScans.length} records &bull; Page {page} of{' '}
              {totalPages}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Previous history page"
                className="inline-flex items-center rounded-lg border border-spatial-border bg-spatial-elevated p-1.5 text-spatial-text disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Next history page"
                className="inline-flex items-center rounded-lg border border-spatial-border bg-spatial-elevated p-1.5 text-spatial-text disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </GlassPanel>
      )}

      <ConfirmationDialog
        open={wipeOpen}
        title="Wipe All Scan History?"
        description="Clears all scanned documents and history entries from temporary browser RAM immediately."
        confirmLabel="Wipe History Now"
        onCancel={() => setWipeOpen(false)}
        onConfirm={() => {
          purgeSessionMemory();
          setWipeOpen(false);
        }}
      />
    </div>
  );
}
