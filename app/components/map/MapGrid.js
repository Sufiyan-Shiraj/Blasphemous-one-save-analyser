"use client";

import { useMemo } from 'react';
import Tile from './Tile';
import { useMapStore } from '../../store/mapStore';
import { useSaveStore } from '../../store/saveStore';
import { getSaveStatusSets, isContentCompleted, analyzeSaveProgress } from '../../lib/saveAnalyzer';

export default function MapGrid({ width, height }) {
  const flatTiles = useMapStore((state) => state.flatTiles);
  const isEditMode = useMapStore((state) => state.isEditMode);
  const selectedTiles = useMapStore((state) => state.selectedTiles);
  const activeFilters = useMapStore((state) => state.activeFilters);
  const globalTileOpacity = useMapStore((state) => state.globalTileOpacity);
  const highlightedArea = useMapStore((state) => state.highlightedArea);
  const highlightedRoom = useMapStore((state) => state.highlightedRoom);
  const gridSize = useMapStore((state) => state.gridSize);
  const completionState = useMapStore((state) => state.completionState);
  const saveData = useSaveStore((state) => state.saveData);
  const spoilerMode = useSaveStore((state) => state.spoilerMode);
  const isHiddenMode = Boolean(saveData && spoilerMode === 'hidden');

  const statusSets = useMemo(() => getSaveStatusSets(saveData), [saveData]);
  const saveSummary = useMemo(() => (saveData ? analyzeSaveProgress(saveData) : null), [saveData]);

  const getGridCoords = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scale = rect.width / width;
    const rawX = Math.floor((e.clientX - rect.left) / scale / gridSize);
    const rawY = Math.floor((e.clientY - rect.top) / scale / gridSize);

    // Map raw pixel grid coordinates to canonical in-game coordinates
    return {
      x: rawX + 2,
      y: 65 - rawY,
    };
  };

  const handlePointerDown = (e) => {
    if (!isEditMode) return;
    if (e.shiftKey) return;

    const state = useMapStore.getState();
    state.setIsDragging(true);

    if (state.editorTool === 'select') {
      state.clearSelection();
    }

    if (state.editorTool !== 'select') {
      const { x, y } = getGridCoords(e);
      if (state.editorTool === 'paint') state.addTile(x, y);
      else if (state.editorTool === 'erase') state.removeTile(x, y);
    }
  };

  const handlePointerMove = (e) => {
    if (!isEditMode) return;
    const { x, y } = getGridCoords(e);

    const state = useMapStore.getState();
    state.setHoverCoords({ x, y });

    if (state.isDragging && !e.shiftKey) {
      if (state.editorTool === 'paint') state.addTile(x, y);
      else if (state.editorTool === 'erase') state.removeTile(x, y);
    }
  };

  const handlePointerUp = () => {
    if (isEditMode) {
      useMapStore.getState().setIsDragging(false);
    }
  };

  const tilesList = Object.values(flatTiles);

  return (
    <div
      style={{
        width: `${width}px`,
        height: `${height}px`,
        position: 'relative',
        touchAction: 'none',
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onDragStart={(e) => e.preventDefault()}
    >
      {tilesList.map((tile) => {
        const getNeighbor = (dx, dy) => flatTiles[`${tile.x + dx}_${tile.y + dy}`];

        const processEdge = (dirIdx, dirName, neighbor, oppDirIdx, oppDirName) => {
          const manual = tile.openings?.[dirName];
          const neighborManual = neighbor ? neighbor.openings?.[oppDirName] : null;

          if (manual === true || neighborManual === true) {
            if (!neighbor || neighbor.room !== tile.room) return 'door';
            return 'open';
          }
          if (manual === false || neighborManual === false) return 'wall';

          if (isHiddenMode && !completionState[tile.id]?.revealed) return 'none';

          const hasDoor = Boolean(tile.doors?.[dirIdx]) || Boolean(neighbor?.doors?.[oppDirIdx]);
          if (hasDoor) return 'door';

          const hasWall = Boolean(tile.walls?.[dirIdx]) || Boolean(neighbor?.walls?.[oppDirIdx]);
          if (hasWall || !neighbor) return 'wall';
          if (neighbor.room === tile.room) return 'open';
          return 'wall';
        };

        // Neighbor offsets for inverted Y axis (in-game Y increases upwards)
        const topNeighbor = getNeighbor(0, 1);
        const bottomNeighbor = getNeighbor(0, -1);
        const leftNeighbor = getNeighbor(-1, 0);
        const rightNeighbor = getNeighbor(1, 0);

        const isTileVis = (t) => {
          if (!t) return false;
          if (isEditMode) return true;
          if (t.tags?.includes('NG+') && !activeFilters.showNGPlus) return false;
          if (t.tags?.includes('BossRoom') && !activeFilters.showBosses) return false;

          const isRevealed = completionState[t.id]?.revealed;
          if (activeFilters.showOnlyRevealed && !isRevealed) return false;
          if (activeFilters.showUntouched && isRevealed) return false;

          return true;
        };

        const isTileHighlighted = (t) => {
          if (!t) return false;
          let dimmed = false;
          if (highlightedArea && t.area !== highlightedArea) dimmed = true;
          if (highlightedRoom && t.room !== highlightedRoom) dimmed = true;
          return !dimmed;
        };

        const ownsEdge = (t1, t2, preferT1) => {
          if (!t2) return true;
          if (!isTileVis(t2)) return true;
          const h1 = isTileHighlighted(t1);
          const h2 = isTileHighlighted(t2);
          if (h1 && !h2) return true;
          if (!h1 && h2) return false;
          return preferT1;
        };

        const topState = ownsEdge(tile, topNeighbor, false)
          ? processEdge(0, 'top', topNeighbor, 1, 'bottom')
          : 'none';
        const bottomState = ownsEdge(tile, bottomNeighbor, true)
          ? processEdge(1, 'bottom', bottomNeighbor, 0, 'top')
          : 'none';
        const leftState = ownsEdge(tile, leftNeighbor, false)
          ? processEdge(2, 'left', leftNeighbor, 3, 'right')
          : 'none';
        const rightState = ownsEdge(tile, rightNeighbor, true)
          ? processEdge(3, 'right', rightNeighbor, 2, 'left')
          : 'none';

        const isSelected = selectedTiles.includes(tile.id);

        // Compute content completion badge when save is loaded
        let hasPendingContent = false;
        let allContentComplete = false;
        const trackedStates = [];
        if (statusSets && tile.contents?.length) {
          tile.contents.forEach((c) => {
            const st = isContentCompleted(c, statusSets, saveSummary);
            if (st !== null) {
              trackedStates.push(st);
            }
          });
          if (trackedStates.length > 0) {
            hasPendingContent = trackedStates.some((v) => v === false);
            allContentComplete = trackedStates.every((v) => v === true);
          }
        }

        return (
          <Tile
            key={tile.id}
            tile={tile}
            isSelected={isSelected}
            isEditMode={isEditMode}
            activeFilters={activeFilters}
            globalTileOpacity={globalTileOpacity}
            highlightedArea={highlightedArea}
            highlightedRoom={highlightedRoom}
            gridSize={gridSize}
            topState={topState}
            bottomState={bottomState}
            leftState={leftState}
            rightState={rightState}
            hasPendingContent={hasPendingContent}
            allContentComplete={allContentComplete}
          />
        );
      })}
    </div>
  );
}
