"use client";

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useSaveStore, useManualStore, useIsClient } from '../store/saveStore';
import { analyzeSaveProgress, computeManualAnalysis } from '../lib/saveAnalyzer';
import { GAME_DATA } from '../data/gameData';
import {
  FLAG_MANUAL_KEY,
  CHERUB_MANUAL_KEY,
  TP_MANUAL_KEY,
  SKILL_MANUAL_KEY,
  QUEST_STEP_MANUAL_KEY,
  QUEST_ITEM_MANUAL_KEY,
  ACH_MANUAL_KEY,
  PEN_MANUAL_KEY,
  MISSABLE_META_BY_KEY,
  getCoordsForKey,
  getStageForKey,
} from '../data/worldCatalog';
import HintBanner from './shared/HintBanner';
import StageFilterBar from './shared/StageFilterBar';
import RawSaveViewer from './shared/RawSaveViewer';
import BackToTop from './shared/BackToTop';
import { CheckCircle2, XCircle, Upload, CheckSquare, MapPin, AlertTriangle, ScrollText } from 'lucide-react';

const VALID_TABS = new Set(['audit', 'bosses', 'quests', 'cherubs', 'skills', 'questItems', 'achievements', 'raw']);

export default function ProgressClient() {
  const isClient = useIsClient();
  const searchParams = useSearchParams();
  const { isLoaded, saveData, fileName, spoilerMode } = useSaveStore();
  const {
    manualMode,
    manualKeys,
    activeStages,
    showOnlyMissing,
    toggleManualKey,
    setManualMode,
    setStatUpgradeCount,
  } = useManualStore();

  const urlTab = searchParams.get('tab');
  const [tabOverride, setTabOverride] = useState({ forUrl: null, tab: null });
  const [cherubFilter, setCherubFilter] = useState('all');
  const [toastMsg, setToastMsg] = useState('');

  const activeSave = isClient && isLoaded && Boolean(saveData);
  const useManual = isClient && manualMode;
  const isHiddenMode = activeSave && !manualMode && spoilerMode === 'hidden';
  const defaultUrlTab = VALID_TABS.has(urlTab) && (urlTab !== 'raw' || activeSave) ? urlTab : 'audit';
  const activeTab =
    tabOverride.forUrl === urlTab &&
    tabOverride.tab &&
    (tabOverride.tab !== 'raw' || activeSave)
      ? tabOverride.tab
      : defaultUrlTab;

  const analysis = useMemo(() => {
    if (!isClient) return null;
    if (useManual) return computeManualAnalysis(manualKeys);
    if (activeSave && saveData) return analyzeSaveProgress(saveData);
    return null;
  }, [isClient, useManual, manualKeys, activeSave, saveData]);

  const questItems = useMemo(
    () =>
      Object.values(GAME_DATA.itemsById)
        .filter((it) => it.type === 'QuestItem')
        .sort((a, b) => a.id.localeCompare(b.id)),
    []
  );

  if (!isClient) {
    return <div className="progress-wide-container" style={{ minHeight: '70vh' }} />;
  }

  if (!analysis) {
    return (
      <div className="progress-wide-container" style={{ textAlign: 'center', padding: '52px 24px' }}>
        <h1>100% / 150% Tracker</h1>
        <p className="subtitle">No Save File Loaded</p>
        <p style={{ color: '#9e8f77', maxWidth: '560px', margin: '18px auto 26px' }}>
          Upload your Blasphemous <code>.save</code> file in the Hub for instant analysis, or turn on Manual Mode to track bosses, 38 Cherubs, NPC quests, shrines, skills, and achievements by hand.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="action-gold-btn" onClick={() => setManualMode(true)}>
            <CheckSquare size={16} /> Start Manual Mode Here
          </button>
          <Link href="/" className="action-gold-btn">
            <Upload size={16} /> Go to Hub to Upload Save
          </Link>
        </div>
      </div>
    );
  }

  const stageMatches = (keyOrStage, explicitStage = null) => {
    if (activeStages.length === 0) return true;
    const st = explicitStage || getStageForKey(keyOrStage);
    return activeStages.includes(st);
  };

  const renderLocateLink = (keyOrCoords, unlocked) => {
    if (isHiddenMode && !unlocked) return null;
    const loc = Array.isArray(keyOrCoords)
      ? { x: keyOrCoords[0], y: keyOrCoords[1] }
      : getCoordsForKey(keyOrCoords);
    if (!loc) return null;
    return (
      <Link href={`/map?x=${loc.x}&y=${loc.y}`} className="mini-map-link" title={`View [${loc.x}, ${loc.y}] on Map`}>
        <MapPin size={11} /> [{loc.x}, {loc.y}]
      </Link>
    );
  };

  const filteredCherubs = analysis.cherubChecks.filter((c) => {
    if (isHiddenMode && !c.rescued) return false;
    if (showOnlyMissing && c.rescued) return false;
    if (!stageMatches(c.id)) return false;
    if (cherubFilter === 'rescued') return c.rescued;
    if (cherubFilter === 'missing') return !c.rescued;
    return true;
  });

  const auditMissingCards = isHiddenMode
    ? (() => {
        const groups = {};
        analysis.missingFor100.forEach((m) => {
          let key = 'Remaining Progress';
          if (m.label.startsWith('Map Exploration')) key = `Map Exploration (${analysis.counts.revealedBase}/${analysis.counts.totalBaseCells} cells)`;
          else if (m.label.startsWith('Boss:') || m.label.startsWith('Confessor:') || m.label.startsWith('Ending:')) key = 'Undiscovered Bosses, Confessors & Endings';
          else if (m.label.startsWith('Teleport Shrine:')) key = 'Undiscovered Teleport Shrines';
          else if (m.label.startsWith('Life ') || m.label.startsWith('Fervour ') || m.label.startsWith('Mea Culpa ')) key = 'Remaining Shrine Stat Upgrades';
          else if (m.label.startsWith('Ossuary Bones')) key = `Ossuary Bones (${analysis.counts.bonesOwned}/44)`;
          else if (m.label.startsWith('Base Relics')) key = 'Undiscovered Base Beads / Prayers / Relics / Hearts';
          if (!groups[key]) groups[key] = { label: key, missingPct: 0, count: 0 };
          groups[key].missingPct += m.missingPct;
          groups[key].count += 1;
        });
        return Object.values(groups);
      })()
    : analysis.missingFor100;

  const visibleFlags = analysis.flagChecks.filter((f) => {
    if (isHiddenMode && !f.done) return false;
    if (showOnlyMissing && f.done) return false;
    return stageMatches(f.id);
  });

  const visibleTps = analysis.tpChecks.filter((t) => {
    if (isHiddenMode && !t.done) return false;
    if (showOnlyMissing && t.done) return false;
    return stageMatches(t.id);
  });

  const visibleQuests = analysis.questChecks.filter((q) => {
    if (isHiddenMode && q.status === 'not-started') return false;
    if (showOnlyMissing && q.status === 'completed') return false;
    return stageMatches(q.id, q.stage);
  });

  const visibleSkills = analysis.skillChecks.filter((s) => {
    if (isHiddenMode && !s.unlocked) return false;
    if (showOnlyMissing && s.unlocked) return false;
    return stageMatches(s.id);
  });

  const visibleQuestsItems = questItems.filter((q) => {
    const state = analysis.questItemStates[q.id] || 'missing';
    if (isHiddenMode && state === 'missing') return false;
    if (showOnlyMissing && state === 'delivered') return false;
    return stageMatches(q.id);
  });

  const visibleAchievements = analysis.achievementChecks.filter((a) => {
    if (isHiddenMode && !a.unlocked) return false;
    if (showOnlyMissing && a.unlocked) return false;
    return true;
  });

  const tabs = [
    { id: 'audit', label: `Audit (${Number(analysis.meta.percent).toFixed(2)}%)` },
    { id: 'bosses', label: `Bosses & Shrines (${analysis.flagChecks.filter((f) => f.done).length}/${analysis.flagChecks.length})` },
    { id: 'quests', label: `NPC Quests & Alms (${analysis.questChecks.filter((q) => q.status === 'completed').length}/${analysis.questChecks.length})` },
    { id: 'cherubs', label: `Cherubs (${analysis.counts.cherubsRescued}/${analysis.counts.cherubsTotal})` },
    { id: 'skills', label: `Skills & Upgrades (${analysis.counts.skillsUnlocked}/${analysis.counts.skillsTotal})` },
    { id: 'questItems', label: `Quest Items (${analysis.counts.questsOwned})` },
    { id: 'achievements', label: `Achievements (${analysis.counts.achievementsUnlocked}/${analysis.counts.achievementsTotal})` },
    ...(activeSave ? [{ id: 'raw', label: 'Raw Save JSON' }] : []),
  ];

  const handleToggle = (key) => {
    if (!useManual) return;
    toggleManualKey(key);
  };

  return (
    <div className="progress-wide-container">
      <header style={{ marginBottom: '16px' }}>
        <h1>Completion Audit</h1>
        <p className="subtitle">
          {useManual
            ? `Manual Tracking Mode • ${Number(analysis.meta.percent).toFixed(2)}% tracked (excl. 40.5% map cells)`
            : `${fileName || 'Active Save'} • ${Number(analysis.meta.percent).toFixed(2)}% • ${analysis.meta.playtime}`}
        </p>
        {toastMsg && <div className="inline-toast">{toastMsg}</div>}
      </header>

      {activeSave && !manualMode && <HintBanner />}

      <StageFilterBar
        onCopiedToast={(msg) => {
          setToastMsg(msg);
          setTimeout(() => setToastMsg(''), 3200);
        }}
      />

      <nav className="tab-bar sticky-tabs" aria-label="Progress sections">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`chip ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => setTabOverride({ forUrl: urlTab, tab: t.id })}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {activeTab === 'audit' && (
        <div>
          <div className="save-metrics-grid">
            <div className="metric-box">
              <span className="metric-label">{useManual ? 'Manual Est. %' : 'Save File Percent'}</span>
              <span className="metric-value">{Number(analysis.meta.percent).toFixed(2)}%</span>
            </div>
            <div className="metric-box">
              <span className="metric-label">Base Map (38.0% Max)</span>
              <span className="metric-value">{analysis.breakdown.baseMapPct}%</span>
            </div>
            <div className="metric-box">
              <span className="metric-label">Base Bosses &amp; End A</span>
              <span className="metric-value">{analysis.breakdown.baseFlagPct}% / 19.25%</span>
            </div>
            <div className="metric-box">
              <span className="metric-label">Teleporters (7.5% Max)</span>
              <span className="metric-value">{analysis.breakdown.teleportsPct}%</span>
            </div>
            <div className="metric-box">
              <span className="metric-label">Stat Upgrades (9.5% Max)</span>
              <span className="metric-value">{analysis.breakdown.upgradesPct}%</span>
            </div>
            <div className="metric-box">
              <span className="metric-label">Bones (11%) + Gear (14.75%)</span>
              <span className="metric-value">{(analysis.breakdown.bonesPct + analysis.breakdown.baseEquipPct).toFixed(2)}%</span>
            </div>
            <div className="metric-box">
              <span className="metric-label">NG+ Map + Amanecidas</span>
              <span className="metric-value">{(analysis.breakdown.ngMapPct + analysis.breakdown.amanecidaPct).toFixed(2)}% / 12.5%</span>
            </div>
            <div className="metric-box">
              <span className="metric-label">NG+ Penitences (37.5% Max)</span>
              <span className="metric-value">{analysis.breakdown.penitencesPct}%</span>
            </div>
          </div>

          <h3 style={{ color: '#c9a24d', fontFamily: "'Cinzel', Georgia, serif", marginTop: '24px' }}>
            Missing Toward Base 100% ({isHiddenMode ? `${auditMissingCards.length} category(s)` : `${auditMissingCards.length} item(s)`})
          </h3>
          {auditMissingCards.length === 0 ? (
            <div className="tracker-card done">
              <strong style={{ color: '#6a8a55' }}>All tracked Base 100% objectives complete!</strong>
            </div>
          ) : (
            <div className="tracker-grid">
              {auditMissingCards.map((m, idx) => (
                <div key={idx} className="tracker-card missing">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <span style={{ color: '#cf7267', fontWeight: 'bold' }}>+{m.missingPct.toFixed(2)}% missing</span>
                    {!isHiddenMode && m.id && renderLocateLink(m.id, false)}
                  </div>
                  <span style={{ fontSize: '0.95rem' }}>
                    {m.label}{m.count > 1 ? ` (${m.count} locked items)` : ''}
                  </span>
                </div>
              ))}
            </div>
          )}

          <h3 style={{ color: '#c9a24d', fontFamily: "'Cinzel', Georgia, serif", marginTop: '24px' }}>
            True Torment Penitences (NG+ 150%) {useManual && <span style={{ fontSize: '0.78rem', color: '#9e8f77' }}>(Click to toggle)</span>}
          </h3>
          <div className="tracker-grid">
            {analysis.penitences.map((p) => (
              <div
                key={p.id}
                className={`tracker-card ${p.completed ? 'done' : 'missing'} ${useManual ? 'manual-clickable' : ''}`}
                onClick={() => handleToggle(PEN_MANUAL_KEY(p.id))}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {p.completed ? <CheckCircle2 size={16} color="#6a8a55" /> : <XCircle size={16} color="#c2554a" />}
                  <strong>{p.name}</strong>
                </div>
                <span style={{ fontSize: '0.86rem', color: '#9e8f77' }}>
                  {p.completed ? 'Completed (+12.5%)' : p.abandoned ? 'Abandoned' : 'Not yet completed (+12.5%)'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'bosses' && (
        <div>
          <h3 style={{ color: '#c9a24d', fontFamily: "'Cinzel', Georgia, serif" }}>
            Bosses, Confessor Statues &amp; Ending A
          </h3>
          <div className="tracker-grid">
            {visibleFlags.map((f) => (
              <div
                key={f.id}
                className={`tracker-card ${f.done ? 'done' : 'missing'} ${useManual ? 'manual-clickable' : ''}`}
                onClick={() => handleToggle(FLAG_MANUAL_KEY(f.id))}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {f.done ? <CheckCircle2 size={16} color="#6a8a55" /> : <XCircle size={16} color="#c2554a" />}
                    <strong>{f.label}</strong>
                  </span>
                  <span style={{ fontSize: '0.78rem', color: '#c9a24d' }}>+{f.pct}%</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.82rem', color: '#9e8f77' }}>{f.category} • {f.id}</span>
                  <span onClick={(e) => e.stopPropagation()}>{renderLocateLink(f.id, f.done)}</span>
                </div>
              </div>
            ))}
          </div>
          {isHiddenMode && visibleFlags.length < analysis.flagChecks.length && (
            <div className="spoiler-redacted-card">
              {analysis.flagChecks.length - visibleFlags.length} undiscovered boss / confessor / ending milestone(s) hidden in Spoiler-Free Mode.
            </div>
          )}

          <h3 style={{ color: '#c9a24d', fontFamily: "'Cinzel', Georgia, serif", marginTop: '24px' }}>
            Prie Dieu Teleport Shrines
          </h3>
          <div className="tracker-grid">
            {visibleTps.map((t) => (
              <div
                key={t.id}
                className={`tracker-card ${t.done ? 'done' : 'missing'} ${useManual && !t.activeAtStart ? 'manual-clickable' : ''}`}
                onClick={() => { if (!t.activeAtStart) handleToggle(TP_MANUAL_KEY(t.id)); }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {t.done ? <CheckCircle2 size={16} color="#6a8a55" /> : <XCircle size={16} color="#c2554a" />}
                    <strong>{t.name}</strong>
                  </span>
                  <span style={{ fontSize: '0.78rem', color: '#c9a24d' }}>{t.pct > 0 ? `+${t.pct}%` : 'Start'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <span style={{ fontSize: '0.82rem', color: '#9e8f77' }}>{t.scene} • {t.id}</span>
                  <span onClick={(e) => e.stopPropagation()}>{renderLocateLink(t.id, t.done)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'quests' && (
        <div>
          <h3 style={{ color: '#c9a24d', fontFamily: "'Cinzel', Georgia, serif", display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ScrollText size={18} /> NPC Questlines &amp; Story Branches
          </h3>
          <div className="questlines-grid">
            {visibleQuests.map((q) => (
              <div
                key={q.id}
                className={`tracker-card ${q.status === 'completed' ? 'done' : q.locked ? 'missing' : ''}`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', flexWrap: 'wrap' }}>
                  <div>
                    <strong style={{ color: '#e3c16f', fontSize: '1.02rem' }}>{q.name}</strong>
                    <div style={{ fontSize: '0.82rem', color: '#9e8f77' }}>
                      {q.area} • {q.doneCount}/{q.totalCount} steps
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span className={`quest-status-pill ${q.status}`}>
                      {q.status === 'completed'
                        ? 'Completed'
                        : q.locked
                          ? 'Locked / Missed'
                          : q.status === 'in-progress'
                            ? 'In Progress'
                            : 'Not Started'}
                    </span>
                    {renderLocateLink(q.coords, q.doneCount > 0)}
                  </div>
                </div>

                {q.missable && (!isHiddenMode || q.doneCount > 0) && (
                  <div className="quest-missable-note">
                    <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>{q.missable}</span>
                  </div>
                )}

                <ul className="quest-step-list">
                  {q.steps.map((st) => (
                    <li
                      key={st.id}
                      className={`quest-step-item ${st.done ? 'step-done' : ''} ${useManual ? 'manual-clickable' : ''}`}
                      onClick={() => handleToggle(QUEST_STEP_MANUAL_KEY(q.id, st.id))}
                    >
                      {st.done ? <CheckCircle2 size={14} color="#6a8a55" /> : <XCircle size={14} color="#7c6c56" />}
                      <span>{isHiddenMode && !st.done ? 'Undiscovered quest step — progress further or unlock full view.' : st.label}</span>
                    </li>
                  ))}
                </ul>

                {(!isHiddenMode || q.status === 'completed') && (
                  <div style={{ fontSize: '0.82rem', color: '#c9a24d', borderTop: '1px solid rgba(125,98,53,0.25)', paddingTop: '6px' }}>
                    Rewards: {q.reward}
                  </div>
                )}
              </div>
            ))}
          </div>

          <h3 style={{ color: '#c9a24d', fontFamily: "'Cinzel', Georgia, serif", marginTop: '24px' }}>
            Albero Church Donation Box ({analysis.meta.churchTears.toLocaleString()} Tears Donated)
          </h3>
          <div className="tracker-grid">
            {analysis.almsMilestones.map((tier) => (
              <div key={tier.tears} className={`tracker-card ${tier.unlocked ? 'done' : ''}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {tier.unlocked ? <CheckCircle2 size={15} color="#6a8a55" /> : <XCircle size={15} color="#7c6c56" />}
                    <strong>{tier.tears.toLocaleString()} Tears</strong>
                  </span>
                  {renderLocateLink([31, 41], tier.unlocked)}
                </div>
                <span style={{ fontSize: '0.88rem', color: tier.unlocked ? '#e6dac3' : '#9e8f77' }}>
                  {isHiddenMode && !tier.unlocked ? 'Donate more Tears at Albero Church to reveal reward.' : tier.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'cherubs' && (
        <div>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '12px', flexWrap: 'wrap' }}>
            <button type="button" className={`chip ${cherubFilter === 'all' ? 'active' : ''}`} onClick={() => setCherubFilter('all')}>
              All ({isHiddenMode ? analysis.counts.cherubsRescued : analysis.cherubChecks.length})
            </button>
            <button type="button" className={`chip ${cherubFilter === 'rescued' ? 'active' : ''}`} onClick={() => setCherubFilter('rescued')}>
              Rescued ({analysis.counts.cherubsRescued})
            </button>
            {!isHiddenMode && (
              <button type="button" className={`chip ${cherubFilter === 'missing' ? 'active' : ''}`} onClick={() => setCherubFilter('missing')}>
                Missing ({analysis.counts.cherubsTotal - analysis.counts.cherubsRescued})
              </button>
            )}
          </div>
          <div className="tracker-grid">
            {filteredCherubs.map((c) => (
              <div
                key={c.id}
                className={`tracker-card ${c.rescued ? 'done' : 'missing'} ${useManual ? 'manual-clickable' : ''}`}
                onClick={() => handleToggle(CHERUB_MANUAL_KEY(c.id))}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {c.rescued ? <CheckCircle2 size={16} color="#6a8a55" /> : <XCircle size={16} color="#c2554a" />}
                    <strong>{c.name}</strong>
                  </span>
                  <span onClick={(e) => e.stopPropagation()}>{renderLocateLink(c.id, c.rescued)}</span>
                </div>
                <span style={{ fontSize: '0.88rem', color: '#c9a24d' }}>{c.area}</span>
                <span style={{ fontSize: '0.8rem', color: '#9e8f77' }}>{c.room}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'skills' && (
        <div>
          <div className="save-metrics-grid">
            {[
              { stat: 'life', label: 'Life Upgrades', value: analysis.counts.lifeUpgrades, max: 6 },
              { stat: 'fervour', label: 'Fervour Upgrades', value: analysis.counts.fervourUpgrades, max: 6 },
              { stat: 'meaculpa', label: 'Mea Culpa Level', value: analysis.counts.meaCulpaLevel, max: 7 },
              { stat: 'knot', label: 'Rosary Knots', value: analysis.counts.beadSlotsBonus, max: 6 },
              { stat: 'flask', label: 'Bile Flasks Bonus', value: analysis.counts.flaskUpgrades, max: 5, prefix: '+' },
            ].map((u) => (
              <div key={u.stat} className="metric-box">
                <span className="metric-label">{u.label}</span>
                <span className="metric-value">
                  {u.prefix || ''}{u.value} / {u.max}
                </span>
                {useManual && (
                  <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', marginTop: '6px' }}>
                    <button
                      type="button"
                      className="chip"
                      style={{ padding: '2px 9px', minWidth: '28px' }}
                      disabled={u.value <= 0}
                      onClick={() => setStatUpgradeCount(u.stat, Math.max(0, u.value - 1))}
                      aria-label={`Decrease ${u.label}`}
                    >
                      -
                    </button>
                    <button
                      type="button"
                      className="chip"
                      style={{ padding: '2px 9px', minWidth: '28px' }}
                      disabled={u.value >= u.max}
                      onClick={() => setStatUpgradeCount(u.stat, Math.min(u.max, u.value + 1))}
                      aria-label={`Increase ${u.label}`}
                    >
                      +
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <h3 style={{ color: '#c9a24d', fontFamily: "'Cinzel', Georgia, serif", marginTop: '20px' }}>
            Mea Culpa Sword Skills
          </h3>
          <div className="tracker-grid">
            {visibleSkills.map((sk) => (
              <div
                key={sk.id}
                className={`tracker-card ${sk.unlocked ? 'done' : 'missing'} ${useManual ? 'manual-clickable' : ''}`}
                onClick={() => handleToggle(SKILL_MANUAL_KEY(sk.id))}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {sk.unlocked ? <CheckCircle2 size={16} color="#6a8a55" /> : <XCircle size={16} color="#c2554a" />}
                    <strong>{sk.name}</strong>
                  </span>
                  <span style={{ fontSize: '0.75rem', color: '#c9a24d' }}>Tier {sk.tier} • {sk.cost} Tears</span>
                </div>
                <span style={{ fontSize: '0.88rem', color: '#d6c8ae' }}>{sk.description}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'questItems' && (
        <div className="tracker-grid">
          {visibleQuestsItems.map((q) => {
            const state = analysis.questItemStates[q.id] || 'missing';
            const isComplete = state !== 'missing';
            const missNote = MISSABLE_META_BY_KEY[q.id];
            return (
              <div
                key={q.id}
                className={`tracker-card ${state === 'delivered' ? 'done' : state === 'held' ? 'in-progress-card' : ''} ${useManual ? 'manual-clickable' : ''}`}
                onClick={() => handleToggle(QUEST_ITEM_MANUAL_KEY(q.id))}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {isComplete ? <CheckCircle2 size={15} color={state === 'delivered' ? '#6a8a55' : '#e3c16f'} /> : <XCircle size={15} color="#6e6150" />}
                    <strong>{q.name}</strong>
                  </span>
                  <span className={`quest-status-pill ${state === 'delivered' ? 'completed' : state === 'held' ? 'in-progress' : 'not-started'}`}>
                    {state === 'delivered' ? 'Delivered / Used' : state === 'held' ? 'Held in Bag' : 'Not Collected'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '0.75rem', color: '#9e8f77' }}>{q.id}{missNote ? ' • Missable' : ''}</span>
                  <span onClick={(e) => e.stopPropagation()}>{renderLocateLink(q.id, isComplete)}</span>
                </div>
                <span style={{ fontSize: '0.86rem', color: '#9e8f77' }}>{q.description}</span>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'achievements' && (
        <div className="tracker-grid">
          {visibleAchievements.map((a) => (
            <div
              key={a.id}
              className={`tracker-card ${a.unlocked ? 'done' : ''} ${useManual ? 'manual-clickable' : ''}`}
              onClick={() => handleToggle(ACH_MANUAL_KEY(a.id))}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {a.unlocked ? <CheckCircle2 size={15} color="#6a8a55" /> : <XCircle size={15} color="#6e6150" />}
                  <strong>{a.name}</strong>
                </span>
                <span style={{ fontSize: '0.75rem', color: a.unlocked ? '#6a8a55' : '#c9a24d' }}>
                  {a.unlocked ? a.id : `${a.id} • ${Math.round(a.progress)}%`}
                </span>
              </div>
              <span style={{ fontSize: '0.86rem', color: '#9e8f77' }}>{a.desc}</span>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'raw' && activeSave && (
        <RawSaveViewer saveData={saveData} fileName={fileName} />
      )}

      <BackToTop />
    </div>
  );
}
