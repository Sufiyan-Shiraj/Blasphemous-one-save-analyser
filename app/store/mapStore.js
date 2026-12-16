import { create } from 'zustand';
import { sampleArea } from '../data/sampleMapData';

// Load canonical in-game coordinates (x: 3..90, y: 16..65) directly from sampleArea
const initialTiles = {};
if (sampleArea && sampleArea.rooms) {
  sampleArea.rooms.forEach((room) => {
    room.tiles.forEach((tile) => {
      const tx = tile.x !== undefined ? tile.x : tile.local_position?.x;
      const ty = tile.y !== undefined ? tile.y : tile.local_position?.y;

      if (tx !== undefined && ty !== undefined) {
        initialTiles[`${tx}_${ty}`] = {
          ...tile,
          x: tx,
          y: ty,
          id: tile.id || `tile_${tx}_${ty}`,
          area: tile.area || room.area_id || 'Cvstodia Map',
          room: tile.room || room.room_name,
          tags: tile.tags || [],
          contents: tile.contents || [],
        };
      }
    });
  });
}

export const useMapStore = create((set) => ({
  activeFilters: {
    showNGPlus: true,
    showCompleted: true,
    showBosses: true,
    showCollectibles: true,
    showOnlyRevealed: false,
    showUntouched: false,
  },
  selectedTiles: [], // array of selected tile ids
  completionState: {},

  isEditMode: false,
  flatTiles: initialTiles,
  editorAreaName: 'Albero',
  editorRoomName: 'Room 1',
  editorColor: '#c9a24d',
  editorTool: 'paint',
  isDragging: false,
  hoverCoords: { x: 0, y: 0 },
  showGridLines: true,
  showBackgroundImage: true,
  globalTileOpacity: 1.0,
  gridSize: 40,
  bgOffsetY: -80,
  hoveredRoom: null,
  sidebarOpen: true,

  highlightedArea: '',
  highlightedRoom: '',

  toggleFilter: (f) =>
    set((s) => {
      const nextFilters = { ...s.activeFilters, [f]: !s.activeFilters[f] };

      // Mutually exclusive save progress filters
      if (f === 'showOnlyRevealed' && nextFilters.showOnlyRevealed) {
        nextFilters.showUntouched = false;
      }
      if (f === 'showUntouched' && nextFilters.showUntouched) {
        nextFilters.showOnlyRevealed = false;
      }

      return { activeFilters: nextFilters };
    }),
  setFilter: (f, val) =>
    set((s) => {
      const nextFilters = { ...s.activeFilters, [f]: val };
      if (f === 'showOnlyRevealed' && val) nextFilters.showUntouched = false;
      if (f === 'showUntouched' && val) nextFilters.showOnlyRevealed = false;
      return { activeFilters: nextFilters };
    }),
  setEditMode: (v) => set({ isEditMode: v }),
  setEditorAreaName: (n) => set({ editorAreaName: n }),
  setEditorRoomName: (n) => set({ editorRoomName: n }),
  setEditorColor: (c) => set({ editorColor: c }),
  setEditorTool: (t) => set({ editorTool: t }),
  setIsDragging: (v) => set({ isDragging: v }),
  setHoverCoords: (coords) => set({ hoverCoords: coords }),
  setShowGridLines: (v) => set({ showGridLines: v }),
  setShowBackgroundImage: (v) => set({ showBackgroundImage: v }),
  setGlobalTileOpacity: (v) => set({ globalTileOpacity: v }),
  setGridSize: (s) => set({ gridSize: s }),
  setHoveredRoom: (r) => set({ hoveredRoom: r }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

  setHighlightedArea: (a) => set({ highlightedArea: a }),
  setHighlightedRoom: (r) => set({ highlightedRoom: r }),

  setSelectedTiles: (ids) => set({ selectedTiles: ids }),
  clearSelection: () => set({ selectedTiles: [], lastSelectedTile: null }),
  addSelectTile: (id) =>
    set((s) => ({
      selectedTiles: s.selectedTiles.includes(id) ? s.selectedTiles : [...s.selectedTiles, id],
    })),
  removeSelectTile: (id) =>
    set((s) => ({ selectedTiles: s.selectedTiles.filter((t) => t !== id) })),

  lastSelectedTile: null,
  setLastSelectedTile: (x, y) => set({ lastSelectedTile: { x, y } }),

  selectBox: (x1, y1, x2, y2) =>
    set((state) => {
      const minX = Math.min(x1, x2);
      const maxX = Math.max(x1, x2);
      const minY = Math.min(y1, y2);
      const maxY = Math.max(y1, y2);
      const newSelection = new Set(state.selectedTiles);

      Object.values(state.flatTiles).forEach((t) => {
        if (t.x >= minX && t.x <= maxX && t.y >= minY && t.y <= maxY) {
          newSelection.add(t.id);
        }
      });
      return { selectedTiles: Array.from(newSelection) };
    }),

  addTile: (x, y) =>
    set((state) => {
      const key = `${x}_${y}`;
      const newTile = {
        id: `tile_${x}_${y}`,
        local_position: { x, y },
        x,
        y,
        color: state.editorColor,
        area: state.editorAreaName,
        room: state.editorRoomName,
        tags: [],
        contents: [],
        openings: { top: null, bottom: null, left: null, right: null },
      };
      return { flatTiles: { ...state.flatTiles, [key]: newTile } };
    }),

  removeTile: (x, y) =>
    set((state) => {
      const key = `${x}_${y}`;
      const newTiles = { ...state.flatTiles };
      delete newTiles[key];
      return { flatTiles: newTiles };
    }),

  updateTilesBulk: (ids, partial) =>
    set((state) => {
      const newTiles = { ...state.flatTiles };
      ids.forEach((id) => {
        const key = Object.keys(newTiles).find((k) => newTiles[k].id === id);
        if (key) {
          newTiles[key] = { ...newTiles[key], ...partial };
        }
      });
      return { flatTiles: newTiles };
    }),

  updateTileOpenings: (id, openings) =>
    set((state) => {
      const newTiles = { ...state.flatTiles };
      const key = Object.keys(newTiles).find((k) => newTiles[k].id === id);
      if (key) {
        newTiles[key] = { ...newTiles[key], openings: { ...newTiles[key].openings, ...openings } };
      }
      return { flatTiles: newTiles };
    }),

  updateCompletion: (tId, d) =>
    set((s) => ({
      completionState: { ...s.completionState, [tId]: { ...s.completionState[tId], ...d } },
    })),

  syncWithSave: (revealedCells) =>
    set(() => {
      const nextCompletion = {};
      revealedCells.forEach((cell) => {
        const key = `tile_${cell.X}_${cell.Y}`;
        nextCompletion[key] = { revealed: true };
      });
      return { completionState: nextCompletion };
    }),

  focusTarget: null,
  focusCoords: (coords) =>
    set((state) => {
      if (!coords || coords.length < 2) return {};
      const [x, y] = coords;
      const targetTile = state.flatTiles[`${x}_${y}`];
      const nextSelected = targetTile
        ? Object.values(state.flatTiles)
            .filter((t) => t.room === targetTile.room)
            .map((t) => t.id)
        : state.selectedTiles;
      return {
        highlightedArea: '',
        highlightedRoom: targetTile?.room || '',
        selectedTiles: nextSelected.length ? nextSelected : targetTile ? [targetTile.id] : [],
        focusTarget: { x, y, ts: Date.now() },
      };
    }),

  clearCompletion: () =>
    set((s) => ({
      completionState: {},
      activeFilters: {
        ...s.activeFilters,
        showOnlyRevealed: false,
        showUntouched: false,
      },
    })),
}));
