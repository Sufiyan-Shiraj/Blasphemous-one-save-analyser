import { Suspense } from 'react';
import ProgressClient from '../components/ProgressClient';
import { GAME_DATA } from '../data/gameData';

export const metadata = {
  title: '100% & 150% Completion Tracker — Bosses, Cherubs, Quests & Skills',
  description:
    'Audit your Blasphemous save or track manually across Bosses, 7 Confessor Statues, 38 Children of Moonlight Cherubs, 12 NPC Questlines, Teleport Shrines, Mea Culpa Skills, and True Torment NG+ 150%.',
  alternates: { canonical: '/progress' },
};

export default function ProgressPage() {
  return (
    <>
      <div className="background-overlay"></div>
      <Suspense fallback={<div className="progress-wide-container" style={{ minHeight: '70vh' }} />}>
        <ProgressClient />
      </Suspense>
      <div style={{ maxWidth: '1120px', margin: '0 auto 36px', padding: '0 14px' }}>
        <details className="seo-index-details">
          <summary>Reference Index: 100% / 150% Tracked Objectives &amp; Collectibles ({GAME_DATA.cherubs.length} Cherubs, {GAME_DATA.skills.length} Sword Skills, {GAME_DATA.teleporters.length} Teleporters)</summary>
          <p>
            {`Tracks ${GAME_DATA.mapCompletion.baseNonIgnoredCount} base map cells (38.0%), 44 Ossuary Bones (11.0%), 59 base equippable items (14.75%), 19 stat/sword upgrades (9.5%), Teleport Shrines (7.5%), Bosses & Ending A (15.75%), and 7 Confessor Statues (3.5%) toward 100%, plus 12 NG+ map cells (2.5%), 5 Stir of the Dawn bosses (10.0%), and 3 Penitences (37.5%) toward 150%.`}
          </p>
        </details>
      </div>
    </>
  );
}
