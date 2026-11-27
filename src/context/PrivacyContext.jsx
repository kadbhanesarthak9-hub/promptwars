import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  INITIAL_SCAN_HISTORY,
  PII_CATEGORIES,
  SECURITY_ACTIVITY_TIMELINE,
} from '../data/mockPrivacyData';
import {
  computeRiskSummary,
  containsBinaryNullBytes,
  detectMockPIIFromText,
  formatFileSize,
  getFileExtension,
  MAX_TEXT_LENGTH,
  simulateBinaryFileScan,
} from '../utils/piiUtils';

const LEGACY_STORAGE_KEYS = [
  'privacy_shield_scans_v1',
  'privacy_shield_settings_v1',
  'privacy_shield_active_scan_v1',
  'privacy_shield_activity_v1',
];

export const THEME_STORAGE_KEY = 'privacy_shield_theme_v1';

function readInitialTheme() {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS.theme;
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'graphite' || stored === 'ice') {
      return stored;
    }
  } catch {
    // Ignore storage access errors in restricted browser contexts
  }
  return DEFAULT_SETTINGS.theme;
}

if (typeof document !== 'undefined') {
  document.documentElement.setAttribute('data-theme', readInitialTheme());
}

const PrivacyContext = createContext(null);

export function PrivacyProvider({ children }) {
  // Strictly ephemeral in-memory state — zero persistent scan/PII storage (only theme preference stored)
  const [scans, setScans] = useState(() => INITIAL_SCAN_HISTORY);
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    theme: readInitialTheme(),
  }));
  const [activeScanId, setActiveScanId] = useState(() => INITIAL_SCAN_HISTORY[0].id);
  const [activityLog, setActivityLog] = useState(() => SECURITY_ACTIVITY_TIMELINE);
  const [toasts, setToasts] = useState([]);

  // Scrub any legacy keys from prior versions and clear sensitive memory on unload/refresh
  useEffect(() => {
    try {
      LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    } catch {
      // Ignore storage access errors in restricted browser contexts
    }

    const purgeSensitiveState = () => {
      setScans([]);
      setActiveScanId(null);
      setActivityLog([]);
    };

    window.addEventListener('beforeunload', purgeSensitiveState);
    window.addEventListener('pagehide', purgeSensitiveState);
    return () => {
      window.removeEventListener('beforeunload', purgeSensitiveState);
      window.removeEventListener('pagehide', purgeSensitiveState);
    };
  }, []);

  useEffect(() => {
    const normalizedTheme =
      settings.theme === 'light' ? 'light' : settings.theme === 'ice' ? 'ice' : 'graphite';
    document.documentElement.setAttribute('data-theme', normalizedTheme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, normalizedTheme);
    } catch {
      // Ignore storage access errors in restricted browser contexts
    }
  }, [settings.theme]);

  const toggleTheme = () => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'graphite' : 'light',
    }));
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const addToast = ({ title, message, type = 'info' }) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, message, type }]);
    setTimeout(() => {
      dismissToast(id);
    }, 4200);
  };

  const activeScan = useMemo(
    () => scans.find((s) => s.id === activeScanId) || scans[0] || null,
    [scans, activeScanId]
  );

  const runDemoScan = async ({ file, text }) => {
    let sourceText = typeof text === 'string' ? text.trim() : '';
    let documentName = 'Pasted_Text_Snippet.txt';
    let fileType = 'TEXT';
    let fileSize = `${Math.max(1, Math.ceil(sourceText.length / 1024))} KB`;
    let isSimulatedBinary = false;

    if (file) {
      const ext = getFileExtension(file.name);
      documentName = file.name;
      fileType = ext.toUpperCase() || 'FILE';
      fileSize = formatFileSize(file.size);

      if (ext === 'txt' || ext === 'csv') {
        if (!sourceText) {
          sourceText = (await file.text()).trim();
        }
        if (containsBinaryNullBytes(sourceText)) {
          throw new Error(
            'Selected TXT/CSV file appears to contain binary content and was rejected.'
          );
        }
        if (!sourceText) {
          throw new Error('Selected TXT/CSV file contains no readable plain text.');
        }
      } else {
        const sim = simulateBinaryFileScan(file);
        sourceText = sim.sourceText;
        isSimulatedBinary = true;
      }
    }

    if (sourceText.length > MAX_TEXT_LENGTH) {
      sourceText = sourceText.slice(0, MAX_TEXT_LENGTH);
    }

    const detections = detectMockPIIFromText(sourceText, settings.enabledCategories);
    const { riskScore, riskLevel } = computeRiskSummary(detections);

    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(
      2,
      '0'
    )}`;

    const newScan = {
      id: `scan-${Date.now()}`,
      documentName,
      fileType,
      fileSize,
      scanDate: formattedDate,
      piiCount: detections.length,
      riskScore,
      riskLevel,
      status: detections.length > 0 ? 'Action Required' : 'Protected',
      isDemoSample: isSimulatedBinary,
      isSimulatedBinary,
      processingMode: 'in-browser',
      sourceText,
      detections,
    };

    setScans((prev) => [newScan, ...prev]);
    setActiveScanId(newScan.id);
    setActivityLog((prev) => [
      {
        id: `act-${Date.now()}`,
        title: `Session scan completed: ${documentName}`,
        detail: `${detections.length} PII attribute${detections.length === 1 ? '' : 's'} detected in browser memory (${riskLevel} risk).`,
        time: 'Just now',
        risk: riskLevel,
      },
      ...prev.slice(0, 5),
    ]);

    if (settings.notifications.highRiskAlerts && riskLevel === 'High') {
      addToast({
        title: 'High-Risk PII Flagged (Session Only)',
        message: `${documentName} scored ${riskScore}/100 with ${detections.length} sensitive items.`,
        type: 'warning',
      });
    } else {
      addToast({
        title: 'In-Browser Scan Complete',
        message: `Found ${detections.length} PII match${detections.length === 1 ? '' : 'es'} in ${documentName}.`,
        type: 'success',
      });
    }

    return newScan;
  };

  const toggleDetectionSelection = (scanId, detectionId) => {
    setScans((prev) =>
      prev.map((scan) => {
        if (scan.id !== scanId) return scan;
        return {
          ...scan,
          detections: scan.detections.map((d) =>
            d.id === detectionId ? { ...d, selected: !d.selected } : d
          ),
        };
      })
    );
  };

  const setCategorySelectionForScan = (scanId, categoryId, selected) => {
    setScans((prev) =>
      prev.map((scan) => {
        if (scan.id !== scanId) return scan;
        return {
          ...scan,
          detections: scan.detections.map((d) =>
            d.categoryId === categoryId ? { ...d, selected } : d
          ),
        };
      })
    );
  };

  const selectAllDetectionsForScan = (scanId, selected) => {
    setScans((prev) =>
      prev.map((scan) => {
        if (scan.id !== scanId) return scan;
        return {
          ...scan,
          detections: scan.detections.map((d) => ({ ...d, selected })),
        };
      })
    );
  };

  const markScanRedacted = (scanId) => {
    setScans((prev) =>
      prev.map((scan) => (scan.id === scanId ? { ...scan, status: 'Redacted' } : scan))
    );
  };

  const deleteScan = (scanId) => {
    setScans((prev) => {
      const remaining = prev.filter((scan) => scan.id !== scanId);
      if (activeScanId === scanId) {
        setActiveScanId(remaining[0]?.id || null);
      }
      return remaining;
    });
    addToast({
      title: 'Session Record Removed',
      message: 'Scan cleared from temporary browser memory.',
      type: 'info',
    });
  };

  const updateSettings = (updater) => {
    setSettings((prev) => (typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }));
  };

  const purgeSessionMemory = () => {
    setScans([]);
    setActiveScanId(null);
    setActivityLog([]);
    setSettings((prev) => ({
      ...prev,
      profile: DEFAULT_SETTINGS.profile,
    }));
    addToast({
      title: 'Session Memory Wiped',
      message: 'All temporary scans, profile edits, and sensitive text have been cleared from memory.',
      type: 'success',
    });
  };

  const resetDemoData = () => {
    setScans(INITIAL_SCAN_HISTORY);
    setSettings((prev) => ({
      ...DEFAULT_SETTINGS,
      theme: prev.theme,
    }));
    setActiveScanId(INITIAL_SCAN_HISTORY[0].id);
    setActivityLog(SECURITY_ACTIVITY_TIMELINE);
    addToast({
      title: 'Session Workspace Reset',
      message: 'Restored default in-memory sample records.',
      type: 'success',
    });
  };

  const metrics = useMemo(() => {
    const totalDocuments = scans.length;
    const totalPiiDetected = scans.reduce((acc, s) => acc + s.piiCount, 0);
    const protectedCount = scans.filter((s) => s.status === 'Redacted' || s.status === 'Protected').length;
    const avgRisk = totalDocuments
      ? Math.round(scans.reduce((acc, s) => acc + s.riskScore, 0) / totalDocuments)
      : 0;
    const privacyScore = totalDocuments
      ? Math.max(
          25,
          Math.min(
            99,
            100 - Math.round(avgRisk * 0.42) + Math.round((protectedCount / Math.max(1, totalDocuments)) * 14)
          )
        )
      : 100;
    const dataProtectedPercent = totalDocuments ? Math.round((protectedCount / totalDocuments) * 100) : 100;

    const categoryCounts = PII_CATEGORIES.map((cat) => {
      const count = scans.reduce(
        (sum, s) => sum + s.detections.filter((d) => d.categoryId === cat.id).length,
        0
      );
      return {
        id: cat.id,
        name: cat.label,
        count,
        color: cat.color,
        severity: cat.severity,
      };
    }).sort((a, b) => b.count - a.count);

    const riskBreakdown = [
      { level: 'Low', count: scans.filter((s) => s.riskLevel === 'Low').length, color: '#34D399' },
      { level: 'Medium', count: scans.filter((s) => s.riskLevel === 'Medium').length, color: '#FBBF24' },
      { level: 'High', count: scans.filter((s) => s.riskLevel === 'High').length, color: '#FB7185' },
    ];

    return {
      totalDocuments,
      totalPiiDetected,
      protectedCount,
      privacyScore,
      dataProtectedPercent,
      categoryCounts,
      riskBreakdown,
    };
  }, [scans]);

  const value = {
    scans,
    activeScan,
    activeScanId,
    setActiveScanId,
    settings,
    updateSettings,
    toggleTheme,
    activityLog,
    metrics,
    toasts,
    addToast,
    dismissToast,
    runDemoScan,
    toggleDetectionSelection,
    setCategorySelectionForScan,
    selectAllDetectionsForScan,
    markScanRedacted,
    deleteScan,
    purgeSessionMemory,
    resetDemoData,
  };

  return <PrivacyContext.Provider value={value}>{children}</PrivacyContext.Provider>;
}

export function usePrivacy() {
  const ctx = useContext(PrivacyContext);
  if (!ctx) {
    throw new Error('usePrivacy must be used within a PrivacyProvider');
  }
  return ctx;
}
