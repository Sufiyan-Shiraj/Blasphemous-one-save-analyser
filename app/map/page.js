import { Suspense } from 'react';
import MapView from '../components/map/MapView';

export const metadata = {
  title: 'Interactive Cvstodia Map Explorer (993 Tiles & Contents)',
  description:
    'Interactive 993-tile world atlas for Blasphemous with game-accurate walls, doorways, bosses, Prie Dieus, Teleport Mirrors, Confessors, Cherubs, and Hidden/Untouched discovery filters.',
  alternates: { canonical: '/map' },
};

export default function MapPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '85vh', background: '#070506' }} />}>
      <MapView />
    </Suspense>
  );
}
