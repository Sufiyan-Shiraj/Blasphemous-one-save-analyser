import HubClient from './components/HubClient';
import { getSiteUrl } from './lib/siteConfig';

export const metadata = {
  title: 'Cvstodia Archives — Blasphemous Save Analyzer, 150% Checklist & Map Atlas',
  description:
    'Analyze Blasphemous .save files locally in your browser. Track 100% / 150% True Torment completion, NPC quests, 38 Cherubs, all 993 map tiles, bosses, rosary beads, prayers, relics, bones, and Mea Culpa hearts.',
  alternates: { canonical: '/' },
};

const FAQ_ITEMS = [
  {
    q: 'Where is my Blasphemous save file located?',
    a: 'On Windows look inside %USERPROFILE%\\AppData\\LocalLow\\TheGameKitchen\\Blasphemous\\Savegames\\{SteamID}\\ and select savegame_0.save, savegame_1.save, etc. On Linux/Steam Deck look in ~/.config/unity3d/TheGameKitchen/Blasphemous/Savegames, and on macOS in ~/Library/Application Support/TheGameKitchen/Blasphemous/Savegames.',
  },
  {
    q: 'Is it safe? Does it upload or modify my save file?',
    a: 'All save decoding runs locally in your browser via Base64/JSON parsing. Your save file is never transmitted to a server and never modified on disk.',
  },
  {
    q: 'Can I use this tracker without a save file (Switch, PlayStation, Xbox)?',
    a: 'Yes. Toggle Manual Mode on the Hub, Progress Tracker, or any collectible page to check off bosses, cherubs, quests, rosary beads, prayers, relics, bones, and hearts manually in browser storage.',
  },
  {
    q: 'What counts toward Base 100% vs True Torment 150% completion?',
    a: 'Base 100% combines 809 base map cells (38%), gear items (14.75%), Ossuary bones (11%), stat & sword upgrades (9.5%), teleporters (7.5%), bosses & Ending A (15.75%), and 7 Confessor arenas (3.5%). NG+ True Torment adds 12 map cells (2.5%), 5 Stir of the Dawn bosses (10%), and 3 Penitences (37.5%).',
  },
  {
    q: 'How does Spoiler-Free Hidden Mode work?',
    a: 'Hidden Mode starts enabled when uploading a save so unreached rooms, uncollected items, and locked bosses remain redacted while stage-aware narrative hints guide your next move. Switch to Mode: Unlocked in the navbar anytime for full coordinates and item locations.',
  },
];

export default function Home() {
  const siteUrl = getSiteUrl();

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Cvstodia Archives — Blasphemous Save Analyzer & Atlas',
      url: siteUrl,
      description: metadata.description,
      applicationCategory: 'GameApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ];

  return (
    <div className="hub-wrapper">
      <div className="background-overlay"></div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <h1>CVSTODIA ARCHIVES</h1>
      <p className="subtitle">The Penitent One&apos;s Save Analyzer &amp; 150% Guide</p>

      <HubClient />

      <section className="hub-faq-section" aria-label="Frequently Asked Questions">
        <h2>Frequently Asked Questions</h2>
        <div className="faq-list">
          {FAQ_ITEMS.map((item) => (
            <details key={item.q} className="faq-item">
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
