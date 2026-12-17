import { sampleArea } from './sampleMapData.js';
import { GAME_DATA } from './gameData.js';
import { BEADS_LIST } from './rosary.js';
import { PRAYERS_LIST } from './prayers.js';
import { RELICS_LIST } from './relics.js';
import { BONES_LIST } from './bones.js';
import { HEARTS_LIST } from './hearts.js';

export const STAGE_OPTIONS = [
  { id: 'act1', label: 'Act I • The Three Wounds' },
  { id: 'act2', label: 'Act II • Bridge & Masks' },
  { id: 'act3', label: 'Act III • Rooftops & Summit' },
  { id: 'dlc', label: 'DLC & True Ending' },
  { id: 'ngplus', label: 'NG+ • True Torment' },
];

const AREA_TO_STAGE = {
  'Brotherhood of the Silent Sorrow': 'act1',
  Albero: 'act1',
  'Wasteland of the Buried Churches': 'act1',
  'Mercy Dreams': 'act1',
  'Where Olive Trees Wither': 'act1',
  'Graveyard of the Peaks': 'act1',
  'Convent of Our Lady of the Charred Visage': 'act1',
  'Mountains of the Endless Dusk': 'act1',
  Jondo: 'act1',
  'Grievance Ascends': 'act1',
  'Desecrated Cistern': 'act1',
  Petrous: 'act1',
  'The Holy Line': 'act1',
  'Bridge of the Three Calvaries': 'act2',
  'Patio of the Silent Steps': 'act2',
  'Mother of Mothers': 'act2',
  'Library of the Negated Words': 'act2',
  'The Sleeping Canvases': 'act2',
  'Wall of the Holy Prohibitions': 'act2',
  'Knot of the Three Words': 'act2',
  'Archcathedral Rooftops': 'act3',
  'Deambulatory of His Holiness': 'act3',
  'Echoes of Salt': 'dlc',
  'The Resting Place of the Sister': 'dlc',
  'Mourning and Havoc': 'dlc',
  'All the Tears of the Sea': 'dlc',
  'Ferrous Tree': 'ngplus',
  'Hall of the Dawning': 'ngplus',
};

const RAW_COORDS_BY_KEY = {};
const registerCoord = (key, entry) => {
  if (key && !RAW_COORDS_BY_KEY[key]) {
    RAW_COORDS_BY_KEY[key] = entry;
  }
};

(sampleArea?.rooms || []).forEach((rm) => {
  (rm.tiles || []).forEach((t) => {
    (t.contents || []).forEach((c) => {
      const loc = { x: t.x, y: t.y, area: t.area || rm.area_id, room: t.room || rm.room_name };
      if (c.id) registerCoord(c.id, loc);
      if (c.flag) registerCoord(c.flag, loc);
    });
  });
});

(GAME_DATA.cherubs || []).forEach((ch) => {
  if (Array.isArray(ch.cell) && ch.cell.length >= 2) {
    registerCoord(ch.id, { x: ch.cell[0], y: ch.cell[1], area: ch.area, room: ch.room });
  }
});

// Confessor flags in gameData end with _ARENACOMPLETED while map tiles tag CONFESSOR_N
for (let n = 1; n <= 7; n += 1) {
  if (RAW_COORDS_BY_KEY[`CONFESSOR_${n}`]) {
    registerCoord(`CONFESSOR_${n}_ARENACOMPLETED`, RAW_COORDS_BY_KEY[`CONFESSOR_${n}`]);
  }
}

// Evolved bead chains share origin coordinates when no dedicated cell is tagged
const COORD_ALIASES = {
  RB18: 'RB17',
  RB19: 'RB17',
  RB25: 'RB24',
  RB26: 'RB24',
  RB39: 'RB38',
  RB40: 'RB38',
  RB41: 'RB38',
  D07Z01S03_ENDING_A: { x: 84, y: 61, area: 'Deambulatory of His Holiness', room: 'D07Z01S03 - Cradle of Affliction' },
  'Framework.Penitences.PenitencePE01': { x: 6, y: 42, area: 'Brotherhood of the Silent Sorrow', room: 'D17Z01S02 - Penitence Altar' },
  'Framework.Penitences.PenitencePE02': { x: 6, y: 42, area: 'Brotherhood of the Silent Sorrow', room: 'D17Z01S02 - Penitence Altar' },
  'Framework.Penitences.PenitencePE03': { x: 6, y: 42, area: 'Brotherhood of the Silent Sorrow', room: 'D17Z01S02 - Penitence Altar' },
};

Object.entries(COORD_ALIASES).forEach(([key, target]) => {
  if (typeof target === 'string' && RAW_COORDS_BY_KEY[target]) {
    registerCoord(key, RAW_COORDS_BY_KEY[target]);
  } else if (target && typeof target === 'object') {
    registerCoord(key, target);
  }
});

export const COORDS_BY_KEY = RAW_COORDS_BY_KEY;

export function getCoordsForKey(keyOrKeys) {
  if (!keyOrKeys) return null;
  const list = Array.isArray(keyOrKeys) ? keyOrKeys : [keyOrKeys];
  for (const k of list) {
    if (COORDS_BY_KEY[k]) return COORDS_BY_KEY[k];
  }
  return null;
}

const RAW_PCT_BY_KEY = {};
const baseSet = new Set([
  ...(GAME_DATA.basePctItemIds?.beads || []),
  ...(GAME_DATA.basePctItemIds?.prayers || []),
  ...(GAME_DATA.basePctItemIds?.relics || []),
  ...(GAME_DATA.basePctItemIds?.swords || []),
]);
baseSet.forEach((id) => {
  RAW_PCT_BY_KEY[id] = 0.25;
});
// Mid-stage bead evolutions still count once matured
['RB17', 'RB18', 'RB24', 'RB25', 'RB38', 'RB39', 'RB40'].forEach((id) => {
  RAW_PCT_BY_KEY[id] = 0.25;
});
(BONES_LIST || []).forEach((b) => {
  RAW_PCT_BY_KEY[b.id] = 0.25;
});
(GAME_DATA.auditFlags || []).forEach((f) => {
  RAW_PCT_BY_KEY[f.id] = f.pct;
});
(GAME_DATA.teleporters || []).forEach((t) => {
  if (t.pct > 0) RAW_PCT_BY_KEY[t.id] = t.pct;
});
[
  'Framework.Penitences.PenitencePE01',
  'Framework.Penitences.PenitencePE02',
  'Framework.Penitences.PenitencePE03',
].forEach((pId) => {
  RAW_PCT_BY_KEY[pId] = 12.5;
});

export const PCT_WEIGHT_BY_KEY = RAW_PCT_BY_KEY;

export function getPctWeight(keyOrKeys) {
  const list = Array.isArray(keyOrKeys) ? keyOrKeys : [keyOrKeys];
  for (const k of list) {
    if (PCT_WEIGHT_BY_KEY[k] !== undefined) return PCT_WEIGHT_BY_KEY[k];
  }
  return 0;
}

export const MISSABLE_META_BY_KEY = {
  RB01: 'Missed if you kill Esdras instead of finishing the Ending C Scapular path, or leave earlier quests unfinished.',
  RB10: 'Missable (Gemino Quest): Defeat Our Lady of the Charred Visage before delivering burning olive oil and Gemino freezes.',
  RB12: 'Missable until Altasgracias / Redento side paths or early progression gates are cleared carefully.',
  RB37: 'Only granted if you deliver all herbs to Tirso before fighting bosses so the Kissers of Wounds survive.',
  PR11: 'Missed if Cleofas falls from Archcathedral Rooftops before receiving the Cord of the True Burying.',
  HE201: 'Required for Ending C — locked if you defeat Crisanta on Archcathedral Rooftops before forging/equipping Apodictic Heart.',
  QI203: 'True Ending Missable: Claim Incomplete Scapular in Resting Place of the Sister before encountering Esdras on the Bridge.',
};

const RAW_STAGE_BY_KEY = {};
const deriveStage = (tags = [], area = '') => {
  if (tags.includes('ng-plus')) return 'ngplus';
  if (tags.includes('true-ending') || tags.includes('dlc')) return 'dlc';
  if (AREA_TO_STAGE[area]) return AREA_TO_STAGE[area];
  return 'act1';
};

[BEADS_LIST, PRAYERS_LIST, RELICS_LIST, BONES_LIST, HEARTS_LIST].forEach((list) => {
  list.forEach((item) => {
    const loc = getCoordsForKey(item.aliasIds || item.id);
    const st = deriveStage(item.tags || [], loc?.area || '');
    RAW_STAGE_BY_KEY[item.id] = st;
    (item.aliasIds || []).forEach((aid) => {
      RAW_STAGE_BY_KEY[aid] = st;
    });
  });
});

(GAME_DATA.auditFlags || []).forEach((f) => {
  if (f.category === 'Amanecida (NG+)') RAW_STAGE_BY_KEY[f.id] = 'ngplus';
  else if (f.id === 'D07Z01S03_ENDING_A') RAW_STAGE_BY_KEY[f.id] = 'act3';
  else {
    const loc = getCoordsForKey(f.id);
    RAW_STAGE_BY_KEY[f.id] = AREA_TO_STAGE[loc?.area] || (f.category === 'Confessor' ? 'act2' : 'act1');
  }
});

(GAME_DATA.cherubs || []).forEach((c) => {
  RAW_STAGE_BY_KEY[c.id] = AREA_TO_STAGE[c.area] || 'act2';
});

(GAME_DATA.teleporters || []).forEach((t) => {
  const loc = getCoordsForKey(t.id);
  RAW_STAGE_BY_KEY[t.id] = AREA_TO_STAGE[loc?.area] || 'act1';
});

(GAME_DATA.skills || []).forEach((s) => {
  RAW_STAGE_BY_KEY[s.id] = s.tier >= 5 ? 'act3' : s.tier >= 3 ? 'act2' : 'act1';
});

export const ITEM_STAGE_BY_KEY = RAW_STAGE_BY_KEY;

export function getStageForKey(keyOrKeys, fallbackTags = []) {
  const list = Array.isArray(keyOrKeys) ? keyOrKeys : [keyOrKeys];
  for (const k of list) {
    if (ITEM_STAGE_BY_KEY[k]) return ITEM_STAGE_BY_KEY[k];
  }
  return deriveStage(fallbackTags, '');
}

export const ALMS_TIERS = [
  { tears: 2000, label: 'Absolve Guilt at Albero Church (Fee)', rewardId: null },
  { tears: 5000, label: 'Token of Appreciation Rosary Bead (RB104)', rewardId: 'RB104' },
  { tears: 10000, label: 'Prie Dieus Replenish Fervour', rewardId: null },
  { tears: 20000, label: 'Fast Travel Between Unlocked Prie Dieus', rewardId: null },
  { tears: 30000, label: 'Free Guilt Cleansing at Albero Church', rewardId: null },
  { tears: 50000, label: 'Cloistered Ruby Rosary Bead (RB105)', rewardId: 'RB105' },
  { tears: 100000, label: 'Albero Patron Penitent Skin Unlocked (Max)', rewardId: null },
];

export const NPC_QUESTLINES = [
  {
    id: 'gemino',
    name: 'Gemino & The Golden Thimble',
    area: 'Where Olive Trees Wither',
    coords: [38, 45],
    stage: 'act1',
    missable: 'Entering Olive Trees before completing Convent risks locking out Frozen Olive if bosses die prematurely.',
    lockFlag: 'GEMINO_FROZEN',
    reward: 'Frozen Olive (RB10) + Saeta Dolorosa tomb shortcut (PR04)',
    steps: [
      { id: 'talk', label: 'Speak with Gemino & receive Empty Golden Thimble', check: { anyFlag: ['GEMINO_FIRST_CONVERSATION_DONE', 'GEMINO_FIRSTENCOUNTER_DONE', 'GEMINO_QI57_OWNED', 'GEMINO_OFFERING_DONE'], anyOwn: ['QI59', 'QI57'] } },
      { id: 'fill', label: 'Fill Thimble with Burning Oil after Our Lady of the Charred Visage', check: { anyFlag: ['GEMINO_QI57_OWNED', 'GEMINO_OFFERING_DONE'], anyOwn: ['QI57'] } },
      { id: 'offer', label: 'Deliver Burning Oil to Gemino', check: { flag: 'GEMINO_OFFERING_DONE' } },
      { id: 'reward', label: 'Claim Frozen Olive (RB10) & Dried Flowers', check: { anyFlag: ['GEMINO_RB10_REWARD'], anyOwn: ['RB10'] } },
    ],
  },
  {
    id: 'tirso',
    name: 'Tirso & The Kissers of Wounds',
    area: 'Albero',
    coords: [29, 40],
    stage: 'act1',
    missable: 'Each boss killed without handing over a healing herb kills one Kisser; all 6 herbs must be delivered for Linen & Knot.',
    reward: 'Knot of Rosary Rope (QI56), Linen Cloth (QI66 -> RE02) & Mediterranean Diet',
    steps: [
      { id: 'talk', label: 'Speak with Tirso inside Albero Infirmary', check: { anyFlag: ['TIRSO_FIRSTCONVERSATION_DONE', 'TIRSO_FIRSTREWARD_DONE', 'TIRSO_ITEMS_USED_1', 'TIRSO_ITEMS_USED_2', 'TIRSO_ITEMS_USED_3', 'TIRSO_ITEMS_USED_4', 'TIRSO_ITEMS_USED_5', 'TIRSO_ITEMS_USED_6', 'TIRSO_LASTREWARD_DONE'] } },
      { id: 'herb1', label: 'Deliver Thyme (QI65) or first medicinal herb', check: { anyFlag: ['TIRSO_QI65_DELIVERED', 'TIRSO_QI19_DELIVERED', 'TIRSO_QI20_DELIVERED', 'TIRSO_QI37_DELIVERED', 'TIRSO_QI63_DELIVERED', 'TIRSO_QI64_DELIVERED', 'TIRSO_ITEMS_USED_1', 'TIRSO_ITEMS_USED_2', 'TIRSO_ITEMS_USED_3', 'TIRSO_ITEMS_USED_4', 'TIRSO_ITEMS_USED_5', 'TIRSO_ITEMS_USED_6', 'TIRSO_LASTREWARD_DONE'] } },
      { id: 'herb3', label: 'Deliver at least 3 medicinal herbs', check: { anyFlag: ['TIRSO_ITEMS_USED_3', 'TIRSO_ITEMS_USED_4', 'TIRSO_ITEMS_USED_5', 'TIRSO_ITEMS_USED_6', 'TIRSO_LASTREWARD_DONE'] } },
      { id: 'herb6', label: 'Deliver all 6 medicinal herbs (all Kissers saved)', check: { anyFlag: ['TIRSO_ITEMS_USED_6', 'TIRSO_LASTREWARD_DONE'] } },
      { id: 'reward', label: 'Claim Final Reward from Tirso', check: { flag: 'TIRSO_LASTREWARD_DONE' } },
    ],
  },
  {
    id: 'redento',
    name: 'Redento’s Pilgrimage',
    area: 'Mountains -> Patio -> Mother of Mothers',
    coords: [21, 36],
    stage: 'act2',
    missable: null,
    reward: 'All Three Toes (RB31–RB33), Fourth Toe (RB14) & Knot of Rosary Rope (QI56)',
    steps: [
      { id: 'p1', label: 'Clear path at Mountains of the Endless Dusk', check: { flag: 'REDENTO_PATH1_UNLOCKED' } },
      { id: 'p2', label: 'Help Redento across Brotherhood / Cistern upper bridge', check: { flag: 'REDENTO_PATH2_UNLOCKED' } },
      { id: 'p3', label: 'Move lifts in Wasteland of the Buried Churches', check: { flag: 'REDENTO_PATH3_UNLOCKED' } },
      { id: 'p4', label: 'Defeat obstacles in Patio of the Silent Steps', check: { flag: 'REDENTO_PATH4_UNLOCKED' } },
      { id: 'end', label: 'Equip 3 Toes at the Kneeling Pilgrim Statue in Mother of Mothers', check: { anyFlag: ['REDENTO_DEAD', 'REDENTO_BODY_DISCOVERED', 'REDENTO_QI54_USED'] } },
    ],
  },
  {
    id: 'cleofas',
    name: 'Cleofas & Socorro',
    area: 'Mother of Mothers -> Archcathedral Rooftops -> Albero',
    coords: [70, 41],
    stage: 'act2',
    missable: 'Give Cord of the True Burying (Lvdovico quest) BEFORE speaking to Cleofas on the Rooftops ledge so he survives.',
    reward: 'Tiento to your Thorned Hairs (PR11)',
    steps: [
      { id: 'socorro', label: 'Meet Cleofas tending Socorro & decide her fate', check: { anyFlag: ['CLEOFAS_JOINED_ORDER', 'CLEOFAS_CORRUPTED_PATH', 'SOCORRO_STATE_GONE', 'SOCORRO_STATE_KILLED', 'LVDOVICO_CLEOFAS_DONE', 'CLEOFAS_QUEST_FINISHED'] } },
      { id: 'cord', label: 'Obtain Cord of the True Burying (QI01) from Lvdovico', check: { anyOwn: ['QI01', 'PR11'], anyFlag: ['LVDOVICO_CLEOFAS_DONE', 'CLEOFAS_BURYING', 'CLEOFAS_REMEMBER', 'CLEOFAS_QUEST_FINISHED'] } },
      { id: 'rooftops', label: 'Speak with Cleofas on Archcathedral Rooftops ledge', check: { anyFlag: ['LVDOVICO_CLEOFAS_DONE', 'CLEOFAS_REMEMBER', 'CLEOFAS_QUEST_FINISHED', 'CLEOFAS_DEAD'], anyOwn: ['PR11'] } },
      { id: 'reward', label: 'Receive Tiento to your Thorned Hairs (PR11)', check: { anyOwn: ['PR11'] } },
    ],
  },
  {
    id: 'lvdovico',
    name: 'Lvdovico & Tentudía’s Remains',
    area: 'Albero Church Window',
    coords: [30, 41],
    stage: 'act1',
    missable: null,
    reward: 'Debla of the Lights (PR03) + Cord of the True Burying (QI01)',
    steps: [
      { id: 'o1', label: 'Deliver First Remains to Lvdovico', check: { anyFlag: ['LVDOVICO_FIRST_OFFER_DONE', 'LVDOVICO_SECOND_OFFER_DONE', 'LVDOVICO_QUEST_DONE'] } },
      { id: 'o2', label: 'Deliver Second Remains to Lvdovico', check: { anyFlag: ['LVDOVICO_SECOND_OFFER_DONE', 'LVDOVICO_QUEST_DONE'] } },
      { id: 'all', label: 'Complete all three Tentudía offerings -> Debla (PR03)', check: { anyFlag: ['LVDOVICO_QUEST_DONE'], anyOwn: ['PR03'] } },
    ],
  },
  {
    id: 'altasgracias',
    name: 'Altasgracias & Egg of Deformity',
    area: 'Grievance Ascends',
    coords: [29, 21],
    stage: 'act1',
    missable: null,
    reward: 'Three Gnarled Tongues Relic (RE10) & Knot of Hair (RB06)',
    steps: [
      { id: 'offer1', label: 'Offer Melted Gold Coins, Torn Ribbon & Black Veil', check: { anyFlag: ['ALTASGRACIAS_FIRST_OFFERING', 'ALTASGRACIAS_SECOND_OFFERING', 'ALTASGRACIAS_EGG_BROKEN', 'ALTASGRACIAS_LAST_REWARD'], anyOwn: ['QI13', 'QI14', 'RE10'] } },
      { id: 'hatch', label: 'Hatch Egg of Deformity at Perpetva’s Tree', check: { anyOwn: ['QI14', 'RE10'], anyFlag: ['ALTASGRACIAS_EGG_BROKEN', 'ALTASGRACIAS_EGG_OFFERED', 'ALTASGRACIAS_LAST_REWARD'] } },
      { id: 'relic', label: 'Bring Hatched Egg to Knot of Three Words -> Three Gnarled Tongues (RE10)', check: { anyOwn: ['RE10'] } },
    ],
  },
  {
    id: 'nacimiento',
    name: 'Nacimiento & Bile Flask Potency',
    area: 'Desecrated Cistern',
    coords: [31, 39],
    stage: 'act1',
    missable: null,
    reward: 'Up to 5x Flask Healing Upgrades (+150 FlaskHealth)',
    steps: [
      { id: 't1', label: 'Deliver Quicksilver #1 + Tears to Nacimiento', check: { anyFlag: ['NACIMIENTO_OFFERING_1', 'NACIMIENTO_OFFERING_2', 'NACIMIENTO_OFFERING_3', 'NACIMIENTO_OFFERING_4', 'NACIMIENTO_OFFERING_ALL'], statMin: { key: 'FlaskHealth', value: 30 } } },
      { id: 't3', label: 'Deliver 3 Quicksilver Vials', check: { anyFlag: ['NACIMIENTO_OFFERING_3', 'NACIMIENTO_OFFERING_4', 'NACIMIENTO_OFFERING_ALL'], statMin: { key: 'FlaskHealth', value: 90 } } },
      { id: 't5', label: 'Complete all 5 Quicksilver Upgrades', check: { anyFlag: ['NACIMIENTO_OFFERING_ALL'], statMin: { key: 'FlaskHealth', value: 150 } } },
    ],
  },
  {
    id: 'jocinero',
    name: 'Jocinero & Children of Moonlight',
    area: 'The Sleeping Canvases',
    coords: [66, 32],
    stage: 'act2',
    missable: null,
    reward: 'Linen of Golden Thread (RE05) at 20 & Campanillero (PR05) at 38',
    steps: [
      { id: 'c10', label: 'Rescue at least 10 Children of Moonlight', check: { cherubMin: 10 } },
      { id: 'c20', label: 'Rescue 20 Cherubs -> Linen of Golden Thread (RE05)', check: { cherubMin: 20 } },
      { id: 'c38', label: 'Rescue all 38 Cherubs -> Campanillero Prayer (PR05)', check: { cherubMin: 38 } },
    ],
  },
  {
    id: 'alms',
    name: 'Albero Church Donation Box',
    area: 'Albero',
    coords: [31, 41],
    stage: 'act1',
    missable: null,
    reward: 'Token of Appreciation (RB104), Cloistered Ruby (RB105), Prie Dieu Fast Travel & Skin',
    steps: [
      { id: 'a5k', label: 'Donate 5,000 Tears -> Token of Appreciation (RB104)', check: { almsMin: 5000 } },
      { id: 'a20k', label: 'Donate 20,000 Tears -> Prie Dieu Fast Travel unlocked', check: { almsMin: 20000 } },
      { id: 'a50k', label: 'Donate 50,000 Tears -> Cloistered Ruby (RB105)', check: { almsMin: 50000 } },
      { id: 'a100k', label: 'Donate 100,000 Tears -> Penitent Skin unlocked (Max)', check: { almsMin: 100000 } },
    ],
  },
  {
    id: 'miriam',
    name: 'Miriam’s Stained Glass Challenges',
    area: 'Mother of Mothers',
    coords: [59, 35],
    stage: 'dlc',
    missable: null,
    reward: 'Cantiña of the Blue Rose Prayer (PR201)',
    steps: [
      { id: 'talk', label: 'Discover Miriam behind secret wall in Mother of Mothers', check: { anyFlag: ['MIRIAM_FIRSTENCOUNTER_DONE', 'SERENO_FIRSTCONVERSATION_DONE', 'SERENO_DLC2QUEST_FINISHED'] } },
      { id: 'c1', label: 'Clear Challenge Mirrors 1–3', check: { anyFlag: ['MIRIAM_CHALLENGE_3', 'MIRIAM_CHALLENGE_3_RETURNING', 'MIRIAM_CHALLENGE_4', 'MIRIAM_CHALLENGE_5', 'SERENO_REWARD_READY', 'SERENO_DLC2QUEST_FINISHED'], anyOwn: ['PR201'] } },
      { id: 'c5', label: 'Clear all 5 Crimson Portal Challenges', check: { anyFlag: ['MIRIAM_CHALLENGE_5', 'MIRIAM_CHALLENGE_5_RETURNING', 'SERENO_REWARD_READY', 'SERENO_DLC2QUEST_FINISHED'], anyOwn: ['PR201'] } },
      { id: 'done', label: 'Claim Cantiña of the Blue Rose (PR201)', check: { anyFlag: ['SERENO_DLC2QUEST_FINISHED', 'MIRIAM__QUEST_COMPLETED'], anyOwn: ['PR201'] } },
    ],
  },
  {
    id: 'ending_c',
    name: 'Wounds of Eventide (True Ending C)',
    area: 'Resting Place -> Knot -> Brotherhood',
    coords: [41, 30],
    stage: 'dlc',
    missable: 'Complete Scapular before Esdras at Bridge, and forge/equip HE201 before engaging Crisanta on Rooftops!',
    reward: 'Apodictic Heart of Mea Culpa (HE201) & True Ending C',
    steps: [
      { id: 'scapular', label: 'Claim Incomplete Scapular (QI203) before fighting Esdras', check: { anyFlag: ['ESDRAS_CHAPEL'], anyOwn: ['QI203', 'QI204'] } },
      { id: 'key', label: 'Meet Esdras in Brotherhood Chapel -> Key of Twisted Wood (QI204)', check: { anyFlag: ['ABNEGATION_FIRST_CONVERSATION', 'CRISANTA_LIBERATED'], anyOwn: ['QI204'] } },
      { id: 'eyes', label: 'Claim Both Traitor Eyes (Sierpes & Isidora) -> Fourth Visage', check: { anyFlag: ['ABNEGATION_EYES_RETRIEVED'], anyOwn: ['HE201'] } },
      { id: 'crisanta', label: 'Defeat Crisanta with Apodictic Heart equipped -> Speak in Chapel', check: { anyFlag: ['CRISANTA_LIBERATED'] } },
    ],
  },
  {
    id: 'amanecidas',
    name: 'Stir of the Dawn (Amanecidas NG+)',
    area: 'Petrous -> Four Sarcophagi -> Hall of the Dawning',
    coords: [55, 47],
    stage: 'ngplus',
    missable: 'Requires True Torment (New Game+) cycle and sounding the Petrified Bell at Petrous.',
    reward: 'Brilliant Heart of Dawn (HE101), Aubade (PR101) & +10% Completion',
    steps: [
      { id: 'jibrael', label: 'Awaken Jibrael inside Petrous cellar', check: { anyFlag: ['SANTOS_FIRSTCONVERSATION_DONE', 'SANTOS_AMANECIDA_AXE_DEFEATED'] } },
      { id: 'four', label: 'Defeat all Four Awakened Amanecidas', check: { allFlags: ['SANTOS_AMANECIDA_AXE_DEFEATED', 'SANTOS_AMANECIDA_BOW_DEFEATED', 'SANTOS_AMANECIDA_FACCATA_DEFEATED', 'SANTOS_AMANECIDA_LANCE_DEFEATED'] } },
      { id: 'laudes', label: 'Defeat Laudes, The First of the Amanecidas', check: { flag: 'SANTOS_LAUDES_DEFEATED' } },
    ],
  },
];

export const ITEM_MANUAL_KEY = (id) => `item:${id}`;
export const FLAG_MANUAL_KEY = (id) => `flag:${id}`;
export const CHERUB_MANUAL_KEY = (id) => `cherub:${id}`;
export const TP_MANUAL_KEY = (id) => `tp:${id}`;
export const SKILL_MANUAL_KEY = (id) => `skill:${id}`;
export const QUEST_STEP_MANUAL_KEY = (qId, stepId) => `quest:${qId}:${stepId}`;
export const QUEST_ITEM_MANUAL_KEY = (id) => `qi:${id}`;
export const ACH_MANUAL_KEY = (id) => `ach:${id}`;
export const PEN_MANUAL_KEY = (id) => `pen:${id}`;
export const BONE_CLAIMED_MANUAL_KEY = (id) => `bone_claimed:${id}`;
export const UPG_MANUAL_KEY = (stat, level) => `upg:${stat}:${level}`;
