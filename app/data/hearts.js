import { GAME_DATA } from './gameData.js';
import { sampleArea } from './sampleMapData.js';

const HEART_TAGS = {
  HE01: ['normal'],
  HE02: ['normal'],
  HE03: ['normal'],
  HE04: ['normal'],
  HE05: ['normal'],
  HE06: ['normal'],
  HE07: ['normal'],
  HE10: ['normal'],
  HE11: ['normal'],
  HE101: ['ng-plus', 'dlc'],
  HE201: ['dlc', 'true-ending'],
};

const HEART_IDS = ['HE01', 'HE02', 'HE03', 'HE04', 'HE05', 'HE06', 'HE07', 'HE10', 'HE11', 'HE101', 'HE201'];

const locById = {};
sampleArea.rooms.forEach((rm) => {
  rm.tiles.forEach((t) => {
    (t.contents || []).forEach((c) => {
      if (c.type === 'collectible' && c.id) {
        locById[c.id] = `${t.area} (${t.room}) [${t.x}, ${t.y}]`;
      }
    });
  });
});

export const HEARTS_LIST = HEART_IDS.map((id) => ({
  id,
  name: GAME_DATA.itemsById[id]?.name || id,
  tags: HEART_TAGS[id] || ['normal'],
}));

export const HEARTS_DATA = HEART_IDS.reduce((acc, id) => {
  const g = GAME_DATA.itemsById[id] || {};
  const name = g.name || id;
  acc[name] = {
    id,
    thumb: `https://blasphemous.wiki.gg/images/${name.replace(/ /g, '_')}.png`,
    effect: g.description || '',
    location: locById[id] || (id === 'HE10' ? 'Patio / Confessor Dungeon Reward' : id === 'HE201' ? 'Knot of the Three Words (Chapel of the Five Doves)' : ''),
    lore: g.lore || '',
    map: 'https://blasphemous.fandom.com/wiki/Mea_Culpa_Hearts',
  };
  return acc;
}, {});
