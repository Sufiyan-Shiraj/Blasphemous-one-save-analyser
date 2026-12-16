import { create } from 'zustand';

export const useSaveStore = create((set, get) => ({
  saveData: null,
  fileName: null,
  isLoaded: false,
  spoilerMode: 'hidden', // 'hidden' (spoiler-free hints only) | 'unlocked' (full map & item reveal)

  setSaveData: (data, fileName = null) =>
    set({ saveData: data, fileName, isLoaded: true, spoilerMode: 'hidden' }),
  clearSaveData: () =>
    set({ saveData: null, fileName: null, isLoaded: false, spoilerMode: 'hidden' }),
  setSpoilerMode: (mode) =>
    set({ spoilerMode: mode === 'unlocked' ? 'unlocked' : 'hidden' }),
  toggleSpoilerMode: () =>
    set((s) => ({ spoilerMode: s.spoilerMode === 'hidden' ? 'unlocked' : 'hidden' })),

  // Merge revealed cells across all map layers (Cvstodia, CvstodiaDLC2, CvstodiaDLC3, etc.)
  getRevealedCells: () => {
    const data = get().saveData;
    if (!data) return [];
    const maps = data.commonElements?.ID_NEW_MAPS?.Maps || {};
    const merged = [];
    Object.values(maps).forEach((m) => {
      if (Array.isArray(m?.RevealedCells)) {
        merged.push(...m.RevealedCells);
      }
    });
    return merged;
  },

  getOwnedItems: (category) => {
    const data = get().saveData;
    if (!data) return [];
    const inventory = data.commonElements?.ID_INVENTORY || {};
    switch (category) {
      case 'beads': return inventory.ownBeads || [];
      case 'prayers': return inventory.ownPrayers || [];
      case 'relics': return inventory.ownRellics || [];
      case 'bones': return inventory.ownCollectibleItems || [];
      case 'hearts':
      case 'swords': return inventory.ownSwords || [];
      case 'quests': return inventory.ownQuestItems || [];
      default: return [];
    }
  }
}));
