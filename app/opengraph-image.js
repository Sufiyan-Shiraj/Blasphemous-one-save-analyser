import { ImageResponse } from 'next/og';

export const alt = 'Cvstodia Archives — Blasphemous Save Analyzer & 150% Atlas';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'radial-gradient(circle at center, #241010 0%, #070506 78%)',
          border: '6px solid #7d6235',
          color: '#e6dac3',
          padding: '48px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            display: 'flex',
            fontSize: 22,
            letterSpacing: 6,
            color: '#c9a24d',
            textTransform: 'uppercase',
            marginBottom: 16,
          }}
        >
          Blasphemous Save Analyzer &amp; World Atlas
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: 74,
            fontWeight: 700,
            letterSpacing: 8,
            color: '#e3c16f',
            marginBottom: 22,
          }}
        >
          CVSTODIA ARCHIVES
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: 28,
            color: '#d6c8ae',
            maxWidth: 900,
            lineHeight: 1.4,
          }}
        >
          100% &amp; 150% True Torment Tracker • 993-Tile Map • 38 Cherubs • NPC Quests • Spoiler-Free Hints
        </div>
      </div>
    ),
    { ...size }
  );
}
