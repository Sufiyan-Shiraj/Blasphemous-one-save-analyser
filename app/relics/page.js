import ItemChecklist from '../components/shared/ItemChecklist';
import StaticCatalogReference from '../components/shared/StaticCatalogReference';
import { RELICS_LIST, RELICS_DATA } from '../data/relics';

export const metadata = {
  title: 'Relics Checklist (All 7 Traversal Relics)',
  description:
    'Interactive checklist for all 7 Blasphemous Relics with locations, map coordinates, and save file sync.',
  alternates: { canonical: '/relics' },
};

export default function RelicsPage() {
  return (
    <>
      <div className="background-overlay"></div>
      <ItemChecklist
        title="Relics"
        subtitle="Visions of the Miracle"
        items={RELICS_LIST}
        detailsData={RELICS_DATA}
        storageKey="blasphemous_relics"
        categories={['normal']}
        detailLabels={{ primary: 'Passive Vision', secondary: 'Acquisition' }}
      >
        <StaticCatalogReference title="Relics" items={RELICS_LIST} detailsData={RELICS_DATA} />
      </ItemChecklist>
    </>
  );
}
