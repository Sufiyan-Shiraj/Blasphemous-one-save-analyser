"use client";

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSaveStore, useManualStore, useIsClient } from '../store/saveStore';
import { Eye, EyeOff, Upload, Menu, X, CheckSquare } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const isClient = useIsClient();
  const { isLoaded, spoilerMode, toggleSpoilerMode } = useSaveStore();
  const { manualMode, toggleManualMode } = useManualStore();
  const [menuOpen, setMenuOpen] = useState(false);

  const activeSave = isClient && isLoaded;
  const activeManual = isClient && manualMode;

  const navItems = [
    { name: 'Hub', path: '/' },
    { name: '100% Tracker', path: '/progress' },
    { name: 'Map Explorer', path: '/map' },
    { name: 'Rosary Beads', path: '/beads' },
    { name: 'Prayers', path: '/prayers' },
    { name: 'Relics', path: '/relics' },
    { name: 'Bones', path: '/bones' },
    { name: 'Hearts', path: '/hearts' },
    { name: 'Guides', path: '/guides' },
  ];

  const isNavActive = (path) =>
    path === '/guides' ? pathname.startsWith('/guides') : pathname === path;

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="nav-logo">
        <Link href="/" onClick={closeMenu}>BLASPHEMOVS</Link>
      </div>

      <div className="nav-links">
        {navItems.map((item) => (
          <Link
            key={item.path}
            href={item.path}
            className={`nav-link ${isNavActive(item.path) ? 'active' : ''}`}
          >
            {item.name}
          </Link>
        ))}
      </div>

      <div className="nav-actions">
        {activeManual && (
          <button
            type="button"
            onClick={toggleManualMode}
            className="mode-pill unlocked nav-manual-pill"
            title="Manual Tracking is ON. Click to turn off or manage."
          >
            <CheckSquare size={13} />
            <span className="mode-pill-label">Manual</span>
          </button>
        )}

        <div className="nav-mode-wrap">
          {activeSave ? (
            <button
              type="button"
              onClick={toggleSpoilerMode}
              className={`mode-pill ${spoilerMode === 'unlocked' ? 'unlocked' : 'hidden-mode'}`}
              title={
                spoilerMode === 'hidden'
                  ? 'Hidden Mode: Hides locked/unrevealed spoilers & guides via hints. Click to unlock full reveal.'
                  : 'Unlocked Mode: Reveals entire map & all item locations while keeping next-step hints.'
              }
            >
              {spoilerMode === 'hidden' ? <EyeOff size={14} /> : <Eye size={14} />}
              <span className="mode-pill-label">
                {spoilerMode === 'hidden' ? 'Hidden' : 'Unlocked'}
              </span>
            </button>
          ) : (
            <Link href="/" onClick={closeMenu} className="mode-pill no-save" title="Upload your .save file in Hub">
              <Upload size={14} />
              <span className="mode-pill-label">Upload Save</span>
            </Link>
          )}
        </div>

        <button
          type="button"
          className="nav-hamburger"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {menuOpen && (
        <div className="nav-mobile-drawer">
          <div className="nav-mobile-grid">
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                onClick={closeMenu}
                className={`nav-mobile-link ${isNavActive(item.path) ? 'active' : ''}`}
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
