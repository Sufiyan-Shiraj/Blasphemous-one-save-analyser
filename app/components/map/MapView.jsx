"use client";

import styles from '../../map/map.module.css';
import MapContainer from './MapContainer';
import { useMapStore } from '../../store/mapStore';
import { useSaveStore, useManualStore, useIsClient } from '../../store/saveStore';
import {
  getSaveStatusSets,
  isContentCompleted,
  analyzeSaveProgress,
  getManualStatusSets,
} from '../../lib/saveAnalyzer';
import HintBanner from '../shared/HintBanner';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  SlidersHorizontal,
  Map as MapIcon,
  Database,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Search,
  MapPin,
  X,
} from 'lucide-react';

const BLASPHEMOUS_AREAS = [
  'Albero',
  'All the Tears of the Sea',
  'Archcathedral Rooftops',
  'Bridge of the Three Calvaries',
  'Brotherhood of the Silent Sorrow',
  'Convent of Our Lady of the Charred Visage',
  'Deambulatory of His Holiness',
  'Desecrated Cistern',
  'Echoes of Salt',
  'Ferrous Tree',
  'Graveyard of the Peaks',
  'Grievance Ascends',
  'Hall of the Dawning',
  'Jondo',
  'Knot of the Three Words',
  'Library of the Negated Words',
  'Mercy Dreams',
  'Mother of Mothers',
  'Mountains of the Endless Dusk',
  'Mourning and Havoc',
  'Patio of the Silent Steps',
  'Petrous',
  'The Holy Line',
  'The Sleeping Canvases',
  'The Resting Place of the Sister',
  'Wall of the Holy Prohibitions',
  'Wasteland of the Buried Churches',
  'Where Olive Trees Wither',
];

function SelectionDetailsBody({
  firstSelected,
  firstSelectedRevealed,
  isHiddenMode,
  selectedTileCount,
  selectedContents,
  statusSets,
  saveSummary,
}) {
  if (!firstSelected) {
    return (
      <p style={{ color: 'rgba(255,255,255,0.4)', margin: 0, fontSize: '0.88rem' }}>
        Tap any tile on the map to inspect its room contents.
      </p>
    );
  }

  if (isHiddenMode && !firstSelectedRevealed) {
    return (
      <div className="spoiler-redacted-card" style={{ marginTop: 0, padding: '10px 12px' }}>
        <strong style={{ color: '#d4af37', display: 'block', marginBottom: '4px' }}>Undiscovered Region</strong>
        <span>
          Explore this tile in-game or switch to <strong>Unlocked</strong> mode to reveal room name and contents.
        </span>
      </div>
    );
  }

  const annotated = selectedContents.map((c) => ({
    ...c,
    done: statusSets ? isContentCompleted(c, statusSets, saveSummary) : null,
  }));
  const hiddenPendingCount = isHiddenMode
    ? annotated.filter((c) => !c.unused && (c.done === false || (c.done === null && c.type !== 'landmark'))).length
    : 0;
  const displayed = isHiddenMode
    ? annotated.filter((c) => c.done === true || (c.type === 'landmark' && c.subtype !== 'MiriamPortal'))
    : annotated;

  return (
    <div>
      <p style={{ margin: '0 0 8px 0', fontSize: '0.8rem', color: '#9e8f77' }}>
        {selectedTileCount} Tile{selectedTileCount === 1 ? '' : 's'} Selected
        {selectedTileCount === 1 ? ` • [${firstSelected.x}, ${firstSelected.y}]` : ''}
      </p>

      <div style={{ marginBottom: '8px' }}>
        <span style={{ color: '#9e8f77', fontSize: '0.7rem', fontFamily: "'Cinzel', Georgia, serif", letterSpacing: '0.8px' }}>
          AREA
        </span>
        <p style={{ margin: '1px 0 0', color: '#e3c16f', fontSize: '0.96rem' }}>
          {firstSelected.area || 'Unknown'}
        </p>
      </div>

      <div style={{ marginBottom: '8px' }}>
        <span style={{ color: '#9e8f77', fontSize: '0.7rem', fontFamily: "'Cinzel', Georgia, serif", letterSpacing: '0.8px' }}>
          ROOM
        </span>
        <p style={{ margin: '1px 0 0', color: '#e6dac3', fontSize: '0.94rem' }}>
          {firstSelected.room || 'Unknown'}
        </p>
      </div>

      {firstSelected.tags?.length > 0 && !isHiddenMode && (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
          {firstSelected.tags.map((tg) => (
            <span
              key={tg}
              style={{
                fontSize: '0.66rem',
                fontFamily: "'Cinzel', Georgia, serif",
                padding: '2px 7px',
                borderRadius: '2px',
                border: '1px solid #7d6235',
                color: tg === 'BossRoom' ? '#cf7267' : '#c9a24d',
                background: 'rgba(201,162,77,0.08)',
              }}
            >
              {tg}
            </span>
          ))}
        </div>
      )}

      {selectedContents.length > 0 && (
        <div style={{ marginTop: '10px', borderTop: '1px solid rgba(201, 162, 77, 0.25)', paddingTop: '8px' }}>
          <span
            style={{
              color: '#c9a24d',
              fontFamily: "'Cinzel', Georgia, serif",
              fontSize: '0.7rem',
              letterSpacing: '1px',
              display: 'block',
              marginBottom: '6px',
            }}
          >
            ROOM CONTENTS
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {displayed.map((c, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '6px',
                  fontSize: '0.84rem',
                  padding: '6px 8px',
                  borderRadius: '2px',
                  background: 'rgba(7,5,6,0.65)',
                  border: '1px solid rgba(125,98,53,0.28)',
                }}
              >
                {c.done === true && <CheckCircle2 size={14} color="#6a8a55" style={{ marginTop: '3px', flexShrink: 0 }} />}
                {c.done === false && <Circle size={14} color="#c2554a" style={{ marginTop: '3px', flexShrink: 0 }} />}
                <div>
                  <div>
                    {c.name}{' '}
                    {c.unused && <span style={{ color: '#9e8f77', fontSize: '0.7rem' }}>[Unused/Cut]</span>}
                  </div>
                  <div style={{ color: '#9e8f77', fontSize: '0.74rem' }}>
                    {c.subtype || c.type}
                    {c.acquisition ? ` • ${c.acquisition}` : ''}
                    {c.via ? ` • ${c.via}` : ''}
                    {c.pct > 0 ? ` • +${c.pct}%` : ''} {c.coords}
                  </div>
                </div>
              </div>
            ))}
            {isHiddenMode && hiddenPendingCount > 0 && (
              <div
                style={{
                  fontSize: '0.8rem',
                  color: '#c9a24d',
                  padding: '6px 8px',
                  borderRadius: '2px',
                  border: '1px dashed rgba(125,98,53,0.55)',
                  background: 'rgba(124,19,19,0.16)',
                }}
              >
                {hiddenPendingCount} undiscovered secret / item / encounter in this room — follow hints or unlock full map to reveal.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function MapView() {
  const {
    flatTiles,
    activeFilters,
    toggleFilter,
    setFilter,
    selectedTiles,
    clearSelection,
    highlightedArea,
    setHighlightedArea,
    highlightedRoom,
    setHighlightedRoom,
    sidebarOpen,
    toggleSidebar,
    mobileSheetOpen,
    setMobileSheetOpen,
    syncWithSave,
    clearCompletion,
    completionState,
    focusCoords,
  } = useMapStore();

  const isClient = useIsClient();
  const searchParams = useSearchParams();
  const { isLoaded, saveData, getRevealedCells, spoilerMode } = useSaveStore();
  const { manualMode, manualKeys } = useManualStore();
  const activeSave = isClient && isLoaded && Boolean(saveData);
  const useManual = isClient && manualMode;
  const [objectSearch, setObjectSearch] = useState('');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const isHiddenMode = activeSave && !useManual && spoilerMode === 'hidden';

  useEffect(() => {
    if (activeSave && saveData) {
      const allRevealed = getRevealedCells();
      syncWithSave(allRevealed);
      if (spoilerMode === 'hidden' && !useManual) {
        setFilter('showOnlyRevealed', true);
      } else {
        setFilter('showOnlyRevealed', false);
        setFilter('showUntouched', false);
      }
    } else {
      clearCompletion();
    }
  }, [activeSave, saveData, spoilerMode, useManual, getRevealedCells, syncWithSave, setFilter, clearCompletion]);

  const deepX = searchParams.get('x');
  const deepY = searchParams.get('y');
  useEffect(() => {
    if (!isClient || deepX === null || deepY === null) return;
    const nx = Number(deepX);
    const ny = Number(deepY);
    if (Number.isFinite(nx) && Number.isFinite(ny)) {
      focusCoords([nx, ny]);
    }
  }, [isClient, deepX, deepY, focusCoords]);

  const manualDerived = useMemo(
    () => (useManual ? getManualStatusSets(manualKeys) : null),
    [useManual, manualKeys]
  );
  const statusSets = useMemo(
    () => (useManual ? manualDerived.statusSets : activeSave ? getSaveStatusSets(saveData) : null),
    [useManual, manualDerived, activeSave, saveData]
  );
  const saveSummary = useMemo(
    () => (useManual ? manualDerived.summary : activeSave && saveData ? analyzeSaveProgress(saveData) : null),
    [useManual, manualDerived, activeSave, saveData]
  );

  const selectedTileObjs = useMemo(
    () => selectedTiles.map((id) => Object.values(flatTiles).find((t) => t.id === id)).filter(Boolean),
    [selectedTiles, flatTiles]
  );
  const firstSelected = selectedTileObjs[0] || null;
  const firstSelectedRevealed = Boolean(firstSelected && completionState[firstSelected.id]?.revealed);

  const visibleAreas = useMemo(() => {
    if (!isHiddenMode) return BLASPHEMOUS_AREAS;
    const revealedAreas = new Set(
      Object.values(flatTiles)
        .filter((t) => completionState[t.id]?.revealed)
        .map((t) => t.area)
        .filter(Boolean)
    );
    return BLASPHEMOUS_AREAS.filter((a) => revealedAreas.has(a));
  }, [isHiddenMode, flatTiles, completionState]);

  const existingRooms = useMemo(
    () =>
      Array.from(
        new Set(
          Object.values(flatTiles)
            .filter(
              (t) =>
                (!highlightedArea || t.area === highlightedArea) &&
                (!isHiddenMode || completionState[t.id]?.revealed)
            )
            .map((t) => t.room)
            .filter(Boolean)
        )
      ).sort(),
    [flatTiles, highlightedArea, isHiddenMode, completionState]
  );

  const finderMatches = useMemo(() => {
    const q = objectSearch.trim().toLowerCase();
    if (!q || q.length < 2 || isHiddenMode) return [];
    const matches = [];
    const seen = new Set();
    Object.values(flatTiles).forEach((t) => {
      (t.contents || []).forEach((c) => {
        const hay = `${c.name || ''} ${c.id || ''} ${c.subtype || ''} ${c.acquisition || ''} ${c.via || ''} ${t.room || ''} ${t.area || ''}`.toLowerCase();
        if (hay.includes(q)) {
          const key = `${t.x}_${t.y}_${c.name}`;
          if (!seen.has(key)) {
            seen.add(key);
            matches.push({
              name: c.name,
              area: t.area,
              x: t.x,
              y: t.y,
              done: statusSets ? isContentCompleted(c, statusSets, saveSummary) : null,
            });
          }
        }
      });
    });
    return matches.slice(0, 15);
  }, [objectSearch, isHiddenMode, flatTiles, statusSets, saveSummary]);

  const selectedContents = useMemo(() => {
    const seen = new Set();
    const list = [];
    selectedTileObjs.forEach((t) => {
      (t.contents || []).forEach((c) => {
        const key = `${c.type}:${c.id || c.flag || c.name}`;
        if (!seen.has(key)) {
          seen.add(key);
          list.push({ ...c, coords: `[${t.x}, ${t.y}]` });
        }
      });
    });
    return list;
  }, [selectedTileObjs]);

  const areaSelectValue =
    activeSave && activeFilters.showOnlyRevealed && !highlightedArea ? 'SAVE_PROGRESS' : highlightedArea;

  const totalTilesCount = Object.keys(flatTiles).length;
  const revealedCount = Object.values(completionState).filter((c) => c?.revealed).length;

  const handleJump = (coords) => {
    focusCoords(coords);
    setMobileDrawerOpen(false);
  };

  return (
    <div className={styles.container}>
      {mobileDrawerOpen && (
        <div className={styles.backdrop} onClick={() => setMobileDrawerOpen(false)} />
      )}

      <aside
        className={[
          styles.sidebar,
          !sidebarOpen ? styles.sidebarDesktopClosed : '',
          mobileDrawerOpen ? styles.sidebarMobileOpen : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div className={styles.sidebarHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 className={styles.title}>Map Explorer</h1>
            {activeSave && (
              <span className={styles.revealCounter}>
                {revealedCount}/{totalTilesCount}
              </span>
            )}
          </div>
          <button
            type="button"
            className={styles.mobileCloseBtn}
            onClick={() => setMobileDrawerOpen(false)}
            title="Close Explorer Menu"
          >
            <X size={15} /> Map
          </button>
        </div>

        <HintBanner compact onJumpToCoords={handleJump} />

        {!isHiddenMode && (
          <div className={styles.panel} style={{ padding: '10px 12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: finderMatches.length > 0 ? '8px' : 0 }}>
              <Search size={14} color="#d4af37" />
              <input
                type="text"
                value={objectSearch}
                onChange={(e) => setObjectSearch(e.target.value)}
                placeholder="Find bead, prayer, boss, shrine..."
                style={{
                  flex: 1,
                  background: '#0b0c10',
                  border: '1px solid rgba(138, 109, 59, 0.5)',
                  color: '#e0d5c1',
                  padding: '5px 8px',
                  fontSize: '0.8rem',
                  borderRadius: '3px',
                }}
              />
            </div>
            {finderMatches.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '160px', overflowY: 'auto' }}>
                {finderMatches.map((m, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleJump([m.x, m.y])}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '6px',
                      textAlign: 'left',
                      background: 'rgba(0,0,0,0.4)',
                      border: '1px solid rgba(138, 109, 59, 0.25)',
                      color: '#e0d5c1',
                      padding: '5px 7px',
                      borderRadius: '3px',
                      cursor: 'pointer',
                      fontSize: '0.76rem',
                    }}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {m.done === true ? '✓ ' : m.done === false ? '○ ' : ''}
                      {m.name} <span style={{ color: '#9e8f77' }}>({m.area})</span>
                    </span>
                    <span style={{ color: '#c9a24d', flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                      <MapPin size={10} /> [{m.x},{m.y}]
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className={styles.panel}>
          <div className={styles.panelTitle} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapIcon size={15} /> Region &amp; Room
          </div>

          <div style={{ marginBottom: '8px' }}>
            <select
              className={`${styles.selectInput} ${areaSelectValue === 'SAVE_PROGRESS' ? styles.selectInputHighlight : ''}`}
              value={areaSelectValue}
              onChange={(e) => {
                const val = e.target.value;
                if (val === 'SAVE_PROGRESS') {
                  setFilter('showOnlyRevealed', true);
                  setHighlightedArea('');
                } else {
                  setFilter('showOnlyRevealed', false);
                  setFilter('showUntouched', false);
                  setHighlightedArea(val);
                }
                setHighlightedRoom('');
              }}
            >
              <option value="">{isHiddenMode ? '-- Revealed Regions Only --' : '-- View All Areas --'}</option>
              {activeSave && <option value="SAVE_PROGRESS">Current Save Progress</option>}
              {visibleAreas.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <select
            className={styles.selectInput}
            value={highlightedRoom}
            onChange={(e) => setHighlightedRoom(e.target.value)}
            disabled={!highlightedArea}
          >
            <option value="">-- View All Rooms --</option>
            {existingRooms.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelTitle} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <SlidersHorizontal size={15} /> Filters
          </div>
          <label className={styles.filterToggle}>
            <span>NG+ Tiles</span>
            <input type="checkbox" checked={activeFilters.showNGPlus} onChange={() => toggleFilter('showNGPlus')} />
          </label>
          <label className={styles.filterToggle}>
            <span>Boss Rooms</span>
            <input type="checkbox" checked={activeFilters.showBosses} onChange={() => toggleFilter('showBosses')} />
          </label>
          <label className={styles.filterToggle}>
            <span>Collectible &amp; Cherub Dots</span>
            <input type="checkbox" checked={activeFilters.showCollectibles} onChange={() => toggleFilter('showCollectibles')} />
          </label>

          {activeSave && (
            <>
              <hr style={{ borderColor: 'rgba(201, 162, 77, 0.2)', margin: '10px 0' }} />
              <label className={styles.filterToggle} style={{ color: '#e3c16f' }}>
                <span>Only Revealed</span>
                <input type="checkbox" checked={activeFilters.showOnlyRevealed} onChange={() => toggleFilter('showOnlyRevealed')} />
              </label>
              <button
                type="button"
                className={styles.button}
                style={{
                  width: '100%',
                  marginTop: '8px',
                  background: activeFilters.showUntouched ? 'rgba(124, 19, 19, 0.45)' : '',
                  borderColor: activeFilters.showUntouched ? '#a11d1d' : '',
                  color: activeFilters.showUntouched ? '#f4dcd8' : '',
                }}
                onClick={() => toggleFilter('showUntouched')}
              >
                {activeFilters.showUntouched ? 'Show All Tiles' : 'Show Untouched Tiles'}
              </button>
            </>
          )}
        </div>

        <div className={`${styles.panel} ${styles.desktopSelectionPanel}`}>
          <div className={styles.panelTitle} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapIcon size={15} /> Selection Details
          </div>
          <SelectionDetailsBody
            firstSelected={firstSelected}
            firstSelectedRevealed={firstSelectedRevealed}
            isHiddenMode={isHiddenMode}
            selectedTileCount={selectedTileObjs.length}
            selectedContents={selectedContents}
            statusSets={statusSets}
            saveSummary={saveSummary}
          />
        </div>

        <div className={styles.panel}>
          <div className={styles.panelTitle} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Database size={15} /> Legend &amp; Progress
          </div>
          <div className={styles.legendGrid} style={{ marginBottom: '10px' }}>
            <div className={styles.legendItem}>
              <span className={styles.legendSwatch} style={{ background: '#e8be5a', transform: 'rotate(45deg)' }} />
              <span>Pending Pickup</span>
            </div>
            <div className={styles.legendItem}>
              <span className={styles.legendSwatch} style={{ background: '#b82929', transform: 'rotate(45deg)' }} />
              <span>Active Boss</span>
            </div>
            <div className={styles.legendItem}>
              <span className={styles.legendSwatch} style={{ background: '#5f7d49', transform: 'rotate(45deg)' }} />
              <span>Cleared</span>
            </div>
            <div className={styles.legendItem}>
              <span className={styles.legendSwatch} style={{ background: '#d9822b', borderRadius: '50%' }} />
              <span>Prie Dieu</span>
            </div>
            <div className={styles.legendItem}>
              <span className={styles.legendSwatch} style={{ background: '#6899a6', borderRadius: '50%' }} />
              <span>Teleport Mirror</span>
            </div>
            <div className={styles.legendItem}>
              <span className={styles.legendSwatch} style={{ background: '#9e3b5c', borderRadius: '50%' }} />
              <span>Confessor</span>
            </div>
          </div>
          <hr style={{ borderColor: 'rgba(125, 98, 53, 0.25)', margin: '0 0 8px' }} />
          <p style={{ margin: '0 0 4px', fontSize: '0.84rem', color: '#d6c8ae' }}>
            Total Grid Tiles: {totalTilesCount}
          </p>
          {saveSummary && (
            <>
              {activeSave && (
                <>
                  <p style={{ margin: '0 0 4px', fontSize: '0.84rem', color: '#e3c16f' }}>
                    Revealed Tiles: {revealedCount} / {totalTilesCount}
                  </p>
                  <p style={{ margin: '0 0 4px', fontSize: '0.8rem', color: '#b8aa92' }}>
                    Base Map %: {saveSummary.counts.revealedBase} / {saveSummary.counts.totalBaseCells} ({saveSummary.breakdown.baseMapPct}% / 38%)
                  </p>
                  {saveSummary.meta.isNewGamePlus && (
                    <p style={{ margin: '0 0 4px', fontSize: '0.8rem', color: '#c9a24d' }}>
                      NG+ Cells: {saveSummary.counts.revealedNg} / {saveSummary.counts.totalNgCells} ({saveSummary.breakdown.ngMapPct}% / 2.5%)
                    </p>
                  )}
                </>
              )}
              <p style={{ margin: 0, fontSize: '0.8rem', color: '#b8aa92' }}>
                Cherubs: {saveSummary.counts.cherubsRescued} / {saveSummary.counts.cherubsTotal}
              </p>
            </>
          )}
        </div>
      </aside>

      <MapContainer />

      <button
        type="button"
        onClick={toggleSidebar}
        className={`${styles.toggleBtn} ${sidebarOpen ? styles.toggleBtnOpen : ''}`}
        title={sidebarOpen ? 'Hide Explorer Panel' : 'Show Explorer Panel'}
      >
        {sidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
        <span style={{ fontSize: '0.74rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
          {sidebarOpen ? 'Hide' : 'Explorer'}
        </span>
      </button>

      <div className={styles.mobileTopBar}>
        <button
          type="button"
          className={styles.mobileBarBtn}
          onClick={() => setMobileDrawerOpen(true)}
        >
          <SlidersHorizontal size={14} />
          <span>Filters &amp; Search</span>
        </button>

        {activeSave ? (
          <button
            type="button"
            className={`${styles.mobileStatusChip} ${activeFilters.showUntouched ? styles.mobileStatusChipActive : ''}`}
            onClick={() => toggleFilter('showUntouched')}
            title="Toggle untouched vs discovered tiles"
          >
            <span>{activeFilters.showUntouched ? 'Untouched Only' : `${revealedCount}/${totalTilesCount} Tiles`}</span>
          </button>
        ) : (
          <span className={styles.mobileStatusChip}>Tap any room</span>
        )}
      </div>

      {mobileSheetOpen && firstSelected && !mobileDrawerOpen && (
        <div className={styles.mobileBottomSheet}>
          <div className={styles.sheetHeader}>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontFamily: "'Cinzel', Georgia, serif",
                  fontSize: '0.74rem',
                  color: '#c9a24d',
                  letterSpacing: '0.8px',
                  textTransform: 'uppercase',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {isHiddenMode && !firstSelectedRevealed ? 'Undiscovered Region' : firstSelected.area}
              </div>
              <div
                style={{
                  fontSize: '0.94rem',
                  color: '#e6dac3',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {isHiddenMode && !firstSelectedRevealed
                  ? `Tile [${firstSelected.x}, ${firstSelected.y}]`
                  : firstSelected.room}
              </div>
            </div>
            <button
              type="button"
              className={styles.sheetCloseBtn}
              onClick={() => {
                setMobileSheetOpen(false);
                clearSelection();
              }}
              aria-label="Close room details"
            >
              <X size={15} />
            </button>
          </div>
          <div className={styles.sheetBody}>
            <SelectionDetailsBody
              firstSelected={firstSelected}
              firstSelectedRevealed={firstSelectedRevealed}
              isHiddenMode={isHiddenMode}
              selectedTileCount={selectedTileObjs.length}
              selectedContents={selectedContents}
              statusSets={statusSets}
              saveSummary={saveSummary}
            />
          </div>
        </div>
      )}
    </div>
  );
}
