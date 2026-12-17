"use client";

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSaveStore, useManualStore, useIsClient } from '../../store/saveStore';
import { NAME_TO_ID, ID_TO_NAME } from '../../data/id_mapping';
import {
  ITEM_MANUAL_KEY,
  MISSABLE_META_BY_KEY,
  getCoordsForKey,
  getPctWeight,
  getStageForKey,
} from '../../data/worldCatalog';
import HintBanner from './HintBanner';
import StageFilterBar from './StageFilterBar';
import BackToTop from './BackToTop';
import { MapPin, AlertTriangle } from 'lucide-react';

export default function ItemChecklist({
  title,
  subtitle,
  items,
  detailsData,
  storageKey,
  categories = [],
  detailLabels = { primary: 'Effect', secondary: 'Location' },
  children = null,
}) {
  const isClient = useIsClient();
  const { isLoaded, saveData, spoilerMode } = useSaveStore();
  const {
    manualMode,
    manualKeys,
    activeStages,
    showOnlyMissing,
    toggleManualKey,
    setManualMode,
  } = useManualStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTags, setActiveTags] = useState(new Set());
  const [logicMode, setLogicMode] = useState('AND');
  const [openPanels, setOpenPanels] = useState(new Set());
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    useManualStore.getState().migrateLegacyItems(items, storageKey);
  }, [items, storageKey]);

  const activeSave = isClient && isLoaded && Boolean(saveData);
  const useManual = isClient && (manualMode || !activeSave);
  const isHiddenMode = activeSave && !manualMode && spoilerMode === 'hidden';
  const manualKeySet = useMemo(() => new Set(manualKeys || []), [manualKeys]);

  // Derive owned items + bone delivery status from uploaded .save
  const saveOwnership = useMemo(() => {
    if (!activeSave || !saveData) return null;
    const ce = saveData.commonElements || {};
    const inventory = ce.ID_INVENTORY || {};
    const flags = ce.ID_EVENT_MANAGER?.flags || {};
    const allOwned = new Set([
      ...(inventory.ownBeads || []),
      ...(inventory.ownPrayers || []),
      ...(inventory.ownRellics || []),
      ...(inventory.ownCollectibleItems || []),
      ...(inventory.ownSwords || []),
      ...(inventory.ownQuestItems || []),
    ]);

    const ownedMap = {};
    const stageMap = {};
    const deliveredMap = {};
    items.forEach((item) => {
      const candidateIds = item.aliasIds || [item.id || NAME_TO_ID[item.name]].filter(Boolean);
      const matchedId = candidateIds.find((id) => allOwned.has(id));
      if (matchedId) {
        ownedMap[item.name] = true;
        if (item.aliasIds && item.aliasIds.length > 1) {
          stageMap[item.name] = ID_TO_NAME[matchedId] || matchedId;
        }
        if (matchedId.startsWith('CO') && flags[`CLAIMED_${matchedId}`]) {
          deliveredMap[item.name] = true;
        }
      }
    });
    return { ownedMap, stageMap, deliveredMap };
  }, [activeSave, saveData, items]);

  const checkedItems = useMemo(() => {
    if (useManual) {
      const map = {};
      items.forEach((item) => {
        const key = ITEM_MANUAL_KEY(item.id || NAME_TO_ID[item.name] || item.name);
        if (manualKeySet.has(key)) map[item.name] = true;
      });
      return map;
    }
    return saveOwnership?.ownedMap || {};
  }, [useManual, items, manualKeySet, saveOwnership]);

  const toggleCheck = (item) => {
    if (activeSave && !manualMode) return;
    if (!manualMode) setManualMode(true);
    const key = ITEM_MANUAL_KEY(item.id || NAME_TO_ID[item.name] || item.name);
    toggleManualKey(key);
  };

  const toggleTag = (tag) => {
    const newTags = new Set(activeTags);
    if (newTags.has(tag)) newTags.delete(tag);
    else newTags.add(tag);
    setActiveTags(newTags);
  };

  const togglePanel = (name) => {
    const newPanels = new Set();
    if (!openPanels.has(name)) newPanels.add(name);
    setOpenPanels(newPanels);
  };

  const effectiveMissingOnly = showOnlyMissing || statusFilter === 'unchecked';

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const isChecked = !!checkedItems[item.name];
      if (isHiddenMode && !isChecked) return false;
      if (effectiveMissingOnly && isChecked) return false;

      const matchSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      let matchStatus = true;
      if (statusFilter === 'checked') matchStatus = isChecked;
      else if (statusFilter === 'unchecked') matchStatus = !isChecked;

      let matchTags = true;
      if (activeTags.size > 0 && item.tags) {
        const selectedTagsArray = Array.from(activeTags);
        if (logicMode === 'AND') {
          matchTags = selectedTagsArray.every((tag) => item.tags.includes(tag));
        } else {
          matchTags = selectedTagsArray.some((tag) => item.tags.includes(tag));
        }
      }

      let matchStage = true;
      if (activeStages.length > 0) {
        const st = getStageForKey(item.aliasIds || item.id, item.tags);
        matchStage = activeStages.includes(st);
      }

      return matchSearch && matchStatus && matchTags && matchStage;
    });
  }, [searchTerm, statusFilter, activeTags, logicMode, activeStages, effectiveMissingOnly, checkedItems, items, isHiddenMode]);

  const checkedVisible = filteredItems.filter((i) => checkedItems[i.name]).length;
  const totalVisible = isHiddenMode ? items.length : filteredItems.length;
  const hiddenLockedCount = isHiddenMode ? items.filter((i) => !checkedItems[i.name]).length : 0;
  const progressPercent = totalVisible > 0 ? (checkedVisible / totalVisible) * 100 : 0;

  const progressStyle = {
    width: `${progressPercent}%`,
    background:
      totalVisible > 0 && checkedVisible === totalVisible
        ? 'linear-gradient(90deg, #9c7933, #e3c16f)'
        : 'linear-gradient(90deg, #5c0d0d, #a11d1d, #c9a24d)',
    boxShadow:
      totalVisible > 0 && checkedVisible === totalVisible
        ? '0 0 14px rgba(227, 193, 111, 0.45)'
        : '0 0 10px rgba(161, 29, 29, 0.45)',
  };

  const clearAll = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setActiveTags(new Set());
    setLogicMode('AND');
  };

  const formatTag = (tag) => {
    if (tag === 'ng-plus') return 'NG+';
    if (tag === 'true-ending') return 'True Ending';
    return tag.charAt(0).toUpperCase() + tag.slice(1);
  };

  if (!isClient) return <div className="container" style={{ minHeight: '100vh' }}>{children}</div>;

  return (
    <div className="container">
      <header>
        <h1>{title}</h1>
        <p className="subtitle">{subtitle}</p>
        {activeSave && !manualMode && (
          <p style={{ color: '#c9a24d', fontSize: '0.92rem', margin: '6px 0 0' }}>
            Synced live with uploaded Save File ({isHiddenMode ? 'Spoiler-Free Hidden Mode' : 'Full Unlocked Mode'}).{' '}
            <Link href="/" style={{ color: '#e3c16f', textDecoration: 'underline' }}>Manage save in Hub</Link>
          </p>
        )}
        {manualMode && (
          <p style={{ color: '#e3c16f', fontSize: '0.9rem', margin: '6px 0 0' }}>
            Manual Tracking Mode active — click checkboxes to mark items in browser storage.
          </p>
        )}
        {toastMsg && <div className="inline-toast">{toastMsg}</div>}

        <HintBanner compact />
        <StageFilterBar
          onCopiedToast={(msg) => {
            setToastMsg(msg);
            setTimeout(() => setToastMsg(''), 3200);
          }}
        />

        <div className="search-container">
          <input
            type="text"
            placeholder={`Search for ${title.toLowerCase()}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            autoComplete="off"
          />
          <span className="search-icon">⚲</span>
        </div>

        <div className="filter-section">
          <div className="filter-group">
            <span className="filter-label">Status:</span>
            <div className="filter-chips">
              <button className={`chip ${statusFilter === 'all' ? 'active' : ''}`} onClick={() => setStatusFilter('all')}>All</button>
              <button className={`chip ${statusFilter === 'checked' ? 'active' : ''}`} onClick={() => setStatusFilter('checked')}>Checked</button>
              <button className={`chip ${statusFilter === 'unchecked' ? 'active' : ''}`} onClick={() => setStatusFilter('unchecked')}>Unchecked</button>
            </div>
          </div>

          {categories.length > 0 && (
            <div className="filter-group">
              <span className="filter-label">Categories:</span>
              <div className="filter-chips">
                {categories.map((tag) => (
                  <button
                    key={tag}
                    className={`chip ${activeTags.has(tag) ? 'active' : ''}`}
                    onClick={() => toggleTag(tag)}
                  >
                    {formatTag(tag)}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="filter-controls">
            <div className="logic-toggle-container" title="Determine how multiple categories combine">
              <span>Logic:</span>
              <div className="logic-switch">
                <span className={`logic-option ${logicMode === 'AND' ? 'active' : ''}`} onClick={() => setLogicMode('AND')}>AND</span>
                <span className={`logic-option ${logicMode === 'OR' ? 'active' : ''}`} onClick={() => setLogicMode('OR')}>OR</span>
              </div>
            </div>
            <button className="clear-btn" onClick={clearAll}>Clear All</button>
          </div>
        </div>

        <div className="progress-section">
          <div className="progress-bar-container">
            <div className="progress-bar" style={progressStyle}></div>
          </div>
          <span>{checkedVisible} / {totalVisible}</span>
        </div>
      </header>

      <main>
        <ul className="bead-list">
          {filteredItems.map((item) => {
            const data =
              (detailsData && detailsData[item.name]) ||
              (detailsData?.Data && detailsData.Data[item.name]);
            const isOpen = openPanels.has(item.name);
            const itemId = item.id || data?.id || NAME_TO_ID[item.name];
            const stageLabel = !manualMode ? saveOwnership?.stageMap?.[item.name] : null;
            const isDeliveredBone = !manualMode && saveOwnership?.deliveredMap?.[item.name];
            const isChecked = !!checkedItems[item.name];
            const coords = getCoordsForKey(item.aliasIds || itemId);
            const pctWeight = getPctWeight(item.aliasIds || itemId);
            const missableNote = MISSABLE_META_BY_KEY[itemId];
            const readOnlySave = activeSave && !manualMode;

            return (
              <li key={item.id || item.name} className="bead-item">
                <div className="item-main">
                  {data?.thumb && (
                    <img
                      src={data.thumb}
                      className="bead-thumb"
                      alt={item.name}
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  )}
                  <label className="checkbox-container" style={{ cursor: readOnlySave ? 'default' : 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleCheck(item)}
                      readOnly={readOnlySave}
                    />
                    <span className="checkmark"></span>
                    <span className="item-name">
                      {item.name}
                      {pctWeight > 0 && (!isHiddenMode || isChecked) && (
                        <span className="tag pct-badge">+{pctWeight}%</span>
                      )}
                      {stageLabel && stageLabel !== item.name && (
                        <span className="tag" style={{ color: '#e3c16f', borderColor: '#7d6235' }}>
                          Held: {stageLabel}
                        </span>
                      )}
                      {itemId?.startsWith('CO') && isChecked && !manualMode && (
                        <span
                          className="tag"
                          style={{
                            color: isDeliveredBone ? '#8fb973' : '#e3c16f',
                            borderColor: isDeliveredBone ? '#4e6b3d' : '#7d6235',
                          }}
                        >
                          {isDeliveredBone ? 'Ossuary Placed' : 'Held in Bag'}
                        </span>
                      )}
                      {(item.tags?.includes('missable') || missableNote) && (!isHiddenMode || isChecked) && (
                        <span className="tag missable-badge" title={missableNote || 'Can be permanently missed'}>
                          <AlertTriangle size={10} style={{ verticalAlign: 'middle', marginRight: '3px' }} />
                          Missable
                        </span>
                      )}
                      {item.tags
                        ?.filter((t) => t !== 'normal' && t !== 'missable')
                        .map((t) => (
                          <span key={t} className={`tag ${t === 'ng-plus' ? 'ng-plus' : ''}`}>
                            {formatTag(t)}
                          </span>
                        ))}
                    </span>
                  </label>
                  <button
                    className={`details-toggle ${isOpen ? 'active' : ''}`}
                    onClick={() => togglePanel(item.name)}
                    aria-label={`Toggle details for ${item.name}`}
                  >
                    &gt;
                  </button>
                </div>

                <div className={`details-panel ${isOpen ? 'open' : ''}`}>
                  {data ? (
                    <div className="details-content">
                      <div className="details-header">
                        {data.thumb && (
                          <img
                            src={data.thumb}
                            className="bead-large"
                            alt={item.name}
                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                          />
                        )}
                        <div className="details-title-row">
                          <span className="bead-info-label">Item {itemId ? `(${itemId})` : ''}</span>
                          <span className="bead-info-value">{item.name}</span>
                        </div>
                      </div>
                      {missableNote && (
                        <div className="bead-info-row" style={{ color: '#e6a095' }}>
                          <span className="bead-info-label" style={{ color: '#cf7267' }}>Missable Warning</span>
                          <span className="bead-info-value">{missableNote}</span>
                        </div>
                      )}
                      {data.effect && (
                        <div className="bead-info-row">
                          <span className="bead-info-label">{detailLabels.primary}</span>
                          <span className="bead-info-value">{data.effect}</span>
                        </div>
                      )}
                      {data.location && (
                        <div className="bead-info-row">
                          <span className="bead-info-label">{detailLabels.secondary}</span>
                          <span className="bead-info-value">{data.location}</span>
                        </div>
                      )}
                      {data.lore && (
                        <div className="bead-info-row">
                          <span className="bead-info-label">Lore</span>
                          <span className="bead-info-value" style={{ fontStyle: 'italic', opacity: 0.85 }}>{data.lore}</span>
                        </div>
                      )}
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
                        {coords && (!isHiddenMode || isChecked) && (
                          <Link href={`/map?x=${coords.x}&y=${coords.y}`} className="map-btn">
                            <MapPin size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                            Locate on Map [{coords.x}, {coords.y}]
                          </Link>
                        )}
                        {data.map && (
                          <a href={data.map} target="_blank" rel="noreferrer" className="map-btn">
                            View Wiki Page
                          </a>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="details-content">No further details unearthed for this item.</div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        {isHiddenMode && hiddenLockedCount > 0 && (
          <div className="spoiler-redacted-card">
            <strong>{hiddenLockedCount}</strong> undiscovered {title.toLowerCase()} hidden in Spoiler-Free Mode — follow the progression hint above or toggle <strong>Mode: Unlocked</strong> in the navigation bar to view names &amp; locations.
          </div>
        )}

        {children}
      </main>

      <footer>
        <p>For twisted are the paths of the Miracle.</p>
      </footer>

      <BackToTop />
    </div>
  );
}
