"use client";

import styles from './map.module.css';
import MapContainer from '../components/map/MapContainer';
import { useMapStore } from '../store/mapStore';
import { useSaveStore } from '../store/saveStore';
import { useEffect, useMemo, useState } from 'react';
import { getSaveStatusSets, isContentCompleted, analyzeSaveProgress } from '../lib/saveAnalyzer';
import HintBanner from '../components/shared/HintBanner';
import {
  Settings2,
  Map as MapIcon,
  Database,
  PenTool,
  Eraser,
  Save,
  MousePointer2,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Search,
  MapPin,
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

export default function MapPage() {
  const {
    flatTiles,
    isEditMode,
    setEditMode,
    editorAreaName,
    setEditorAreaName,
    editorColor,
    setEditorColor,
    editorTool,
    setEditorTool,
    activeFilters,
    toggleFilter,
    setFilter,
    selectedTiles,
    updateTileOpenings,
    updateTilesBulk,
    hoverCoords,
    globalTileOpacity,
    setGlobalTileOpacity,
    highlightedArea,
    setHighlightedArea,
    highlightedRoom,
    setHighlightedRoom,
    showBackgroundImage,
    setShowBackgroundImage,
    gridSize,
    setGridSize,
    sidebarOpen,
    toggleSidebar,
    syncWithSave,
    clearCompletion,
    completionState,
    focusCoords,
  } = useMapStore();

  const { isLoaded, saveData, getRevealedCells, spoilerMode } = useSaveStore();
  const [objectSearch, setObjectSearch] = useState('');
  const isHiddenMode = isLoaded && spoilerMode === 'hidden';

  useEffect(() => {
    if (isLoaded && saveData) {
      const allRevealed = getRevealedCells();
      syncWithSave(allRevealed);
      if (spoilerMode === 'hidden') {
        setFilter('showOnlyRevealed', true);
      } else {
        setFilter('showOnlyRevealed', false);
        setFilter('showUntouched', false);
      }
    } else {
      clearCompletion();
    }
  }, [isLoaded, saveData, spoilerMode, getRevealedCells, syncWithSave, setFilter, clearCompletion]);

  const statusSets = useMemo(() => getSaveStatusSets(saveData), [saveData]);
  const saveSummary = useMemo(() => (isLoaded && saveData ? analyzeSaveProgress(saveData) : null), [isLoaded, saveData]);

  const handleSave = async () => {
    const dataToSave = { tiles: Object.values(flatTiles) };
    try {
      const res = await fetch('/api/saveMap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSave),
      });
      if (res.ok) alert('Saved Map successfully');
      else alert('Failed to save');
    } catch (e) {
      console.error(e);
      alert('Error triggering save');
    }
  };

  const getTile = (id) => Object.values(flatTiles).find((t) => t.id === id);
  const selectedTileObjs = useMemo(
    () => selectedTiles.map((id) => getTile(id)).filter(Boolean),
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const existingRooms = Array.from(
    new Set(
      Object.values(flatTiles)
        .filter((t) => (!highlightedArea || t.area === highlightedArea) && (!isHiddenMode || completionState[t.id]?.revealed))
        .map((t) => t.room)
        .filter(Boolean)
    )
  ).sort();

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
              sub: `${c.acquisition || c.subtype || c.type}${c.via ? ` • ${c.via}` : ''}`,
              area: t.area,
              room: t.room,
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

  // Deduplicate room contents across selected tiles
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
    isLoaded && activeFilters.showOnlyRevealed && !highlightedArea ? 'SAVE_PROGRESS' : highlightedArea;

  const revealedCount = Object.values(completionState).filter((c) => c?.revealed).length;

  return (
    <div className={styles.container} style={{ position: 'relative' }}>
      {isEditMode && (
        <div
          style={{
            position: 'absolute',
            top: 20,
            right: 20,
            zIndex: 100,
            background: 'rgba(12, 8, 8, 0.92)',
            padding: '8px 14px',
            borderRadius: '2px',
            border: '1px solid #7d6235',
            color: '#c9a24d',
            fontFamily: "'Cinzel', Georgia, serif",
            fontSize: '0.82rem',
            letterSpacing: '1px',
          }}
        >
          X: {hoverCoords.x} | Y: {hoverCoords.y}
        </div>
      )}

      {/* Sidebar UI */}
      <div
        className={styles.sidebar}
        style={{
          transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
          width: sidebarOpen ? '400px' : '0',
          minWidth: sidebarOpen ? '400px' : '0',
          padding: sidebarOpen ? '20px' : '0',
          opacity: sidebarOpen ? 1 : 0,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
          borderRight: sidebarOpen ? '1px solid rgba(201, 162, 77, 0.35)' : 'none',
          overflowY: sidebarOpen ? 'auto' : 'hidden',
          overflowX: 'hidden',
        }}
      >
        <h1 className={styles.title}>Map Analyzer</h1>

        <HintBanner compact onJumpToCoords={focusCoords} />

        {!isHiddenMode && (
          <div className={styles.panel} style={{ padding: '10px 12px', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: finderMatches.length > 0 ? '8px' : 0 }}>
              <Search size={14} color="#d4af37" />
              <input
                type="text"
                value={objectSearch}
                onChange={(e) => setObjectSearch(e.target.value)}
                placeholder="Find bead, prayer, boss, shrine, shop..."
                style={{
                  flex: 1,
                  background: '#0b0c10',
                  border: '1px solid rgba(138, 109, 59, 0.5)',
                  color: '#e0d5c1',
                  padding: '5px 8px',
                  fontSize: '0.78rem',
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
                    onClick={() => focusCoords([m.x, m.y])}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '6px',
                      textAlign: 'left',
                      background: 'rgba(0,0,0,0.4)',
                      border: '1px solid rgba(138, 109, 59, 0.25)',
                      color: '#e0d5c1',
                      padding: '4px 6px',
                      borderRadius: '3px',
                      cursor: 'pointer',
                      fontSize: '0.74rem',
                    }}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {m.done === true ? '✓ ' : m.done === false ? '○ ' : ''}{m.name}{' '}
                      <span style={{ color: '#9e8f77' }}>({m.area})</span>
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

        <button
          className={styles.button}
          onClick={() => setEditMode(!isEditMode)}
          style={{
            background: isEditMode ? 'rgba(183, 28, 28, 0.3)' : '',
            borderColor: isEditMode ? '#b71c1c' : '',
          }}
        >
          <PenTool size={16} /> {isEditMode ? 'Exit Editor' : 'Map Editor Mode'}
        </button>

        <div className={styles.panel}>
          <div className={styles.panelTitle} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapIcon size={16} /> Visual Focus
            </span>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <input
                  type="number"
                  min="4"
                  max="128"
                  defaultValue={gridSize || 16}
                  onBlur={(e) => setGridSize(Number(e.target.value))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setGridSize(Number(e.target.value));
                  }}
                  style={{
                    width: '45px',
                    background: '#080607',
                    color: '#e3c16f',
                    border: '1px solid #7d6235',
                    padding: '2px',
                    borderRadius: '2px',
                    textAlign: 'center',
                  }}
                />
                <span style={{ fontSize: '0.78rem', color: '#9e8f77' }}>px</span>
              </div>
              <label style={{ fontSize: '0.78rem', color: '#9e8f77', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <input
                  type="checkbox"
                  checked={showBackgroundImage}
                  onChange={(e) => setShowBackgroundImage(e.target.checked)}
                />
                BG Image
              </label>
              {(highlightedArea || highlightedRoom) && (
                <input
                  type="color"
                  title={highlightedRoom ? 'Recolor Focused Room' : 'Recolor Focused Area'}
                  value={
                    Object.values(flatTiles).find((t) =>
                      highlightedRoom ? t.room === highlightedRoom : t.area === highlightedArea
                    )?.color || '#c9a24d'
                  }
                  onChange={(e) => {
                    const targetTiles = Object.values(flatTiles)
                      .filter((t) => (highlightedRoom ? t.room === highlightedRoom : t.area === highlightedArea))
                      .map((t) => t.id);
                    updateTilesBulk(targetTiles, { color: e.target.value });
                  }}
                  style={{ width: '20px', height: '20px', padding: 0, border: 'none', background: 'none', cursor: 'pointer' }}
                />
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
            <select
              style={{
                flex: 1,
                background: '#080607',
                color: areaSelectValue === 'SAVE_PROGRESS' ? '#e3c16f' : '#e6dac3',
                border: areaSelectValue === 'SAVE_PROGRESS' ? '1px solid #c9a24d' : '1px solid #7d6235',
                padding: '5px',
                fontSize: '0.82rem',
                borderRadius: '2px',
              }}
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
              {isLoaded && <option value="SAVE_PROGRESS">Current Save Progress</option>}
              {visibleAreas.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '4px' }}>
            <select
              style={{ flex: 1, background: '#080607', color: '#e6dac3', border: '1px solid #7d6235', padding: '5px', fontSize: '0.82rem', borderRadius: '2px' }}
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
        </div>

        {isEditMode ? (
          <div className={styles.panel}>
            <div className={styles.panelTitle} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <PenTool size={16} /> Editor Tools
              </span>
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: '#9e8f77', marginBottom: '5px' }}>Area Palette Settings</label>
              <select
                value={editorAreaName}
                onChange={(e) => setEditorAreaName(e.target.value)}
                style={{ width: '100%', padding: '6px', background: 'rgba(8,6,6,0.75)', border: '1px solid #7d6235', color: '#e6dac3', marginBottom: '8px' }}
              >
                {BLASPHEMOUS_AREAS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
              <input
                type="color"
                value={editorColor}
                onChange={(e) => setEditorColor(e.target.value)}
                style={{ width: '100%', height: '30px', cursor: 'pointer', background: 'none', border: 'none' }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                <label style={{ fontSize: '0.8rem', color: '#d4af37' }}>Global Tile Opacity</label>
                <span style={{ fontSize: '0.75rem', color: '#d4af37' }}>{Math.round(globalTileOpacity * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={globalTileOpacity}
                onChange={(e) => setGlobalTileOpacity(parseFloat(e.target.value))}
                style={{ width: '100%', cursor: 'pointer' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <button
                className={styles.button}
                onClick={() => setEditorTool('select')}
                style={{ flex: 1, background: editorTool === 'select' ? 'rgba(139, 0, 0, 0.4)' : '', borderColor: editorTool === 'select' ? '#b71c1c' : '' }}
              >
                <MousePointer2 size={16} /> Select
              </button>
              <button
                className={styles.button}
                onClick={() => setEditorTool('paint')}
                style={{ flex: 1, background: editorTool === 'paint' ? 'rgba(139, 0, 0, 0.4)' : '', borderColor: editorTool === 'paint' ? '#b71c1c' : '' }}
              >
                <PenTool size={16} /> Paint
              </button>
              <button
                className={styles.button}
                onClick={() => setEditorTool('erase')}
                style={{ flex: 1, background: editorTool === 'erase' ? 'rgba(139, 0, 0, 0.4)' : '', borderColor: editorTool === 'erase' ? '#b71c1c' : '' }}
              >
                <Eraser size={16} /> Erase
              </button>
            </div>

            <button className={styles.button} style={{ width: '100%', justifyContent: 'center' }} onClick={handleSave}>
              <Save size={16} /> Save to Disk
            </button>
          </div>
        ) : (
          <div className={styles.panel}>
            <div className={styles.panelTitle} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Settings2 size={16} /> Filters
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

            {isLoaded && (
              <>
                <hr style={{ borderColor: 'rgba(201, 162, 77, 0.2)', margin: '10px 0' }} />
                <label className={styles.filterToggle} style={{ color: '#e3c16f' }}>
                  <span>Only Revealed</span>
                  <input type="checkbox" checked={activeFilters.showOnlyRevealed} onChange={() => toggleFilter('showOnlyRevealed')} />
                </label>
                <button
                  className={styles.button}
                  style={{
                    width: '100%',
                    marginTop: '10px',
                    background: activeFilters.showUntouched ? 'rgba(124, 19, 19, 0.4)' : '',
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
        )}

        <div className={styles.panel}>
          <div className={styles.panelTitle} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapIcon size={16} /> Selection Details
          </div>
          {firstSelected ? (
            <div>
              <p style={{ margin: '0 0 10px 0', fontSize: '0.85rem', color: '#9e8f77' }}>
                {selectedTileObjs.length} Tile(s) Selected {selectedTileObjs.length === 1 ? `• [${firstSelected.x}, ${firstSelected.y}]` : ''}
              </p>

              {isEditMode && (
                <div style={{ padding: '10px', background: 'rgba(0,0,0,0.3)', borderRadius: '4px', marginBottom: '15px' }}>
                  <span style={{ fontSize: '0.8rem', color: '#d4af37', display: 'block', marginBottom: '8px' }}>ROOM MANAGEMENT</span>
                  <button
                    className={styles.button}
                    style={{ width: '100%', fontSize: '0.8rem', padding: '4px', marginBottom: '8px' }}
                    onClick={() => {
                      const newId = `room_${Date.now()}`;
                      updateTilesBulk(selectedTiles, { room: newId });
                    }}
                  >
                    Group into New Room
                  </button>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <select
                      style={{ flex: 1, background: '#0b0c10', color: '#d4af37', border: '1px solid #8a6d3b', padding: '2px', fontSize: '0.8rem' }}
                      id="mergeRoomSelect"
                    >
                      {existingRooms.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                    <button
                      className={styles.button}
                      style={{ fontSize: '0.8rem', padding: '4px' }}
                      onClick={() => {
                        const sel = document.getElementById('mergeRoomSelect');
                        if (sel && sel.value) updateTilesBulk(selectedTiles, { room: sel.value });
                      }}
                    >
                      Merge
                    </button>
                  </div>
                  <hr style={{ borderColor: 'rgba(212, 175, 55, 0.2)', margin: '10px 0' }} />
                  <button
                    className={styles.button}
                    style={{ width: '100%', fontSize: '0.8rem', padding: '4px' }}
                    onClick={() => updateTilesBulk(selectedTiles, { area: editorAreaName, color: editorColor })}
                  >
                    Apply Palette Colors
                  </button>
                </div>
              )}

              {selectedTiles.length === 1 && (
                <div style={{ background: 'rgba(255,255,255,0.05)', padding: '10px', borderRadius: '4px', marginBottom: '15px' }}>
                  <span style={{ color: '#d4af37', fontSize: '0.8rem', display: 'block', marginBottom: '6px' }}>MANUAL OPENINGS OVERRIDE</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px' }}>
                    {['top', 'bottom', 'left', 'right'].map((dir) => {
                      const val = firstSelected.openings?.[dir];
                      return (
                        <select
                          key={dir}
                          style={{ background: '#0b0c10', color: '#d4af37', border: '1px solid #8a6d3b', padding: '2px', fontSize: '0.8rem' }}
                          value={val === null || val === undefined ? 'dynamic' : val.toString()}
                          onChange={(e) => {
                            const v = e.target.value === 'dynamic' ? null : e.target.value === 'true';
                            updateTileOpenings(selectedTiles[0], { [dir]: v });
                          }}
                        >
                          <option value="dynamic">{dir}: Dynamic</option>
                          <option value="true">{dir}: Force Open</option>
                          <option value="false">{dir}: Force Wall</option>
                        </select>
                      );
                    })}
                  </div>
                </div>
              )}

              {isHiddenMode && !firstSelectedRevealed ? (
                <div className="spoiler-redacted-card" style={{ marginTop: 0, padding: '12px' }}>
                  <strong style={{ color: '#d4af37', display: 'block', marginBottom: '4px' }}>Undiscovered Region</strong>
                  <span>
                    Explore this tile in-game or switch to <strong>Mode: Unlocked</strong> to reveal room name and contents.
                  </span>
                </div>
              ) : (
                <>
                  <div style={{ marginBottom: '10px' }}>
                    <span style={{ color: '#9e8f77', fontSize: '0.72rem', fontFamily: "'Cinzel', Georgia, serif", letterSpacing: '0.8px' }}>AREA</span>
                    <p style={{ margin: '2px 0 0', color: '#e3c16f', fontSize: '0.98rem' }}>{firstSelected.area || 'Unknown'}</p>
                  </div>
                  <div style={{ marginBottom: '10px' }}>
                    <span style={{ color: '#9e8f77', fontSize: '0.72rem', fontFamily: "'Cinzel', Georgia, serif", letterSpacing: '0.8px' }}>ROOM</span>
                    <p style={{ margin: '2px 0 0', color: '#e6dac3', fontSize: '0.96rem' }}>{firstSelected.room || 'Unknown'}</p>
                  </div>
                  {firstSelected.tags?.length > 0 && !isHiddenMode && (
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' }}>
                      {firstSelected.tags.map((tg) => (
                        <span
                          key={tg}
                          style={{
                            fontSize: '0.68rem',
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

                  {selectedContents.length > 0 && (() => {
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
                      <div style={{ marginTop: '12px', borderTop: '1px solid rgba(201, 162, 77, 0.25)', paddingTop: '10px' }}>
                        <span style={{ color: '#c9a24d', fontFamily: "'Cinzel', Georgia, serif", fontSize: '0.72rem', letterSpacing: '1px', display: 'block', marginBottom: '6px' }}>
                          ROOM CONTENTS
                        </span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {displayed.map((c, i) => (
                            <div
                              key={i}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '8px',
                                fontSize: '0.86rem',
                                padding: '6px 8px',
                                borderRadius: '2px',
                                background: 'rgba(7,5,6,0.65)',
                                border: '1px solid rgba(125,98,53,0.28)',
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                                {c.done === true && <CheckCircle2 size={14} color="#6a8a55" style={{ marginTop: '3px', flexShrink: 0 }} />}
                                {c.done === false && <Circle size={14} color="#c2554a" style={{ marginTop: '3px', flexShrink: 0 }} />}
                                <div>
                                  <div>
                                    {c.name}{' '}
                                    {c.unused && (
                                      <span style={{ color: '#9e8f77', fontSize: '0.72rem' }}>[Unused/Cut]</span>
                                    )}
                                  </div>
                                  <div style={{ color: '#9e8f77', fontSize: '0.76rem' }}>
                                    {c.subtype || c.type}
                                    {c.acquisition ? ` • ${c.acquisition}` : ''}
                                    {c.via ? ` • ${c.via}` : ''}
                                    {c.pct > 0 ? ` • +${c.pct}%` : ''}{' '}
                                    {c.coords}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                          {isHiddenMode && hiddenPendingCount > 0 && (
                            <div
                              style={{
                                fontSize: '0.82rem',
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
                    );
                  })()}
                </>
              )}
            </div>
          ) : (
            <p style={{ color: 'rgba(255,255,255,0.3)', margin: 0, fontSize: '0.9rem' }}>Click a map tile to view details.</p>
          )}
        </div>

        <div className={styles.panel}>
          <div className={styles.panelTitle} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Database size={16} /> Map Legend &amp; Stats
          </div>
          <div className={styles.legendGrid} style={{ marginBottom: '12px' }}>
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
          <hr style={{ borderColor: 'rgba(125, 98, 53, 0.25)', margin: '0 0 10px' }} />
          <p style={{ margin: '0 0 5px', fontSize: '0.88rem', color: '#d6c8ae' }}>Total Grid Tiles: {Object.keys(flatTiles).length}</p>
          {saveSummary && (
            <>
              <p style={{ margin: '0 0 4px', fontSize: '0.88rem', color: '#e3c16f' }}>
                Revealed Tiles: {revealedCount} / {Object.keys(flatTiles).length}
              </p>
              <p style={{ margin: '0 0 4px', fontSize: '0.84rem', color: '#b8aa92' }}>
                Base Map % Credits: {saveSummary.counts.revealedBase} / {saveSummary.counts.totalBaseCells} ({saveSummary.breakdown.baseMapPct}% / 38%)
              </p>
              {saveSummary.meta.isNewGamePlus && (
                <p style={{ margin: '0 0 4px', fontSize: '0.84rem', color: '#c9a24d' }}>
                  NG+ Cells: {saveSummary.counts.revealedNg} / {saveSummary.counts.totalNgCells} ({saveSummary.breakdown.ngMapPct}% / 2.5%)
                </p>
              )}
              <p style={{ margin: 0, fontSize: '0.84rem', color: '#b8aa92' }}>
                Cherubs: {saveSummary.counts.cherubsRescued} / {saveSummary.counts.cherubsTotal}
              </p>
            </>
          )}
        </div>
      </div>

      {/* Main Map Viewport */}
      <MapContainer />

      {/* Floating Toggle Button */}
      <button
        onClick={toggleSidebar}
        style={{
          position: 'fixed',
          left: sidebarOpen ? '412px' : '16px',
          top: '76px',
          zIndex: 900,
          background: '#130d0c',
          border: '1px solid #7d6235',
          color: '#c9a24d',
          borderRadius: '2px',
          padding: '7px 12px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          justifyContent: 'center',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: '0 4px 18px rgba(0,0,0,0.88)',
          fontFamily: "'Cinzel', Georgia, serif",
        }}
        title={sidebarOpen ? 'Hide Sidebar' : 'Show Sidebar'}
      >
        {sidebarOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
        <span style={{ fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>
          {sidebarOpen ? 'Hide' : 'Menu'}
        </span>
      </button>
    </div>
  );
}
