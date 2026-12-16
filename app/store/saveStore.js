import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const emptySubscribe = () => () => {};
export const useIsClient = () => useSyncExternalStore(emptySubscribe, () => true, () => false);

const safeSessionStorage = {
  getItem: (name) => {
    if (typeof window === 'undefined') return null;
    try {
      return window.sessionStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(name, value);
    } catch {
      // Gracefully fall back to in-memory only if quota is exceeded
    }
  },
  removeItem: (name) => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.removeItem(name);
    } catch {
      // Ignore storage errors
    }
  },
};

export const useSaveStore = create(
  persist(
    (set, get) => ({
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
      },
    }),
    {
      name: 'blasphemous_save_session_v1',
      storage: createJSONStorage(() => safeSessionStorage),
      partialize: (state) => ({
        saveData: state.saveData,
        fileName: state.fileName,
        isLoaded: state.isLoaded,
        spoilerMode: state.spoilerMode,
      }),
    }
  )
);
