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

  flatTiles: initialTiles,
  gridSize: 40,
  hoveredRoom: null,
  sidebarOpen: true,
  mobileSheetOpen: false,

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
  setHoveredRoom: (r) => set({ hoveredRoom: r }),
  setSidebarOpen: (v) => set({ sidebarOpen: v }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setMobileSheetOpen: (v) => set({ mobileSheetOpen: v }),

  setHighlightedArea: (a) => set({ highlightedArea: a }),
  setHighlightedRoom: (r) => set({ highlightedRoom: r }),

  setSelectedTiles: (ids) => set({ selectedTiles: ids }),
  clearSelection: () => set({ selectedTiles: [], lastSelectedTile: null, mobileSheetOpen: false }),

  lastSelectedTile: null,
  setLastSelectedTile: (x, y) => set({ lastSelectedTile: { x, y } }),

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
        mobileSheetOpen: Boolean(targetTile),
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
