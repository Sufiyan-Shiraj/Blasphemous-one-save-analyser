"use client";

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useSaveStore, useIsClient } from '../store/saveStore';
import { analyzeSaveProgress } from '../lib/saveAnalyzer';
import HintBanner from '../components/shared/HintBanner';
import { GAME_DATA } from '../data/gameData';
import { CheckCircle2, XCircle, Upload } from 'lucide-react';

export default function ProgressPage() {
  const isClient = useIsClient();
  const { isLoaded, saveData, fileName, spoilerMode } = useSaveStore();
  const activeSave = isClient && isLoaded;
  const [activeTab, setActiveTab] = useState('audit');
  const [cherubFilter, setCherubFilter] = useState('all');
  const isHiddenMode = activeSave && spoilerMode === 'hidden';

  const analysis = useMemo(() => (activeSave && saveData ? analyzeSaveProgress(saveData) : null), [activeSave, saveData]);

  const questItems = useMemo(
    () =>
      Object.values(GAME_DATA.itemsById)
        .filter((it) => it.type === 'QuestItem')
        .sort((a, b) => a.id.localeCompare(b.id)),
    []
  );

  if (!activeSave || !analysis) {
    return (
      <>
        <div className="background-overlay"></div>
        <div className="progress-wide-container" style={{ textAlign: 'center', padding: '60px 24px' }}>
          <h1>100% / 150% Tracker</h1>
          <p className="subtitle">No Save File Loaded</p>
          <p style={{ color: '#9e8f77', maxWidth: '520px', margin: '20px auto 30px' }}>
            Upload your Blasphemous <code>.save</code> file in the Hub to audit Bosses, 38 Cherubs, 15 Sword Skills, Teleporters, Confessor Statues, Upgrades, Quest Items, and Achievements.
          </p>
          <Link href="/" className="action-gold-btn">
            <Upload size={16} /> Go to Hub to Upload Save
          </Link>
        </div>
      </>
    );
  }

  const filteredCherubs = analysis.cherubChecks.filter((c) => {
    if (isHiddenMode && !c.rescued) return false;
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

  const doneFlags = analysis.flagChecks.filter((f) => f.done);
  const visibleFlags = isHiddenMode ? doneFlags : analysis.flagChecks;
  const visibleTps = isHiddenMode ? analysis.tpChecks.filter((t) => t.done) : analysis.tpChecks;
  const visibleSkills = isHiddenMode ? analysis.skillChecks.filter((s) => s.unlocked) : analysis.skillChecks;
  const visibleQuests = isHiddenMode ? questItems.filter((q) => analysis.ownedItemsSet.has(q.id)) : questItems;
  const visibleAchievements = isHiddenMode ? analysis.achievementChecks.filter((a) => a.unlocked) : analysis.achievementChecks;

  const tabs = [
    { id: 'audit', label: `Completion Audit (${Number(analysis.meta.percent).toFixed(2)}%)` },
    { id: 'bosses', label: `Bosses & Flags (${analysis.flagChecks.filter((f) => f.done).length}/${analysis.flagChecks.length})` },
    { id: 'cherubs', label: `Cherubs (${analysis.counts.cherubsRescued}/${analysis.counts.cherubsTotal})` },
    { id: 'skills', label: `Skills & Upgrades (${analysis.counts.skillsUnlocked}/${analysis.counts.skillsTotal})` },
    { id: 'quests', label: `Quest Items (${analysis.counts.questsOwned})` },
    { id: 'achievements', label: `Achievements (${analysis.counts.achievementsUnlocked}/${analysis.counts.achievementsTotal})` },
  ];

  return (
    <>
      <div className="background-overlay"></div>
      <div className="progress-wide-container">
        <header style={{ marginBottom: '20px' }}>
          <h1>Completion Audit</h1>
          <p className="subtitle">
            {fileName || 'Active Save'} • {Number(analysis.meta.percent).toFixed(2)}% • {analysis.meta.playtime}
          </p>
        </header>

        <HintBanner />

        <div className="tab-bar">
          {tabs.map((t) => (
            <button
              key={t.id}
              className={`chip ${activeTab === t.id ? 'active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === 'audit' && (
          <div>
            <div className="save-metrics-grid">
              <div className="metric-box">
                <span className="metric-label">Save File Percent</span>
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
                <span className="metric-label">Bones (11.0%) + Gear (14.75%)</span>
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
              Missing Toward Base 100% ({isHiddenMode ? `${auditMissingCards.length} category(s)` : `${analysis.missingFor100.length} item(s)`})
            </h3>
            {auditMissingCards.length === 0 ? (
              <div className="tracker-card done">
                <strong style={{ color: '#6a8a55' }}>All tracked Base 100% objectives complete!</strong>
              </div>
            ) : (
              <div className="tracker-grid">
                {auditMissingCards.map((m, idx) => (
                  <div key={idx} className="tracker-card missing">
                    <span style={{ color: '#cf7267', fontWeight: 'bold' }}>+{m.missingPct.toFixed(2)}% missing</span>
                    <span style={{ fontSize: '0.95rem' }}>
                      {m.label}{m.count > 1 ? ` (${m.count} locked items)` : ''}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <h3 style={{ color: '#c9a24d', fontFamily: "'Cinzel', Georgia, serif", marginTop: '24px' }}>
              True Torment Penitences (NG+ 150%)
            </h3>
            <div className="tracker-grid">
              {analysis.penitences.map((p) => (
                <div key={p.id} className={`tracker-card ${p.completed ? 'done' : 'missing'}`}>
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
            <h3 style={{ color: '#c9a24d', fontFamily: "'Cinzel', Georgia, serif" }}>Bosses, Confessor Statues &amp; Ending A</h3>
            <div className="tracker-grid">
              {visibleFlags.map((f) => (
                <div key={f.id} className={`tracker-card ${f.done ? 'done' : 'missing'}`}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {f.done ? <CheckCircle2 size={16} color="#6a8a55" /> : <XCircle size={16} color="#c2554a" />}
                      <strong>{f.label}</strong>
                    </span>
                    <span style={{ fontSize: '0.78rem', color: '#c9a24d' }}>+{f.pct}%</span>
                  </div>
                  <span style={{ fontSize: '0.82rem', color: '#9e8f77' }}>{f.category} • {f.id}</span>
                </div>
              ))}
            </div>
            {isHiddenMode && visibleFlags.length < analysis.flagChecks.length && (
              <div className="spoiler-redacted-card">
                {analysis.flagChecks.length - visibleFlags.length} undiscovered boss / confessor / ending milestone(s) hidden in Spoiler-Free Mode.
              </div>
            )}

            <h3 style={{ color: '#c9a24d', fontFamily: "'Cinzel', Georgia, serif", marginTop: '24px' }}>Prie Dieu Teleport Shrines</h3>
            <div className="tracker-grid">
              {visibleTps.map((t) => (
                <div key={t.id} className={`tracker-card ${t.done ? 'done' : 'missing'}`}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {t.done ? <CheckCircle2 size={16} color="#6a8a55" /> : <XCircle size={16} color="#c2554a" />}
                      <strong>{t.name}</strong>
                    </span>
                    <span style={{ fontSize: '0.78rem', color: '#c9a24d' }}>{t.pct > 0 ? `+${t.pct}%` : 'Start'}</span>
                  </div>
                  <span style={{ fontSize: '0.82rem', color: '#9e8f77' }}>{t.scene} • {t.id}</span>
                </div>
              ))}
            </div>
            {isHiddenMode && visibleTps.length < analysis.tpChecks.length && (
              <div className="spoiler-redacted-card">
                {analysis.tpChecks.length - visibleTps.length} undiscovered teleport shrine(s) hidden in Spoiler-Free Mode.
              </div>
            )}
          </div>
        )}

        {activeTab === 'cherubs' && (
          <div>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '12px' }}>
              <button className={`chip ${cherubFilter === 'all' ? 'active' : ''}`} onClick={() => setCherubFilter('all')}>All ({isHiddenMode ? analysis.counts.cherubsRescued : analysis.cherubChecks.length})</button>
              <button className={`chip ${cherubFilter === 'rescued' ? 'active' : ''}`} onClick={() => setCherubFilter('rescued')}>Rescued ({analysis.counts.cherubsRescued})</button>
              {!isHiddenMode && (
                <button className={`chip ${cherubFilter === 'missing' ? 'active' : ''}`} onClick={() => setCherubFilter('missing')}>Missing ({analysis.counts.cherubsTotal - analysis.counts.cherubsRescued})</button>
              )}
            </div>
            <div className="tracker-grid">
              {filteredCherubs.map((c) => (
                <div key={c.id} className={`tracker-card ${c.rescued ? 'done' : 'missing'}`}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {c.rescued ? <CheckCircle2 size={16} color="#6a8a55" /> : <XCircle size={16} color="#c2554a" />}
                    <strong>{c.name}</strong>
                  </div>
                  <span style={{ fontSize: '0.88rem', color: '#c9a24d' }}>{c.area}</span>
                  <span style={{ fontSize: '0.8rem', color: '#9e8f77' }}>
                    {c.room} {c.cell ? `[${c.cell[0]}, ${c.cell[1]}]` : ''}
                  </span>
                </div>
              ))}
            </div>
            {isHiddenMode && analysis.counts.cherubsRescued < analysis.counts.cherubsTotal && (
              <div className="spoiler-redacted-card">
                {analysis.counts.cherubsTotal - analysis.counts.cherubsRescued} unrescued Children of Moonlight hidden in Spoiler-Free Mode.
              </div>
            )}
          </div>
        )}

        {activeTab === 'skills' && (
          <div>
            <div className="save-metrics-grid">
              <div className="metric-box">
                <span className="metric-label">Life Upgrades</span>
                <span className="metric-value">{analysis.counts.lifeUpgrades} / 6</span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Fervour Upgrades</span>
                <span className="metric-value">{analysis.counts.fervourUpgrades} / 6</span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Mea Culpa Level</span>
                <span className="metric-value">{analysis.counts.meaCulpaLevel} / 7</span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Rosary Knots</span>
                <span className="metric-value">{analysis.counts.beadSlotsBonus} / 6</span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Bile Flasks Bonus</span>
                <span className="metric-value">+{analysis.counts.flaskUpgrades}</span>
              </div>
            </div>

            <h3 style={{ color: '#c9a24d', fontFamily: "'Cinzel', Georgia, serif", marginTop: '20px' }}>Mea Culpa Sword Skills</h3>
            <div className="tracker-grid">
              {visibleSkills.map((sk) => (
                <div key={sk.id} className={`tracker-card ${sk.unlocked ? 'done' : 'missing'}`}>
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
            {isHiddenMode && visibleSkills.length < analysis.skillChecks.length && (
              <div className="spoiler-redacted-card">
                {analysis.skillChecks.length - visibleSkills.length} locked sword skill(s) hidden in Spoiler-Free Mode.
              </div>
            )}
          </div>
        )}

        {activeTab === 'quests' && (
          <>
            <div className="tracker-grid">
              {visibleQuests.map((q) => {
                const owned = analysis.ownedItemsSet.has(q.id);
                return (
                  <div key={q.id} className={`tracker-card ${owned ? 'done' : ''}`}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {owned ? <CheckCircle2 size={15} color="#6a8a55" /> : <XCircle size={15} color="#6e6150" />}
                        <strong>{q.name}</strong>
                      </span>
                      <span style={{ fontSize: '0.75rem', color: '#9e8f77' }}>{q.id}</span>
                    </div>
                    <span style={{ fontSize: '0.86rem', color: '#9e8f77' }}>{q.description}</span>
                  </div>
                );
              })}
            </div>
            {isHiddenMode && visibleQuests.length < questItems.length && (
              <div className="spoiler-redacted-card">
                {questItems.length - visibleQuests.length} unowned / consumed quest item entries hidden in Spoiler-Free Mode.
              </div>
            )}
          </>
        )}

        {activeTab === 'achievements' && (
          <>
            <div className="tracker-grid">
              {visibleAchievements.map((a) => (
                <div key={a.id} className={`tracker-card ${a.unlocked ? 'done' : ''}`}>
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
            {isHiddenMode && visibleAchievements.length < analysis.achievementChecks.length && (
              <div className="spoiler-redacted-card">
                {analysis.achievementChecks.length - visibleAchievements.length} locked achievement(s) hidden in Spoiler-Free Mode.
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
