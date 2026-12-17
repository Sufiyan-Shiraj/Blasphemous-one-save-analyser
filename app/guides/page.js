import Link from 'next/link';
import { getAllGuides } from '../data/guidesData';

export const metadata = {
  title: 'Blasphemous Guides, Item Locations & 150% Completion Index',
  description:
    'Complete searchable reference index for Blasphemous: all 44 Rosary Beads, 17 Prayers, 7 Relics, 44 Bones, 11 Hearts, 38 Cherubs, NPC Quests, Bosses, and 100%/150% formula.',
  alternates: { canonical: '/guides' },
};

export default function GuidesIndexPage() {
  const guides = getAllGuides();

  return (
    <>
      <div className="background-overlay"></div>
      <div className="guides-shell">
        <header style={{ marginBottom: '28px', textAlign: 'center' }}>
          <h1>Cvstodia Reference Guides</h1>
          <p className="subtitle">
            Complete Blasphemous item locations, missable warnings, quest steps, and 100% / 150% rules
          </p>
          <div style={{ marginTop: '14px', display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/" className="action-gold-btn">Upload Save in Hub</Link>
            <Link href="/progress" className="action-gold-btn">Open 150% Tracker</Link>
            <Link href="/map" className="action-gold-btn">Open Map Atlas</Link>
          </div>
        </header>

        <div className="hub-grid" style={{ maxWidth: '1120px', margin: '0 auto' }}>
          {guides.map((g) => (
            <Link key={g.slug} href={`/guides/${g.slug}`} className="hub-card" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
              <span className="tag" style={{ marginLeft: 0 }}>{g.countLabel}</span>
              <h2 style={{ fontSize: '1.08rem' }}>{g.title}</h2>
              <p style={{ margin: 0 }}>{g.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
