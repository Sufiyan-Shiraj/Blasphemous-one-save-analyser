"use client";

import { STAGE_OPTIONS } from '../../data/worldCatalog';
import { useSaveStore, useManualStore, useIsClient } from '../../store/saveStore';
import { extractManualKeysFromSave } from '../../lib/saveAnalyzer';
import { CheckSquare, Copy, Filter, EyeOff } from 'lucide-react';

/**
 * Shared global progression stage, Only-Missing, and Manual Tracking toolbar
 * reused by ProgressClient and ItemChecklist.
 */
export default function StageFilterBar({ showMissingToggle = true, onCopiedToast = null }) {
  const isClient = useIsClient();
  const { isLoaded, saveData } = useSaveStore();
  const {
    manualMode,
    activeStages,
    showOnlyMissing,
    toggleManualMode,
    importKeysToManual,
    toggleStage,
    clearStages,
    toggleShowOnlyMissing,
  } = useManualStore();

  if (!isClient) return null;

  const activeSave = isLoaded && saveData;

  const handleCopySave = () => {
    if (!saveData) return;
    const keys = extractManualKeysFromSave(saveData);
    importKeysToManual(keys);
    if (onCopiedToast) onCopiedToast(`Copied ${keys.length} completed entries into Manual Mode.`);
  };

  return (
    <div className="global-filter-bar">
      <div className="stage-pills-group">
        <span className="filter-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <Filter size={13} /> Stage:
        </span>
        <button
          type="button"
          className={`chip ${activeStages.length === 0 ? 'active' : ''}`}
          onClick={clearStages}
        >
          All Stages
        </button>
        {STAGE_OPTIONS.map((st) => (
          <button
            key={st.id}
            type="button"
            className={`chip ${activeStages.includes(st.id) ? 'active' : ''}`}
            onClick={() => toggleStage(st.id)}
          >
            {st.label}
          </button>
        ))}
      </div>

      <div className="global-mode-toggles">
        {showMissingToggle && (
          <button
            type="button"
            className={`chip ${showOnlyMissing ? 'active' : ''}`}
            onClick={toggleShowOnlyMissing}
            title="Show only uncollected / incomplete entries"
          >
            <EyeOff size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
            Only Missing
          </button>
        )}

        <button
          type="button"
          className={`chip ${manualMode ? 'active' : ''}`}
          onClick={toggleManualMode}
          title="Check off items, bosses, shrines, and quests manually in browser storage"
        >
          <CheckSquare size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
          {manualMode ? 'Manual Mode: ON' : 'Track Manually'}
        </button>

        {activeSave && !manualMode && (
          <button
            type="button"
            className="chip"
            onClick={handleCopySave}
            title="Copy unlocked items, bosses, cherubs & quests from active save into editable Manual Mode"
          >
            <Copy size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
            Copy Save -&gt; Manual
          </button>
        )}
      </div>
    </div>
  );
}
