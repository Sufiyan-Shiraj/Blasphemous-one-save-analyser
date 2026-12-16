"use client";

import ItemChecklist from '../components/shared/ItemChecklist';
import { HEARTS_LIST, HEARTS_DATA } from '../data/hearts';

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
      />
    </>
  );
}
