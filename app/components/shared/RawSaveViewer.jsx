"use client";

import { useMemo, useState } from 'react';
import { Copy, Download, Search, EyeOff, Check } from 'lucide-react';
import { useSaveStore } from '../../store/saveStore';

const SAVE_SECTIONS = [
  { id: 'all', label: 'Entire Save' },
  { id: 'ID_PERSISTENT_MANAGER', label: 'Persistent Manager' },
  { id: 'ID_INVENTORY', label: 'Inventory' },
  { id: 'ID_EVENT_MANAGER', label: 'Event Flags' },
  { id: 'ID_STATS', label: 'Stats & Upgrades' },
  { id: 'ID_SKILLS', label: 'Sword Skills' },
  { id: 'ID_CHECKPOINT_MANAGER', label: 'Teleporters' },
  { id: 'ID_ACHIEVEMENTS_MANAGER', label: 'Achievements' },
  { id: 'ID_PENITENCE', label: 'Penitences' },
  { id: 'ID_ALMS', label: 'Church Alms' },
  { id: 'ID_NEW_MAPS', label: 'Revealed Map Cells' },
];

const MAX_PREVIEW_LINES = 1200;

export default function RawSaveViewer({ saveData, fileName }) {
  const { spoilerMode, setSpoilerMode } = useSaveStore();
  const [revealedAnyway, setRevealedAnyway] = useState(false);
  const [section, setSection] = useState('ID_INVENTORY');
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const isSpoilerBlocked = spoilerMode === 'hidden' && !revealedAnyway;

  const targetSlice = useMemo(() => {
    if (!saveData) return null;
    if (section === 'all') return saveData;
    return saveData.commonElements?.[section] ?? saveData[section] ?? null;
  }, [saveData, section]);

  const { previewText, fullText, matchLines, totalLines, isTruncated } = useMemo(() => {
    if (!targetSlice || isSpoilerBlocked) {
      return { previewText: '', fullText: '', matchLines: 0, totalLines: 0, isTruncated: false };
    }
    const text = JSON.stringify(targetSlice, null, 2);
    const q = query.trim().toLowerCase();
    const allLines = q ? text.split('\n').filter((line) => line.toLowerCase().includes(q)) : text.split('\n');
    const full = allLines.length > 0 ? allLines.join('\n') : '// No matching JSON lines found.';
    const truncated = allLines.length > MAX_PREVIEW_LINES;
    const preview = truncated ? allLines.slice(0, MAX_PREVIEW_LINES).join('\n') : full;
    return {
      previewText: preview,
      fullText: full,
      matchLines: q ? allLines.length : 0,
      totalLines: allLines.length,
      isTruncated: truncated,
    };
  }, [targetSlice, query, isSpoilerBlocked]);

  const handleCopy = async () => {
    if (!fullText) return;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleDownload = () => {
    if (!saveData) return;
    const blob = new Blob([JSON.stringify(saveData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(fileName || 'blasphemous-save').replace(/\.save$/i, '')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!saveData) {
    return (
      <div className="spoiler-redacted-card">
        Upload a <code>.save</code> file in Hub to inspect, search, or export unpacked JSON data.
      </div>
    );
  }

  if (isSpoilerBlocked) {
    return (
      <div className="spoiler-redacted-card" style={{ padding: '24px' }}>
        <EyeOff size={24} color="#c9a24d" style={{ marginBottom: '8px' }} />
        <p style={{ margin: '0 0 12px', color: '#e6dac3' }}>
          <strong>Spoiler-Free Mode is active.</strong> Raw save JSON contains internal boss, item, and ending flag names.
        </p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="action-gold-btn" onClick={() => setRevealedAnyway(true)}>
            Inspect Raw JSON Here
          </button>
          <button type="button" className="chip" onClick={() => setSpoilerMode('unlocked')}>
            Switch Global Mode to Unlocked
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="raw-save-panel">
      <div className="raw-save-toolbar">
        <div className="raw-save-controls">
          <select
            value={section}
            onChange={(e) => setSection(e.target.value)}
            className="raw-section-select"
            aria-label="Select save JSON section"
          >
            {SAVE_SECTIONS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>

          <div className="raw-search-box">
            <Search size={14} color="#c9a24d" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter keys / flags / IDs..."
              aria-label="Filter raw save JSON"
            />
          </div>

          {query.trim() !== '' && (
            <span style={{ color: '#c9a24d', fontSize: '0.82rem' }}>{matchLines} matching lines</span>
          )}
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" className="action-gold-btn" onClick={handleCopy}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied' : 'Copy View'}
          </button>
          <button type="button" className="action-gold-btn" onClick={handleDownload}>
            <Download size={14} /> Download JSON
          </button>
        </div>
      </div>

      {isTruncated && (
        <div style={{ marginBottom: '8px', fontSize: '0.82rem', color: '#c9a24d' }}>
          Showing first {MAX_PREVIEW_LINES.toLocaleString()} of {totalLines.toLocaleString()} lines for smooth scrolling — use Search or switch sections to narrow down, or use Copy View / Download JSON for full output.
        </div>
      )}

      <pre className="raw-json-pre">{previewText}</pre>
    </div>
  );
}
