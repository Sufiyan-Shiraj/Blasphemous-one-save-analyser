import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { ITEM_MANUAL_KEY } from '../data/worldCatalog';

const emptySubscribe = () => () => {};
export const useIsClient = () => useSyncExternalStore(emptySubscribe, () => true, () => false);

const safeStorage = (kind) => ({
  getItem: (name) => {
    if (typeof window === 'undefined') return null;
    try {
      return window[kind].getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    if (typeof window === 'undefined') return;
    try {
      window[kind].setItem(name, value);
    } catch {
      // Gracefully fall back to in-memory if quota is exceeded
    }
  },
  removeItem: (name) => {
    if (typeof window === 'undefined') return;
    try {
      window[kind].removeItem(name);
    } catch {
      // Ignore storage errors
    }
  },
});

const safeSessionStorage = safeStorage('sessionStorage');
const safeLocalStorage = safeStorage('localStorage');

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

const LEGACY_KEYS = [
  'blasphemous_beads',
  'blasphemous_prayers',
  'blasphemous_relics',
  'blasphemous_bones',
  'blasphemous_hearts',
];

export const useManualStore = create(
  persist(
    (set, get) => ({
      manualMode: false,
      manualKeys: [],
      activeStages: [],
      showOnlyMissing: false,

      setManualMode: (v) => set({ manualMode: Boolean(v) }),
      toggleManualMode: () => set((s) => ({ manualMode: !s.manualMode })),

      toggleManualKey: (key) =>
        set((s) => {
          const exists = s.manualKeys.includes(key);
          return {
            manualKeys: exists
              ? s.manualKeys.filter((k) => k !== key)
              : [...s.manualKeys, key],
          };
        }),

      setStatUpgradeCount: (stat, count) =>
        set((s) => {
          const prefix = `upg:${stat}:`;
          const filtered = s.manualKeys.filter((k) => !k.startsWith(prefix));
          const added = [];
          for (let i = 1; i <= count; i += 1) {
            added.push(`${prefix}${i}`);
          }
          return { manualKeys: [...filtered, ...added] };
        }),

      importKeysToManual: (keys) =>
        set({
          manualMode: true,
          manualKeys: Array.from(new Set(keys)),
        }),

      clearManualKeys: () => {
        if (typeof window !== 'undefined') {
          LEGACY_KEYS.forEach((lk) => safeLocalStorage.removeItem(lk));
        }
        set({ manualKeys: [] });
      },

      toggleStage: (stageId) =>
        set((s) => ({
          activeStages: s.activeStages.includes(stageId)
            ? s.activeStages.filter((id) => id !== stageId)
            : [...s.activeStages, stageId],
        })),
      clearStages: () => set({ activeStages: [] }),
      setShowOnlyMissing: (v) => set({ showOnlyMissing: Boolean(v) }),
      toggleShowOnlyMissing: () => set((s) => ({ showOnlyMissing: !s.showOnlyMissing })),

      migrateLegacyItems: (items = [], storageKey) => {
        if (typeof window === 'undefined' || !storageKey) return;
        const raw = safeLocalStorage.getItem(storageKey);
        if (!raw) return;
        try {
          const parsed = JSON.parse(raw);
          const current = new Set(get().manualKeys);
          let changed = false;
          items.forEach((item) => {
            if (parsed?.[item.name] && item.id) {
              const mk = ITEM_MANUAL_KEY(item.id);
              if (!current.has(mk)) {
                current.add(mk);
                changed = true;
              }
            }
          });
          if (changed) set({ manualKeys: Array.from(current) });
          safeLocalStorage.removeItem(storageKey);
        } catch {
          // Ignore malformed legacy storage
        }
      },
    }),
    {
      name: 'blasphemous_manual_v1',
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (state) => ({
        manualMode: state.manualMode,
        manualKeys: state.manualKeys,
        activeStages: state.activeStages,
        showOnlyMissing: state.showOnlyMissing,
      }),
    }
  )
);
