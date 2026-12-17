import ItemChecklist from '../components/shared/ItemChecklist';
import StaticCatalogReference from '../components/shared/StaticCatalogReference';
import { PRAYERS_LIST, PRAYERS_DATA } from '../data/prayers';

export const metadata = {
  title: 'Prayers Checklist (17 Magical Verses)',
  description:
    'Track all 17 Blasphemous Prayers including Stir of Dawn and Strife & Ruin verses, with effects, locations, missable notes, and map jump links.',
  alternates: { canonical: '/prayers' },
};

export default function PrayersPage() {
  return (
    <>
      <div className="background-overlay"></div>
      <ItemChecklist
        title="Prayers"
        subtitle="Magical Verses of Cvstodia"
        items={PRAYERS_LIST}
        detailsData={PRAYERS_DATA}
        storageKey="blasphemous_prayers"
        categories={['normal', 'dlc']}
        detailLabels={{ primary: 'Miracle Effect', secondary: 'Found In' }}
      >
        <StaticCatalogReference title="Prayers" items={PRAYERS_LIST} detailsData={PRAYERS_DATA} />
      </ItemChecklist>
    </>
  );
}
