import ItemChecklist from '../components/shared/ItemChecklist';
import StaticCatalogReference from '../components/shared/StaticCatalogReference';
import { BONES_LIST, BONES_DATA } from '../data/bones';

export const metadata = {
  title: 'Ossuary Bones Checklist (All 44 Collectible Bones)',
  description:
    'Track all 44 Blasphemous Ossuary Bones with Held vs Placed in Albero Ossuary tracking, room coordinates, and Isidora unlock progress.',
  alternates: { canonical: '/bones' },
};

export default function BonesPage() {
  return (
    <>
      <div className="background-overlay"></div>
      <ItemChecklist
        title="Ossuary Bones"
        subtitle="Collectibles of the Deceased"
        items={BONES_LIST}
        detailsData={BONES_DATA}
        storageKey="blasphemous_bones"
        categories={['normal']}
        detailLabels={{ primary: 'Status', secondary: 'Found In' }}
      >
        <StaticCatalogReference title="Ossuary Bones" items={BONES_LIST} detailsData={BONES_DATA} />
      </ItemChecklist>
    </>
  );
}
