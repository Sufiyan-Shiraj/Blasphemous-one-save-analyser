"use client";

import React from 'react';
import styles from '../../map/map.module.css';
import { useMapStore } from '../../store/mapStore';
import { useSaveStore } from '../../store/saveStore';

const Tile = React.memo(({
  tile,
  isSelected,
  isEditMode,
  activeFilters,
  highlightedArea,
  highlightedRoom,
  gridSize,
  topState,
  bottomState,
  leftState,
  rightState,
  hasPendingContent,
  allContentComplete,
}) => {
  const handlePointerDown = (e) => {
    const state = useMapStore.getState();
    if (state.isEditMode) {
      fetch('/api/logClick', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ x: tile.x, y: tile.y }),
      }).catch(() => {});

      if (state.editorTool !== 'select') {
        if (e.shiftKey) return;
        e.stopPropagation();
        if (state.editorTool === 'erase') state.removeTile(tile.x, tile.y);
        else if (state.editorTool === 'paint') state.addTile(tile.x, tile.y);
        return;
      }
    }

    e.stopPropagation();

    const roomTiles = Object.values(state.flatTiles)
      .filter((t) => t.room === tile.room)
      .map((t) => t.id);

    const currentSelected = state.selectedTiles;
    const isEntireRoomSelected =
      currentSelected.length > 1 && roomTiles.every((id) => currentSelected.includes(id));

    if (!isEntireRoomSelected && roomTiles.length > 1) {
      state.setSelectedTiles(roomTiles);
    } else {
      state.setSelectedTiles([tile.id]);
    }

    state.setLastSelectedTile(tile.x, tile.y);
  };

  const handlePointerEnter = (e) => {
    const state = useMapStore.getState();
    if (state.isEditMode && state.isDragging && !e.shiftKey) {
      if (state.editorTool === 'erase') state.removeTile(tile.x, tile.y);
      else if (state.editorTool === 'paint') state.addTile(tile.x, tile.y);
    }
  };

  const tags = tile.tags || [];
  const contents = tile.contents || [];
  const isNGPlus = tags.includes('NG+');
  const isHidden = tags.includes('Hidden');
  const isBoss = tags.includes('BossRoom');
  const hasCollectibleOrCherub = contents.some(
    (c) =>
      !c.unused &&
      (c.type === 'collectible' ||
        c.type === 'cherub' ||
        c.type === 'chest' ||
        c.type === 'confessor' ||
        c.type === 'upgrade')
  );

  const completion = useMapStore((s) => s.completionState[tile.id]);
  const isSaveActive = useSaveStore((s) => s.isLoaded);
  const spoilerMode = useSaveStore((s) => s.spoilerMode);
  const isRevealed = completion?.revealed;
  const isHiddenMode = isSaveActive && spoilerMode === 'hidden';
  const isOpaqueHiddenTile = isHiddenMode && !isRevealed;

  if (!isEditMode) {
    if (isNGPlus && !activeFilters.showNGPlus) return null;
    if (isBoss && !activeFilters.showBosses) return null;

    if (activeFilters.showOnlyRevealed && !isRevealed) return null;
    if (activeFilters.showUntouched && isRevealed) return null;
  }

  const showDot =
    !isOpaqueHiddenTile &&
    (!isHiddenMode || allContentComplete) &&
    (isBoss || (activeFilters.showCollectibles && hasCollectibleOrCherub));

  const classes = [
    styles.tile,
    isSelected ? styles.tileSelected : '',
    !isOpaqueHiddenTile && (!isHiddenMode || allContentComplete) && isBoss ? styles.bossRoom : '',
    !isOpaqueHiddenTile && !isHiddenMode && isHidden ? styles.hidden : '',
    !isOpaqueHiddenTile && (!isHiddenMode || allContentComplete) && activeFilters.showCollectibles && hasCollectibleOrCherub
      ? styles.collectible
      : '',
  ]
    .filter(Boolean)
    .join(' ');

  const xMap = tile.x - 2;
  const yMap = 65 - tile.y;
  const xPos = xMap * gridSize;
  const yPos = yMap * gridSize;

  const scale = gridSize / 16;
  const bgWidth = 1472 * scale;
  const bgHeight = 864 * scale;
  const curOffX = -40 * (gridSize / 40);
  const curOffY = -80 * (gridSize / 40);
  const posX = curOffX - xMap * gridSize;
  const posY = curOffY - yMap * gridSize;

  const isVisible =
    !highlightedArea && !highlightedRoom
      ? true
      : highlightedRoom
        ? tile.room === highlightedRoom
        : tile.area === highlightedArea;

  const baseStyle = isOpaqueHiddenTile
    ? {
        backgroundColor: isSelected ? 'rgba(139, 0, 0, 0.4)' : '#0d0f14',
        opacity: isVisible ? 1 : 0,
        pointerEvents: isVisible ? 'auto' : 'none',
        left: `${xPos}px`,
        top: `${yPos}px`,
        width: `${gridSize}px`,
        height: `${gridSize}px`,
        border: isSelected ? '2px solid #d4af37' : '1px dashed rgba(138, 109, 59, 0.28)',
        zIndex: isSelected ? 10 : 1,
      }
    : {
        backgroundImage: `url('/blasphemous-cvstodia-in-game-map-pc-map.png')`,
        backgroundSize: `${bgWidth}px ${bgHeight}px`,
        backgroundPosition: `${posX}px ${posY}px`,
        backgroundRepeat: 'no-repeat',
        backgroundColor: isSelected ? 'rgba(139, 0, 0, 0.4)' : 'transparent',
        opacity: isVisible ? 1 : 0,
        filter: isSelected
          ? 'brightness(1.8) sepia(0.2)'
          : isSaveActive && !isRevealed && !activeFilters.showUntouched
            ? 'brightness(0.3) grayscale(0.8)'
            : 'none',
        pointerEvents: isVisible ? 'auto' : 'none',
        left: `${xPos}px`,
        top: `${yPos}px`,
        width: `${gridSize}px`,
        height: `${gridSize}px`,
        border: isSelected ? '2px solid #d4af37' : 'none',
        zIndex: isSelected ? 10 : 1,
        transition: 'filter 0.15s ease, background-color 0.15s ease, border 0.15s ease',
      };

  const handlePointerEnterEnhanced = (e) => {
    handlePointerEnter(e);
    const state = useMapStore.getState();
    if (!isOpaqueHiddenTile && tile.room) state.setHoveredRoom(tile.room);
  };

  const handlePointerLeave = () => {
    useMapStore.getState().setHoveredRoom(null);
  };

  const contentNames = contents
    .filter((c) => c.type !== 'landmark' || c.subtype !== 'Normal')
    .map((c) => (c.acquisition ? `${c.name} [${c.acquisition}]` : c.name))
    .join(', ');

  const tooltipTitle = isOpaqueHiddenTile
    ? `Undiscovered Region\n[${tile.x}, ${tile.y}]`
    : isHiddenMode
      ? `${tile.area || 'Unknown Area'}\nRoom: ${tile.room || 'None'}\n[${tile.x}, ${tile.y}]${
          hasPendingContent ? '\nUndiscovered secret / item in room' : allContentComplete ? '\nRoom cleared' : ''
        }`
      : `${tile.area || 'Unknown Area'}\nRoom: ${tile.room || 'None'}\n[${tile.x}, ${tile.y}]${
          contentNames ? `\n${contentNames}` : ''
        }`;

  const dotStyle = isSaveActive
    ? isBoss
      ? hasPendingContent
        ? { background: '#b82929', boxShadow: '0 0 6px rgba(184, 41, 41, 0.9)', border: '1px solid #f0c975' }
        : { background: '#5f7d49', boxShadow: '0 0 4px rgba(95, 125, 73, 0.7)', opacity: 0.8 }
      : hasPendingContent
        ? { background: '#e8be5a', boxShadow: '0 0 6px rgba(232, 190, 90, 0.95)', border: '1px solid #2b1d0e' }
        : allContentComplete
          ? { background: '#5f7d49', boxShadow: '0 0 4px rgba(95, 125, 73, 0.7)', opacity: 0.75 }
          : undefined
    : isBoss
      ? { background: '#a61c1c', boxShadow: '0 0 5px rgba(166, 28, 28, 0.8)' }
      : { background: '#d4af37', boxShadow: '0 0 5px rgba(212, 175, 55, 0.8)' };

  const shrineMarker =
    !isOpaqueHiddenTile && (!isHiddenMode || allContentComplete) && tile.cellType && tile.cellType !== 'Normal'
      ? tile.cellType === 'PrieDieu'
        ? { bg: '#d9822b', label: 'Prie Dieu' }
        : tile.cellType === 'Teleport'
          ? { bg: '#6899a6', label: 'Teleport Mirror' }
          : tile.cellType === 'Confessor'
            ? { bg: '#9e3b5c', label: 'Confessor Statue' }
            : tile.cellType === 'MeaCulpa'
              ? { bg: '#b83232', label: 'Mea Culpa Altar' }
              : null
      : null;

  return (
    <div
      className={classes}
      style={baseStyle}
      onPointerDown={handlePointerDown}
      onPointerEnter={handlePointerEnterEnhanced}
      onPointerLeave={handlePointerLeave}
      onContextMenu={(e) => e.preventDefault()}
      title={tooltipTitle}
      data-room={isOpaqueHiddenTile ? tile.id : tile.room}
      data-wall-top={topState === 'wall'}
      data-wall-bottom={bottomState === 'wall'}
      data-wall-left={leftState === 'wall'}
      data-wall-right={rightState === 'wall'}
    >
      {!isOpaqueHiddenTile && topState === 'wall' && <div className={styles.wallTop} />}
      {!isOpaqueHiddenTile && topState === 'door' && <div className={styles.doorTop} />}
      {!isOpaqueHiddenTile && bottomState === 'wall' && <div className={styles.wallBottom} />}
      {!isOpaqueHiddenTile && bottomState === 'door' && <div className={styles.doorBottom} />}
      {!isOpaqueHiddenTile && leftState === 'wall' && <div className={styles.wallLeft} />}
      {!isOpaqueHiddenTile && leftState === 'door' && <div className={styles.doorLeft} />}
      {!isOpaqueHiddenTile && rightState === 'wall' && <div className={styles.wallRight} />}
      {!isOpaqueHiddenTile && rightState === 'door' && <div className={styles.doorRight} />}
      {shrineMarker && (
        <div
          className={styles.shrineIndicator}
          style={{ background: shrineMarker.bg }}
          title={shrineMarker.label}
        />
      )}
      {showDot && <div className={styles.tagIndicator} style={dotStyle} />}
    </div>
  );
});

Tile.displayName = 'Tile';

export default Tile;
