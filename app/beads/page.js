import ItemChecklist from '../components/shared/ItemChecklist';
import StaticCatalogReference from '../components/shared/StaticCatalogReference';
import { BEADS_LIST, ROSARY_DATA } from '../data/rosary';

export const metadata = {
  title: 'Rosary Beads Checklist (44 Beads & Locations)',
  description:
    'Interactive checklist for all 44 Blasphemous Rosary Beads synced with your save file or Manual Mode. Includes missable warnings, Wax/Guilt stages, and map coordinates.',
  alternates: { canonical: '/beads' },
};

export default function BeadsPage() {
  return (
    <>
      <div className="background-overlay"></div>
      <ItemChecklist
        title="Rosary Beads"
        subtitle="Cvstodia Collection Checklist"
        items={BEADS_LIST}
        detailsData={ROSARY_DATA}
        storageKey="blasphemous_beads"
        categories={['normal', 'dlc', 'ng-plus', 'secret', 'missable', 'true-ending']}
        detailLabels={{ primary: 'Effect', secondary: 'Location' }}
      >
        <StaticCatalogReference title="Rosary Beads" items={BEADS_LIST} detailsData={ROSARY_DATA} />
      </ItemChecklist>
    </>
  );
}
