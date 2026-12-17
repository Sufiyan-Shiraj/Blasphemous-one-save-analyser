import ItemChecklist from '../components/shared/ItemChecklist';
import StaticCatalogReference from '../components/shared/StaticCatalogReference';
import { HEARTS_LIST, HEARTS_DATA } from '../data/hearts';

export const metadata = {
  title: 'Mea Culpa Hearts Checklist (All 11 Sword Hearts)',
  description:
    'Interactive checklist for all 11 Mea Culpa Hearts in Blasphemous including NG+ Brilliant Heart of Dawn and True Ending C Apodictic Heart.',
  alternates: { canonical: '/hearts' },
};

export default function HeartsPage() {
  return (
    <>
      <div className="background-overlay"></div>
      <ItemChecklist
        title="Mea Culpa Hearts"
        subtitle="Forged Cores of the Penitent Blade"
        items={HEARTS_LIST}
        detailsData={HEARTS_DATA}
        storageKey="blasphemous_hearts"
        categories={['normal', 'dlc', 'ng-plus', 'true-ending']}
        detailLabels={{ primary: 'Effect', secondary: 'Found In' }}
      >
        <StaticCatalogReference title="Mea Culpa Hearts" items={HEARTS_LIST} detailsData={HEARTS_DATA} />
      </ItemChecklist>
    </>
  );
}
