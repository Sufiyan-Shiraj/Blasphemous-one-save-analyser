"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSaveStore } from '../store/saveStore';
import { Eye, EyeOff, Upload } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const { isLoaded, spoilerMode, toggleSpoilerMode } = useSaveStore();

  const navItems = [
    { name: 'Hub', path: '/' },
    { name: '100% Tracker', path: '/progress' },
    { name: 'Map Explorer', path: '/map' },
    { name: 'Rosary Beads', path: '/beads' },
    { name: 'Prayers', path: '/prayers' },
    { name: 'Relics', path: '/relics' },
    { name: 'Bones', path: '/bones' },
    { name: 'Hearts', path: '/hearts' },
  ];

  return (
    <nav className="navbar">
      <div className="nav-logo">
        <Link href="/">BLASPHEMOVS</Link>
      </div>
      <div className="nav-links">
        {navItems.map((item) => (
          <Link
            key={item.path}
            href={item.path}
            className={`nav-link ${pathname === item.path ? 'active' : ''}`}
          >
            {item.name}
          </Link>
        ))}
      </div>
      <div className="nav-mode-wrap">
        {isLoaded ? (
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
            <span>{spoilerMode === 'hidden' ? 'Mode: Hidden' : 'Mode: Unlocked'}</span>
          </button>
        ) : (
          <Link href="/" className="mode-pill no-save" title="Upload your .save file in Hub">
            <Upload size={14} />
            <span>Upload Save</span>
          </Link>
        )}
      </div>
    </nav>
  );
}
