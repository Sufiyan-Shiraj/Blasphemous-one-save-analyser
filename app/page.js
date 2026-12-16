"use client";

import Link from 'next/link';
import { useState, useMemo } from 'react';
import { useSaveStore, useIsClient } from './store/saveStore';
import { analyzeSaveProgress } from './lib/saveAnalyzer';
import HintBanner from './components/shared/HintBanner';
import { Upload, CheckCircle2, Trash2, BarChart3, Sword, Sparkles, Compass, Scale, ScrollText, Eye, Skull } from 'lucide-react';

export default function Home() {
  const isClient = useIsClient();
  const { setSaveData, clearSaveData, isLoaded, saveData, fileName } = useSaveStore();
  const activeSave = isClient && isLoaded;
  const [isProcessing, setIsProcessing] = useState(false);

  const summary = useMemo(() => (activeSave && saveData ? analyzeSaveProgress(saveData) : null), [activeSave, saveData]);

  const hubs = [
    { title: '100% / 150% Tracker', desc: 'Audit Bosses, 38 Cherubs, Skills, Upgrades, Achievements & Missing %.', path: '/progress', Icon: Scale },
    { title: 'Map Explorer', desc: 'Interactive 993-tile Cvstodia grid with room contents, bosses & untouched mode.', path: '/map', Icon: Compass },
    { title: 'Rosary Beads', desc: 'Track all 44 obtainable beads, Wax/Guilt stages & divine effects.', path: '/beads', Icon: Sparkles },
    { title: 'Prayers', desc: 'All 17 magical verses synced with effects, lore & exact world tiles.', path: '/prayers', Icon: ScrollText },
    { title: 'Relics', desc: 'All 7 Relics to alter perception and unlock secret paths.', path: '/relics', Icon: Eye },
    { title: 'Ossuary Bones', desc: 'All 44 Collectible Bones with room names and tile coordinates.', path: '/bones', Icon: Skull },
    { title: 'Mea Culpa Hearts', desc: 'All 11 Mea Culpa Hearts including True Ending Apodictic Heart.', path: '/hearts', Icon: Sword },
  ];

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsProcessing(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = String(event.target.result || '').trim();
        const bin = atob(content);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) {
          bytes[i] = bin.charCodeAt(i);
        }
        const decoded = new TextDecoder('utf-8').decode(bytes);
        const json = JSON.parse(decoded);
        setSaveData(json, file.name);
      } catch (err) {
        console.error('Failed to unpack save file:', err);
        alert('Invalid save file format. Please upload a valid .save file.');
      } finally {
        setIsProcessing(false);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="hub-wrapper">
      <div className="background-overlay"></div>

      <h1>CVSTODIA ARCHIVES</h1>
      <p className="subtitle">The Penitent One&apos;s Save Analyzer &amp; 150% Guide</p>

      <div className="save-analyzer-hub">
        {!activeSave || !summary ? (
          <div className="upload-container">
            <label className="upload-label">
              <input type="file" onChange={handleFileUpload} accept=".save" style={{ display: 'none' }} />
              <Upload size={20} />
              <span>{isProcessing ? 'Processing...' : 'Upload Save File (.save)'}</span>
            </label>
            <p className="upload-hint">Unpack your Blasphemous save locally in browser to inspect loadout, map cells, bosses, cherubs &amp; 100%/150% audit.</p>
          </div>
        ) : (
          <div className="save-dashboard-card">
            <div className="save-dashboard-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <CheckCircle2 size={26} color="#c9a24d" />
                <div>
                  <h3 style={{ margin: 0, color: '#e3c16f', fontFamily: "'Cinzel', Georgia, serif", fontSize: '1.1rem', letterSpacing: '0.8px' }}>
                    Save Active {fileName ? `— ${fileName}` : ''}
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
                  <Compass size={15} /> Open Save Map
                </Link>
                <button className="clear-save-btn" onClick={clearSaveData}>
                  <Trash2 size={15} /> Remove Save
                </button>
              </div>
            </div>

            <div className="save-metrics-grid">
              <div className="metric-box">
                <span className="metric-label">Completion</span>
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
                <span className="metric-label">Mea Culpa</span>
                <span className="metric-value">Lv. {summary.counts.meaCulpaLevel} / 7</span>
              </div>
              <div className="metric-box">
                <span className="metric-label">Tears / Church</span>
                <span className="metric-value" style={{ fontSize: '0.95rem' }}>
                  {summary.meta.purgeTears.toLocaleString()} / {summary.meta.churchTears.toLocaleString()}
                </span>
              </div>
            </div>

            <HintBanner />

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
                  <p style={{ margin: 0, fontSize: '0.88rem', color: '#9e8f77' }}>No Rosary Beads equipped.</p>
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
                  <p style={{ margin: '0 0 8px', fontSize: '0.88rem', color: '#9e8f77' }}>No Relics equipped.</p>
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
    </div>
  );
}
