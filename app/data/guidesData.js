import { BEADS_LIST, ROSARY_DATA } from './rosary.js';
import { PRAYERS_LIST, PRAYERS_DATA } from './prayers.js';
import { RELICS_LIST, RELICS_DATA } from './relics.js';
import { BONES_LIST, BONES_DATA } from './bones.js';
import { HEARTS_LIST, HEARTS_DATA } from './hearts.js';
import { GAME_DATA } from './gameData.js';
import {
  ALMS_TIERS,
  MISSABLE_META_BY_KEY,
  NPC_QUESTLINES,
  getCoordsForKey,
  getPctWeight,
} from './worldCatalog.js';

function lookupDetails(detailsData, name) {
  return (detailsData && detailsData[name]) || (detailsData?.Data && detailsData.Data[name]) || {};
}

function buildCollectibleGuide({ slug, title, description, trackerPath, list, detailsData, intro }) {
  const rows = list.map((item) => {
    const d = lookupDetails(detailsData, item.name);
    const key = item.aliasIds || item.id;
    const coords = getCoordsForKey(key);
    const weightPct = getPctWeight(key);
    const missable = MISSABLE_META_BY_KEY[item.id] || (item.tags?.includes('missable') ? 'Can be permanently missed depending on quest order.' : null);
    return {
      id: item.id,
      name: item.name,
      subtitle: d.location || coords?.area || 'Cvstodia',
      details: d.effect || '',
      coords: coords ? { x: coords.x, y: coords.y } : null,
      weightPct,
      missable,
      tags: (item.tags || []).filter((t) => t !== 'normal'),
    };
  });

  return { slug, title, description, trackerPath, intro, countLabel: `${rows.length} Entries`, rows };
}

const ALL_GUIDES = [
  buildCollectibleGuide({
    slug: 'rosary-beads',
    title: 'All 44 Rosary Beads Guide',
    description: 'Complete Blasphemous Rosary Beads guide with effects, exact map coordinates, Wax/Guilt evolutions, DLC beads, and +0.25% base completion weights.',
    trackerPath: '/beads',
    list: BEADS_LIST,
    detailsData: ROSARY_DATA,
    intro: '30 base Rosary Beads award +0.25% each (7.50% total toward 100%). Evolved beads (Red Wax, Blue Wax, and Weight of True Guilt) retain credit across evolution stages.',
  }),
  buildCollectibleGuide({
    slug: 'prayers',
    title: 'All 17 Prayers Guide',
    description: 'All Blasphemous Prayers including Stir of Dawn and Strife & Ruin additions, Miracle effects, locations, and +0.25% completion markers.',
    trackerPath: '/prayers',
    list: PRAYERS_LIST,
    detailsData: PRAYERS_DATA,
    intro: '13 base Prayers count for +0.25% each toward Base 100%. Note that Tiento to your Thorned Hairs (PR11) depends on Cleofas quest progression.',
  }),
  buildCollectibleGuide({
    slug: 'relics',
    title: 'All 7 Relics Guide',
    description: 'How to find all 7 exploration Relics in Blasphemous to reveal blood platforms, roots, toxic fog immunity, bottomless chasm falls, and corpse dialogues.',
    trackerPath: '/relics',
    list: RELICS_LIST,
    detailsData: RELICS_DATA,
    intro: 'All 7 Relics count toward Base 100% (+0.25% each = 1.75%). Unlocking Blood Perpetuated in Sand, Three Gnarled Tongues, and Linen of Golden Thread opens the full Cvstodia map.',
  }),
  buildCollectibleGuide({
    slug: 'ossuary-bones',
    title: 'All 44 Ossuary Bones Guide',
    description: 'Every Collectible Bone in Blasphemous with room locations, coordinates, +0.25% weights, and the 30-bone Albero Ossuary unlock for Isidora.',
    trackerPath: '/bones',
    list: BONES_LIST,
    detailsData: BONES_DATA,
    intro: 'All 44 Collectible Bones award +0.25% each (11.0% total). Placing 30 bones in the Albero Ossuary opens the inner tomb of Isidora, Voice of the Dead, required for Ending C.',
  }),
  buildCollectibleGuide({
    slug: 'mea-culpa-hearts',
    title: 'All 11 Mea Culpa Hearts Guide',
    description: 'Every Mea Culpa sword heart in Blasphemous including Confessor dungeon rewards, NG+ Brilliant Heart of Dawn, and True Ending C Apodictic Heart.',
    trackerPath: '/hearts',
    list: HEARTS_LIST,
    detailsData: HEARTS_DATA,
    intro: '9 base Mea Culpa Hearts award +0.25% each toward 100%. Apodictic Heart of Mea Culpa (HE201) cannot be removed once equipped and unlocks the final True Ending C path before Crisanta.',
  }),
  {
    slug: 'bosses-and-confessors',
    title: 'Bosses, Confessor Statues & Amanecidas Guide',
    description: 'All Blasphemous bosses, 7 Confessor Dungeon arenas (+3.5% & Ending A), and Stir of the Dawn NG+ Amanecida encounters with completion weights and map links.',
    trackerPath: '/progress',
    intro: 'Main bosses award 1.0% or 2.0% each, each of the 7 Confessor Statues gives +0.5% (3.5% total + Ending A), and NG+ True Torment Amanecidas + Laudes contribute +10.0% toward 150%.',
    countLabel: `${GAME_DATA.auditFlags.length} Milestones`,
    rows: GAME_DATA.auditFlags.map((f) => {
      const coords = getCoordsForKey(f.id);
      return {
        id: f.id,
        name: f.label,
        subtitle: `${f.category}${coords?.area ? ` • ${coords.area}` : ''}`,
        details: coords?.room ? `Room: ${coords.room}` : `Completion Flag: ${f.id}`,
        coords: coords ? { x: coords.x, y: coords.y } : null,
        weightPct: f.pct,
        missable: f.id === 'D06Z01S25_BOSSDEAD' ? 'Equip Apodictic Heart before Crisanta to unlock Ending C.' : null,
        tags: f.category === 'Amanecida (NG+)' ? ['ng-plus'] : [],
      };
    }),
  },
  {
    slug: 'children-of-moonlight',
    title: 'All 38 Children of Moonlight (Cherubs) Guide',
    description: 'Exact area, room name, and tile coordinates for every trapped Cherub in Blasphemous, plus Jocinero bull mural rewards.',
    trackerPath: '/progress',
    intro: 'Rescue all 38 caged Children of Moonlight scattered across Cvstodia and return to the Bull Painting in The Sleeping Canvases [66, 32] for Linen of Golden Thread (20 Cherubs) and Campanillero (38 Cherubs).',
    countLabel: `${GAME_DATA.cherubs.length} Cherubs`,
    rows: GAME_DATA.cherubs.map((ch) => ({
      id: ch.id,
      name: ch.name,
      subtitle: `${ch.area} • ${ch.room}`,
      details: `Reveal / rescue at tile [${ch.cell[0]}, ${ch.cell[1]}]`,
      coords: { x: ch.cell[0], y: ch.cell[1] },
      weightPct: 0,
      missable: null,
      tags: [],
    })),
  },
  {
    slug: 'npc-quests-and-endings',
    title: 'NPC Quests, Missables & Endings (A / B / C) Guide',
    description: 'Complete Blasphemous NPC sidequest walkthroughs for Gemino, Tirso, Redento, Cleofas, Lvdovico, Altasgracias, Nacimiento, Miriam, Wounds of Eventide Ending C, and Amanecidas.',
    trackerPath: '/progress?tab=quests',
    intro: 'Pay close attention to missable lockouts: Gemino’s Olive Oil timer, Tirso’s herb delivery order before bosses, Cleofas on Archcathedral Rooftops, and claiming Incomplete Scapular BEFORE meeting Esdras on the Bridge for Ending C.',
    countLabel: `${NPC_QUESTLINES.length} Questlines`,
    rows: NPC_QUESTLINES.map((q) => ({
      id: q.id,
      name: q.name,
      subtitle: `${q.area}`,
      details: `${q.steps.map((s, idx) => `${idx + 1}. ${s.label}`).join(' | ')} — Rewards: ${q.reward}`,
      coords: { x: q.coords[0], y: q.coords[1] },
      weightPct: 0,
      missable: q.missable,
      tags: q.stage === 'ngplus' ? ['ng-plus'] : q.stage === 'dlc' ? ['dlc'] : [],
    })),
  },
  {
    slug: 'prie-dieu-teleporters',
    title: 'Prie Dieu Teleport Shrines & Church Alms Guide',
    description: 'All Blasphemous portal shrines (+7.5% base map travel weight) plus the complete Albero Church donation table from 2,000 to 100,000 Tears.',
    trackerPath: '/progress',
    intro: 'Activating Teleport Shrines awards up to 7.50% completion toward Base 100%. Donating Tears inside Albero Church unlocks Prie Dieu Fervour refills (10k), Prie Dieu fast travel (20k), two DLC Rosary Beads, and an unlockable skin (100k).',
    countLabel: `${GAME_DATA.teleporters.length + ALMS_TIERS.length} Entries`,
    rows: [
      ...GAME_DATA.teleporters.map((t) => {
        const coords = getCoordsForKey(t.id);
        return {
          id: t.id,
          name: `Teleport Shrine: ${t.name}`,
          subtitle: `${t.scene}${coords?.area ? ` • ${coords.area}` : ''}`,
          details: t.activeAtStart ? 'Active at start in Albero (0% weight)' : 'Activate mirrored portal shrine',
          coords: coords ? { x: coords.x, y: coords.y } : null,
          weightPct: t.pct,
          missable: null,
          tags: [],
        };
      }),
      ...ALMS_TIERS.map((a) => ({
        id: `alms_${a.tears}`,
        name: `Church Donation: ${a.tears.toLocaleString()} Tears`,
        subtitle: 'Albero Church Offering Box',
        details: a.label,
        coords: { x: 31, y: 41 },
        weightPct: a.rewardId ? 0 : 0,
        missable: null,
        tags: ['dlc'],
      })),
    ],
  },
  {
    slug: 'mea-culpa-skills',
    title: 'Mea Culpa Sword Skills & Stat Shrines Guide',
    description: 'All 15 Mea Culpa combat skills with Tear costs and tier prerequisites, plus Life, Fervour, and Mea Culpa altar upgrade percentages (+9.5% Base).',
    trackerPath: '/progress',
    intro: 'While unlocking combat skills consumes Tears and empowers your combo kit, the Base 100% percentage comes specifically from the 7 Mea Culpa Altars (+3.5%), 6 Life Ladies of Six Sorrows (+3.0%), and 6 Fervour Oil Shrines (+3.0%).',
    countLabel: `${GAME_DATA.skills.length} Skills`,
    rows: GAME_DATA.skills.map((s) => ({
      id: s.id,
      name: `${s.name} (Tier ${s.tier})`,
      subtitle: `Cost: ${s.cost.toLocaleString()} Tears${s.parentSkill !== 'NO DEPENDENCY' ? ` • Requires ${s.parentSkill}` : ''}`,
      details: `${s.description} (${s.instructions})`,
      coords: { x: 30, y: 40 },
      weightPct: 0,
      missable: null,
      tags: [],
    })),
  },
  {
    slug: '100-and-150-completion',
    title: 'Blasphemous 100% & 150% Completion Breakdown',
    description: 'Exact mathematical breakdown of Base 100% completion and True Torment NG+ 150% completion verified against Blasphemous game files.',
    trackerPath: '/progress',
    intro: 'Base 100% sums 8 exact categories. True Torment (New Game+) pushes maximum save completion to 150.00% via Stir of the Dawn content and Sacred Penitences. DLC items outside base lists add utility without shifting Base 100%.',
    countLabel: '150.00% Formula',
    rows: [
      { id: 'c_map', name: 'Base Map Discovery', subtitle: '809 Non-Ignored Base Cells', details: '38.00% max (Base Map)', coords: { x: 40, y: 41 }, weightPct: 38, missable: null, tags: [] },
      { id: 'c_boss', name: 'Base Story Bosses + Ending A', subtitle: 'Warden -> Escribar & Cvstodia of Sin', details: '15.75% max (14.00% Bosses + 1.75% Ending A)', coords: { x: 84, y: 61 }, weightPct: 15.75, missable: 'Unlock Ending A after conquering all 7 Confessor Arenas.', tags: [] },
      { id: 'c_gear', name: 'Base Equippable Gear (59 Items)', subtitle: '30 Beads + 13 Prayers + 7 Relics + 9 Hearts', details: '14.75% max (+0.25% each)', coords: { x: 31, y: 41 }, weightPct: 14.75, missable: 'Watch Gemino, Tirso, and Cleofas quests for missables.', tags: [] },
      { id: 'c_bones', name: 'Ossuary Collectible Bones (44)', subtitle: 'CO01 through CO44', details: '11.00% max (+0.25% each)', coords: { x: 32, y: 40 }, weightPct: 11, missable: null, tags: [] },
      { id: 'c_upg', name: 'Shrine Stat & Blade Upgrades (19)', subtitle: '6 Life + 6 Fervour + 7 Mea Culpa Altars', details: '9.50% max (+0.50% each)', coords: { x: 43, y: 31 }, weightPct: 9.5, missable: null, tags: [] },
      { id: 'c_tp', name: 'Prie Dieu Teleport Shrines', subtitle: 'Fast-Travel Portal Mirrors', details: '7.50% max', coords: { x: 56, y: 31 }, weightPct: 7.5, missable: null, tags: [] },
      { id: 'c_conf', name: '7 Confessor Dungeon Arenas', subtitle: 'Destroyed with Weight of True Guilt', details: '3.50% max (+0.50% each)', coords: { x: 50, y: 39 }, weightPct: 3.5, missable: null, tags: [] },
      { id: 'c_ngm', name: 'NG+ Map Cells (12) + 5 Amanecidas', subtitle: 'Stir of the Dawn (True Torment)', details: '12.50% max (2.50% Cells + 10.00% Bosses)', coords: { x: 55, y: 47 }, weightPct: 12.5, missable: null, tags: ['ng-plus'] },
      { id: 'c_pen', name: '3 Sacred Penitences (PE01 / PE02 / PE03)', subtitle: 'Completed on separate NG+ ascensions', details: '37.50% max (+12.50% each)', coords: { x: 6, y: 42 }, weightPct: 37.5, missable: null, tags: ['ng-plus'] },
    ],
  },
];

const GUIDES_BY_SLUG = Object.fromEntries(ALL_GUIDES.map((g) => [g.slug, g]));

export function getAllGuides() {
  return ALL_GUIDES;
}

export function getAllGuideSlugs() {
  return ALL_GUIDES.map((g) => g.slug);
}

export function getGuideBySlug(slug) {
  return GUIDES_BY_SLUG[slug] || null;
}
