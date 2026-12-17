"use client";

import Link from 'next/link';
import { useState, useMemo } from 'react';
import { useSaveStore, useManualStore, useIsClient } from '../store/saveStore';
import { analyzeSaveProgress, extractManualKeysFromSave, computeManualAnalysis } from '../lib/saveAnalyzer';
import HintBanner from './shared/HintBanner';
import {
  Upload,
  CheckCircle2,
  Trash2,
  BarChart3,
  Sword,
  Sparkles,
  Compass,
  Scale,
  ScrollText,
  Eye,
  Skull,
  Copy,
  Check,
  FileCode2,
  BookOpen,
  CheckSquare,
  ExternalLink,
} from 'lucide-react';

const SAVE_PATHS = [
  {
    id: 'windows',
    label: 'Windows',
    path: String.raw`%USERPROFILE%\AppData\LocalLow\TheGameKitchen\Blasphemous\Savegames`,
  },
  {
    id: 'linux',
    label: 'Linux / Steam Deck',
    path: '~/.config/unity3d/TheGameKitchen/Blasphemous/Savegames',
  },
  {
    id: 'mac',
    label: 'macOS',
    path: '~/Library/Application Support/TheGameKitchen/Blasphemous/Savegames',
  },
];

export default function HubClient() {
  const isClient = useIsClient();
  const { setSaveData, clearSaveData, isLoaded, saveData, fileName } = useSaveStore();
  const { manualMode, manualKeys, setManualMode, importKeysToManual, clearManualKeys } = useManualStore();

  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copyToast, setCopyToast] = useState('');

  const activeSave = isClient && isLoaded && Boolean(saveData);
  const activeManual = isClient && manualMode;

  const summary = useMemo(() => {
    if (activeManual) return computeManualAnalysis(manualKeys);
    if (activeSave && saveData) return analyzeSaveProgress(saveData);
    return null;
  }, [activeManual, manualKeys, activeSave, saveData]);

  const hubs = [
    { title: '100% / 150% Tracker', desc: 'Audit Bosses, 38 Cherubs, NPC Quests, Alms, Skills, Upgrades & Raw JSON.', path: '/progress', Icon: Scale },
    { title: 'Map Explorer', desc: 'Interactive 993-tile Cvstodia grid with room contents, bosses & untouched mode.', path: '/map', Icon: Compass },
    { title: 'Rosary Beads', desc: 'Track all 44 obtainable beads, Wax/Guilt stages, missables & map pins.', path: '/beads', Icon: Sparkles },
    { title: 'Prayers', desc: 'All 17 magical verses synced with effects, lore & exact world tiles.', path: '/prayers', Icon: ScrollText },
    { title: 'Relics', desc: 'All 7 Relics to alter perception and unlock secret paths.', path: '/relics', Icon: Eye },
    { title: 'Ossuary Bones', desc: 'All 44 Collectible Bones showing Held vs Placed in Albero Ossuary.', path: '/bones', Icon: Skull },
    { title: 'Mea Culpa Hearts', desc: 'All 11 Mea Culpa Hearts including True Ending Apodictic Heart.', path: '/hearts', Icon: Sword },
    { title: 'Guides & Index', desc: 'Searchable walkthrough tables for quests, bosses, cherubs, skulls & 150%.', path: '/guides', Icon: BookOpen },
  ];

  const processFile = (file) => {
    if (!file) return;
    setErrorMsg('');
    setIsProcessing(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = String(event.target?.result || '').trim();
        const bin = atob(content);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i += 1) {
          bytes[i] = bin.charCodeAt(i);
        }
        const decoded = new TextDecoder('utf-8').decode(bytes);
        const json = JSON.parse(decoded);
        setSaveData(json, file.name);
      } catch (err) {
        console.error('Failed to unpack save file:', err);
        setErrorMsg('Invalid save file format. Please upload a valid Blasphemous savegame_*.save file.');
      } finally {
        setIsProcessing(false);
      }
    };
    reader.readAsText(file);
  };

  const handleFileUpload = (e) => {
    processFile(e.target.files?.[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    processFile(e.dataTransfer?.files?.[0]);
  };

  const handleCopyPath = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopyToast(`${label} save path copied to clipboard!`);
      setTimeout(() => setCopyToast(''), 2500);
    } catch {
      setCopyToast(`${label} path: ${value}`);
      setTimeout(() => setCopyToast(''), 4000);
    }
  };

  const handleCopyToManual = () => {
    if (!saveData) return;
    const keys = extractManualKeysFromSave(saveData);
    importKeysToManual(keys);
    setCopyToast(`Imported ${keys.length} unlocked entries into Manual Mode!`);
    setTimeout(() => setCopyToast(''), 3000);
  };

  const handleResetManual = () => {
    if (window.confirm('Unmark every manual item you checked in this browser? This cannot be undone.')) {
      clearManualKeys();
      setCopyToast('Manual progress cleared.');
      setTimeout(() => setCopyToast(''), 2500);
    }
  };

  return (
    <>
      <div className="save-analyzer-hub">
        {!summary ? (
          <div
            className={`upload-container ${isDragging ? 'drag-over' : ''}`}
            onDragEnter={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
            onDrop={handleDrop}
          >
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <label className="upload-label">
                <input type="file" onChange={handleFileUpload} accept=".save" style={{ display: 'none' }} />
                <Upload size={20} />
                <span>{isProcessing ? 'Unpacking...' : 'Drop or Upload Save (.save)'}</span>
              </label>

              <button
                type="button"
                className="action-gold-btn"
                onClick={() => setManualMode(true)}
              >
                <CheckSquare size={16} /> Track Manually (No Save Needed)
              </button>
            </div>

            {errorMsg && <p className="upload-error">{errorMsg}</p>}

            <p className="upload-hint">
              Decodes locally in your browser — nothing is uploaded to any server.
            </p>

            <div className="save-paths-box">
              <span className="save-paths-label">Find your <code>savegame_*.save</code> file:</span>
              <div className="save-paths-pills">
                {SAVE_PATHS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="path-pill-btn"
                    onClick={() => handleCopyPath(p.label, p.path)}
                    title={p.path}
                  >
                    <Copy size={12} /> {p.label}
                  </button>
                ))}
                <a
                  href="https://store.steampowered.com/account/remotestorageapp/?appid=774361"
                  target="_blank"
                  rel="noreferrer"
                  className="path-pill-btn"
                >
                  <ExternalLink size={12} /> Steam Cloud
                </a>
              </div>
              {copyToast && (
                <p className="copy-toast-line">
                  <Check size={13} /> {copyToast}
                </p>
              )}
              {manualKeys.length > 0 && (
                <button type="button" className="clear-save-btn" style={{ marginTop: '10px' }} onClick={handleResetManual}>
                  <Trash2 size={13} /> Reset Stored Manual Marks ({manualKeys.length})
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="save-dashboard-card">
            <div className="save-dashboard-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <CheckCircle2 size={26} color="#c9a24d" />
                <div>
                  <h3 style={{ margin: 0, color: '#e3c16f', fontFamily: "'Cinzel', Georgia, serif", fontSize: '1.1rem', letterSpacing: '0.8px' }}>
                    {activeManual
                      ? activeSave
                        ? 'Manual Tracking Mode (Save Copied)'
                        : 'Manual Tracking Dashboard'
                      : `Save Active${fileName ? ` — ${fileName}` : ''}`}
                  </h3>
                  <p style={{ margin: '2px 0 0', color: '#9e8f77', fontSize: '0.9rem' }}>
                    {summary.meta.isNewGamePlus ? `True Torment (NG+ Cycle ${summary.meta.ngPlusCycles})` : 'Standard Pilgrimage'} • Penitence: {summary.meta.activePenitence}
                  </p>
                </div>
              </div>

              <div className="save-header-actions">
                <Link href="/progress" className="action-gold-btn">
                  <BarChart3 size={15} /> Full 150% Audit
                </Link>
                <Link href="/map" className="action-gold-btn">
                  <Compass size={15} /> Open Map
                </Link>
                {activeSave && (
                  <>
                    <Link href="/progress?tab=raw" className="action-gold-btn">
                      <FileCode2 size={15} /> Raw JSON
                    </Link>
                    <button type="button" className="action-gold-btn" onClick={handleCopyToManual}>
                      <Copy size={15} /> Copy Save -&gt; Manual
                    </button>
                    <button type="button" className="clear-save-btn" onClick={clearSaveData}>
                      <Trash2 size={15} /> Remove Save
                    </button>
                  </>
                )}
                {activeManual && (
                  <>
                    <button type="button" className="clear-save-btn" onClick={handleResetManual}>
                      <Trash2 size={15} /> Reset Manual
                    </button>
                    <button type="button" className="chip" onClick={() => setManualMode(false)}>
                      Exit Manual
                    </button>
                  </>
                )}
              </div>
            </div>

            {copyToast && (
              <p className="copy-toast-line" style={{ marginBottom: '12px' }}>
                <Check size={13} /> {copyToast}
              </p>
            )}

            <div className="save-metrics-grid">
              <div className="metric-box">
                <span className="metric-label">{activeManual ? 'Manual Tracked %' : 'Completion'}</span>
                <span className="metric-value">{Number(summary.meta.percent).toFixed(2)}%</span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Playtime</span>
                <span className="metric-value" style={{ fontSize: '1rem' }}>{summary.meta.playtime}</span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Map Tiles</span>
                <span className="metric-value">{summary.counts.revealedTotal} / 993</span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Cherubs</span>
                <span className="metric-value">{summary.counts.cherubsRescued} / {summary.counts.cherubsTotal}</span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Ossuary Claimed</span>
                <span className="metric-value">{summary.counts.bonesClaimed} / 44</span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Tears / Church</span>
                <span className="metric-value" style={{ fontSize: '0.95rem' }}>
                  {summary.meta.purgeTears.toLocaleString()} / {summary.meta.churchTears.toLocaleString()}
                </span>
              </div>
            </div>

            {activeSave && !activeManual && <HintBanner />}

            <div className="loadout-grid">
              <div className="loadout-box">
                <span className="loadout-title">
                  <Sword size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                  Equipped Mea Culpa Heart &amp; Prayer
                </span>
                <p style={{ margin: '0 0 6px', fontSize: '0.9rem', color: '#e0d5c1' }}>
                  <strong>Heart:</strong> {summary.equipped.heart ? `${summary.equipped.heart.name} (${summary.equipped.heart.id})` : 'None equipped'}
                </p>
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#e0d5c1' }}>
                  <strong>Prayer:</strong> {summary.equipped.prayer ? `${summary.equipped.prayer.name} (${summary.equipped.prayer.id})` : 'None equipped'}
                </p>
              </div>

              <div className="loadout-box">
                <span className="loadout-title">
                  <Sparkles size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                  Equipped Rosary Beads ({summary.equipped.beads.length}/{summary.equipped.maxBeadSlots})
                </span>
                {summary.equipped.beads.length > 0 ? (
                  <ul className="loadout-list">
                    {summary.equipped.beads.map((b, idx) => (
                      <li key={idx}>{b.name}</li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ margin: 0, fontSize: '0.88rem', color: '#9e8f77' }}>
                    {activeSave ? 'No Rosary Beads equipped.' : 'Upload a save to read equipped loadout.'}
                  </p>
                )}
              </div>

              <div className="loadout-box">
                <span className="loadout-title">Equipped Relics ({summary.equipped.relics.length}/3) &amp; Collections</span>
                {summary.equipped.relics.length > 0 ? (
                  <ul className="loadout-list" style={{ marginBottom: '8px' }}>
                    {summary.equipped.relics.map((r, idx) => (
                      <li key={idx}>{r.name}</li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ margin: '0 0 8px', fontSize: '0.88rem', color: '#9e8f77' }}>
                    {activeSave ? 'No Relics equipped.' : 'Collection counts reflect Manual Mode:'}
                  </p>
                )}
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#9e8f77' }}>
                  Beads {summary.counts.beadsOwned}/44 • Prayers {summary.counts.prayersOwned}/17 • Relics {summary.counts.relicsOwned}/7 • Bones {summary.counts.bonesOwned}/44 • Hearts {summary.counts.heartsOwned}/11
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="hub-grid">
        {hubs.map((hub) => {
          const HubIcon = hub.Icon;
          return (
            <Link key={hub.path} href={hub.path} className="hub-card">
              <span className="icon-emblem">
                <HubIcon size={24} strokeWidth={1.6} />
              </span>
              <h2>{hub.title}</h2>
              <p>{hub.desc}</p>
            </Link>
          );
        })}
      </div>
    </>
  );
}
