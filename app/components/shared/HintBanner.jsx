"use client";

import { useMemo, useState } from 'react';
import { useSaveStore, useIsClient } from '../../store/saveStore';
import { buildProgressionHints } from '../../lib/saveAnalyzer';
import { Compass, Eye, EyeOff, ChevronDown, ChevronUp, MapPin, AlertTriangle } from 'lucide-react';

export default function HintBanner({ compact = false, onJumpToCoords = null }) {
  const isClient = useIsClient();
  const { isLoaded, saveData, spoilerMode, toggleSpoilerMode } = useSaveStore();
  const [expanded, setExpanded] = useState(!compact);

  const progression = useMemo(
    () => (isClient && isLoaded && saveData ? buildProgressionHints(saveData) : null),
    [isClient, isLoaded, saveData]
  );

  if (!isClient || !isLoaded || !progression) return null;

  const isUnlocked = spoilerMode === 'unlocked';
  const { stage, primaryHint, hints } = progression;
  const secondaryHints = hints.slice(1);

  return (
    <div className={`hint-banner ${compact ? 'compact' : ''} ${isUnlocked ? 'unlocked' : 'hidden-mode'}`}>
      <div className="hint-banner-top">
        <div className="hint-stage-row">
          <span className="hint-stage-badge">{stage.actLabel}</span>
          <span className="hint-mode-badge">
            {isUnlocked ? 'Unlocked View' : 'Spoiler-Free Hints'}
          </span>
        </div>
        <div className="hint-banner-actions">
          <button
            type="button"
            className="hint-toggle-btn"
            onClick={toggleSpoilerMode}
            title={
              isUnlocked
                ? 'Switch to Hidden Mode (hides unreached areas/items and guides with hints)'
                : 'Switch to Unlocked Mode (reveals entire map & all item locations while keeping hints)'
            }
          >
            {isUnlocked ? <EyeOff size={13} /> : <Eye size={13} />}
            <span>{isUnlocked ? 'Hide Locked' : 'Unlock All'}</span>
          </button>
          {secondaryHints.length > 0 && (
            <button
              type="button"
              className="hint-expand-btn"
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              <span>{expanded ? 'Hide Extra' : `All Hints (${hints.length})`}</span>
            </button>
          )}
        </div>
      </div>

      <div className="hint-primary-box">
        <div className="hint-primary-header">
          <Compass size={16} color="#c9a24d" style={{ flexShrink: 0 }} />
          <strong className="hint-primary-title">
            Next Step: {primaryHint.title}
          </strong>
          {primaryHint.pctValue > 0 && (
            <span className="hint-pct-pill">+{primaryHint.pctValue.toFixed(2)}%</span>
          )}
          {isUnlocked && primaryHint.coords && onJumpToCoords && (
            <button
              type="button"
              className="hint-jump-btn"
              onClick={() => onJumpToCoords(primaryHint.coords)}
              title={`Center map on [${primaryHint.coords[0]}, ${primaryHint.coords[1]}]`}
            >
              <MapPin size={12} /> [{primaryHint.coords[0]}, {primaryHint.coords[1]}]
            </button>
          )}
        </div>
        <p className="hint-primary-text">
          {isUnlocked ? primaryHint.unlockedText : primaryHint.hiddenText}
        </p>
      </div>

      {expanded && secondaryHints.length > 0 && (
        <div className="hint-secondary-list">
          {secondaryHints.map((h) => (
            <div
              key={h.id}
              className={`hint-secondary-item ${h.category.includes('Missable') || h.category.includes('True Ending') ? 'alert' : ''}`}
            >
              <div className="hint-secondary-head">
                <span className="hint-sec-cat">
                  {(h.category.includes('Missable') || h.category.includes('True Ending')) && (
                    <AlertTriangle size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                  )}
                  {h.category}
                </span>
                <strong className="hint-sec-title">{h.title}</strong>
                {h.pctValue > 0 && <span className="hint-pct-pill small">+{h.pctValue.toFixed(2)}%</span>}
                {isUnlocked && h.coords && onJumpToCoords && (
                  <button
                    type="button"
                    className="hint-jump-btn"
                    onClick={() => onJumpToCoords(h.coords)}
                  >
                    <MapPin size={11} /> [{h.coords[0]}, {h.coords[1]}]
                  </button>
                )}
              </div>
              <p className="hint-secondary-text">{isUnlocked ? h.unlockedText : h.hiddenText}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
