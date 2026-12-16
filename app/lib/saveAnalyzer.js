import { GAME_DATA } from '../data/gameData.js';

const EVOLVED_EQUIV = {
  RB17: ['RB17', 'RB18', 'RB19'],
  RB18: ['RB18', 'RB19'],
  RB19: ['RB19'],
  RB24: ['RB24', 'RB25', 'RB26'],
  RB25: ['RB25', 'RB26'],
  RB26: ['RB26'],
  RB38: ['RB38', 'RB39', 'RB40', 'RB41'],
  RB39: ['RB39', 'RB40', 'RB41'],
  RB40: ['RB40', 'RB41'],
  RB41: ['RB41'],
};

export function getSaveStatusSets(saveData) {
  if (!saveData) return null;
  const ce = saveData.commonElements || {};
  const inv = ce.ID_INVENTORY || {};
  const flags = ce.ID_EVENT_MANAGER?.flags || {};
  const maps = ce.ID_NEW_MAPS?.Maps || {};
  const skills = ce.ID_SKILLS?.Skills || {};
  const activeTeleports = new Set(ce.ID_CHECKPOINT_MANAGER?.activeTeleports || []);

  const ownedItems = new Set([
    ...(inv.ownBeads || []),
    ...(inv.ownPrayers || []),
    ...(inv.ownRellics || []),
    ...(inv.ownCollectibleItems || []),
    ...(inv.ownSwords || []),
    ...(inv.ownQuestItems || []),
  ]);

  const revealedCoords = new Set();
  Object.values(maps).forEach((m) => {
    (m?.RevealedCells || []).forEach((c) => {
      revealedCoords.add(`${c.X}_${c.Y}`);
    });
  });

  const trueFlags = new Set(
    Object.entries(flags)
      .filter(([, v]) => Boolean(v))
      .map(([k]) => k)
  );

  const unlockedSkills = new Set(
    Object.entries(skills)
      .filter(([, v]) => Boolean(v))
      .map(([k]) => k)
  );

  return {
    ownedItems,
    revealedCoords,
    trueFlags,
    activeTeleports,
    unlockedSkills,
  };
}

export function isItemOwnedOrEvolved(id, ownedItems) {
  if (!id || !ownedItems) return false;
  if (ownedItems.has(id)) return true;
  const equivs = EVOLVED_EQUIV[id];
  return equivs ? equivs.some((eq) => ownedItems.has(eq)) : false;
}

export function isContentCompleted(content, statusSets, summary = null) {
  if (!statusSets || !content) return null;
  if (content.unused) return null;
  switch (content.type) {
    case 'collectible': {
      if (!content.id) return null;
      if (isItemOwnedOrEvolved(content.id, statusSets.ownedItems)) return true;
      if (content.subtype === 'quest_item' && statusSets.trueFlags.has(`${content.id}_USED`)) {
        return true;
      }
      if (content.id === 'QI201' && (statusSets.trueFlags.has('ABNEGATION_RIGHT_EYE') || statusSets.trueFlags.has('ABNEGATION_EYES_RETRIEVED'))) return true;
      if (content.id === 'QI202' && (statusSets.trueFlags.has('ABNEGATION_LEFT_EYE') || statusSets.trueFlags.has('ABNEGATION_EYES_RETRIEVED'))) return true;
      if (content.id === 'QI204' && (statusSets.trueFlags.has('ABNEGATION_FIRST_CONVERSATION') || statusSets.trueFlags.has('CRISANTA_LIBERATED'))) return true;
      if (content.id === 'QI59' && (statusSets.ownedItems.has('QI57') || statusSets.trueFlags.has('GEMINO_OFFERING_DONE'))) return true;
      if (content.id === 'QI57' && statusSets.trueFlags.has('GEMINO_OFFERING_DONE')) return true;
      if (content.id === 'QI68' && (statusSets.ownedItems.has('PR04') || statusSets.trueFlags.has('D02Z01S01_CAVEEXIT'))) return true;
      if ((content.id === 'QI10' || content.id === 'QI12') && (statusSets.ownedItems.has('QI13') || statusSets.ownedItems.has('QI14') || statusSets.trueFlags.has('ALTASGRACIAS_FIRST_OFFERING'))) return true;
      if ((content.id === 'QI13' || content.id === 'QI14') && (statusSets.ownedItems.has('RB06') || statusSets.ownedItems.has('RE10') || statusSets.trueFlags.has('ALTASGRACIAS_EGG_OFFERED') || statusSets.trueFlags.has('ALTASGRACIAS_LAST_REWARD'))) return true;
      if (content.id === 'QI66' && (statusSets.ownedItems.has('RE04') || statusSets.trueFlags.has('LOTL_ALLOFFERINGS'))) return true;
      if (content.id === 'QI67' && (statusSets.ownedItems.has('RE02') || statusSets.trueFlags.has('LOTL_ALLOFFERINGS'))) return true;
      if ((content.id === 'QI19' || content.id === 'QI20' || content.id === 'QI37' || content.id === 'QI63' || content.id === 'QI64' || content.id === 'QI65') && (statusSets.trueFlags.has(`TIRSO_${content.id}_DELIVERED`) || statusSets.trueFlags.has('TIRSO_LASTREWARD_DONE'))) return true;
      if (content.id === 'QI56' && statusSets.trueFlags.has('TIRSO_LASTREWARD_DONE')) return true;
      if ((content.id === 'QI06' || content.id === 'QI07' || content.id === 'QI08') && (statusSets.ownedItems.has('PR03') || statusSets.trueFlags.has('LVDOVICO_QUEST_DONE'))) return true;
      if (content.id === 'QI01' && (statusSets.ownedItems.has('PR11') || statusSets.trueFlags.has('CLEOFAS_QUEST_FINISHED'))) return true;
      if (content.id === 'QI02' && (statusSets.trueFlags.has('D06Z01S03_COMBATCOMPLETED') || statusSets.trueFlags.has('ELEVATOR_FULL_UNLOCKED'))) return true;
      if (content.id === 'QI03' && (statusSets.trueFlags.has('D06Z01S06A_COMBATCOMPLETED') || statusSets.trueFlags.has('ELEVATOR_FULL_UNLOCKED'))) return true;
      if (content.id === 'QI04' && (statusSets.trueFlags.has('D06Z01S21_COMBATCOMPLETED') || statusSets.trueFlags.has('ELEVATOR_FULL_UNLOCKED'))) return true;
      if (content.id === 'QI60' && (statusSets.trueFlags.has('D04Z02S17_ARCHDEACON1ITEMTAKEN') || statusSets.trueFlags.has('ELEVATOR_FULL_UNLOCKED'))) return true;
      if (content.id === 'QI61' && (statusSets.trueFlags.has('D02Z03S19_ARCHDEACON3ITEMTAKEN') || statusSets.trueFlags.has('ELEVATOR_FULL_UNLOCKED'))) return true;
      if (content.id === 'QI62' && (statusSets.trueFlags.has('D05Z01S15_ARCHDEACON2ITEMTAKEN') || statusSets.trueFlags.has('ELEVATOR_FULL_UNLOCKED'))) return true;
      if (content.id === 'QI72' && statusSets.trueFlags.has('D09Z01S03_BOSSDEAD')) return true;
      if ((content.id === 'QI44' || content.id === 'QI52' || content.id === 'QI53' || content.id === 'QI54' || content.id === 'QI55' || content.id === 'QI56') && summary?.counts?.beadSlotsBonus >= 6) return true;
      if ((content.id === 'QI101' || content.id === 'QI102' || content.id === 'QI103' || content.id === 'QI104' || content.id === 'QI105') && (summary?.counts?.flaskUpgrades >= 5 || statusSets.trueFlags.has('NACIMIENTO_OFFERING_ALL'))) return true;
      if (content.id === 'PR201' && statusSets.trueFlags.has('SERENO_DLC2QUEST_FINISHED')) return true;
      return false;
    }
    case 'cherub':
      return content.id ? statusSets.trueFlags.has(content.id) : null;
    case 'boss':
      return content.flag ? statusSets.trueFlags.has(content.flag) : null;
    case 'confessor':
      return content.flag ? statusSets.trueFlags.has(content.flag) : null;
    case 'upgrade':
      if (content.subtype === 'Fervour' && content.flag) {
        return statusSets.trueFlags.has(content.flag);
      }
      if (content.subtype === 'Life' && summary) {
        return summary.counts.lifeUpgrades >= 6;
      }
      if (content.subtype === 'MeaCulpa' && summary) {
        return summary.counts.meaCulpaLevel >= 7;
      }
      return null;
    case 'landmark':
      if (content.subtype === 'Teleport' && content.id) {
        return statusSets.activeTeleports.has(content.id);
      }
      if (content.subtype === 'MiriamPortal') {
        return statusSets.trueFlags.has('SERENO_DLC2QUEST_FINISHED') ? true : null;
      }
      return null;
    default:
      return null;
  }
}

export function resolveItemDetails(id) {
  if (!id) return null;
  const g = GAME_DATA.itemsById[id];
  if (g) return g;
  return { id, name: id, description: '', lore: '', type: 'Unknown' };
}

export function formatPlaytime(seconds) {
  const s = Math.max(0, Math.floor(seconds || 0));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return `${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export function analyzeSaveProgress(saveData) {
  if (!saveData) return null;
  const ce = saveData.commonElements || {};
  const pm = ce.ID_PERSISTENT_MANAGER || {};
  const inv = ce.ID_INVENTORY || {};
  const stats = ce.ID_STATS?.permanetBonus || {};
  const currStats = ce.ID_STATS?.currentValues || {};
  const alms = ce.ID_ALMS || {};
  const penData = ce.ID_PENITENCE || {};
  const achRaw = ce.ID_ACHIEVEMENTS_MANAGER?.achievements || [];
  const sets = getSaveStatusSets(saveData);

  // Map completion breakdown (verified against CvstodiaDLC2 809 base + 12 NG+ denominators)
  const baseCoords = GAME_DATA.mapCompletion.baseCoords;
  const ngCoords = GAME_DATA.mapCompletion.ngCoords;
  const revealedBaseCount = baseCoords.filter(([x, y]) => sets.revealedCoords.has(`${x}_${y}`)).length;
  const revealedNgCount = ngCoords.filter(([x, y]) => sets.revealedCoords.has(`${x}_${y}`)).length;

  const baseMapPct = (revealedBaseCount / GAME_DATA.mapCompletion.baseNonIgnoredCount) * 38.0;
  const ngMapPct = pm.IsNewGamePlus ? (revealedNgCount / GAME_DATA.mapCompletion.ngPlusCount) * 2.5 : 0;

  // Upgrades: Life (27 per upgrade, max 6), Fervour (20 per upgrade, max 6), Mea Culpa (max 7)
  const lifeUpgrades = Math.min(6, Math.round((stats.Life || 0) / 27));
  const fervourUpgrades = Math.min(6, Math.round((stats.Fervour || 0) / 20));
  const meaCulpaLevel = Math.min(7, Math.round(stats.MeaCulpa || 0));
  const beadSlotsBonus = Math.round(stats.BeadSlots || 0);
  const flaskUpgrades = Math.min(5, Math.round((stats.FlaskHealth || 0) / 30));
  const upgradesPct = (lifeUpgrades + fervourUpgrades + meaCulpaLevel) * 0.5;

  // Bones (0.25% each, max 44 -> 11.0%)
  const ownedBonesCount = (inv.ownCollectibleItems || []).length;
  const bonesPct = ownedBonesCount * 0.25;

  // Base percentage equipables (30 beads + 13 prayers + 7 relics + 9 swords = 59 -> 14.75%)
  const countBasePct = (ids) => ids.filter((id) => sets.ownedItems.has(id)).length;
  const basePctBeads = countBasePct(GAME_DATA.basePctItemIds.beads);
  const basePctPrayers = countBasePct(GAME_DATA.basePctItemIds.prayers);
  const basePctRelics = countBasePct(GAME_DATA.basePctItemIds.relics);
  const basePctSwords = countBasePct(GAME_DATA.basePctItemIds.swords);
  const baseEquipPct = (basePctBeads + basePctPrayers + basePctRelics + basePctSwords) * 0.25;

  // Flags (Bosses, Confessors, Ending A, Amanecidas)
  const flagChecks = GAME_DATA.auditFlags.map((f) => ({
    ...f,
    done: sets.trueFlags.has(f.id),
  }));
  const baseFlagPct = flagChecks
    .filter((f) => f.done && f.category !== 'Amanecida (NG+)')
    .reduce((acc, f) => acc + f.pct, 0);
  const amanecidaPct = flagChecks
    .filter((f) => f.done && f.category === 'Amanecida (NG+)')
    .reduce((acc, f) => acc + f.pct, 0);

  // Teleporters
  const tpChecks = GAME_DATA.teleporters.map((t) => ({
    ...t,
    done: sets.activeTeleports.has(t.id),
  }));
  const teleportsPct = tpChecks
    .filter((t) => t.done)
    .reduce((acc, t) => acc + t.pct, 0);

  // Penitences (12.5% each in NG+) — resolve Newtonsoft $id/$ref references safely
  const penitenceNames = {
    'Framework.Penitences.PenitencePE01': 'Penitence of the Bleeding Heart',
    'Framework.Penitences.PenitencePE02': 'Penitence of Unwavering Faith',
    'Framework.Penitences.PenitencePE03': 'Penitence of True Guilt',
  };
  const penById = {};
  if (penData.currentPenitence && typeof penData.currentPenitence === 'object' && penData.currentPenitence.$id) {
    penById[penData.currentPenitence.$id] = penData.currentPenitence;
  }
  (Array.isArray(penData.allPenitences) ? penData.allPenitences : []).forEach((p) => {
    if (p && typeof p === 'object' && p.$id) penById[p.$id] = p;
  });
  const resolvePenitenceObj = (entry) => {
    if (entry && typeof entry === 'object' && entry.$ref && penById[entry.$ref]) {
      return penById[entry.$ref];
    }
    return entry;
  };
  const resolvePenitenceLabel = (entry) => {
    const resolved = resolvePenitenceObj(entry);
    if (!resolved) return 'None';
    const key = typeof resolved === 'string' ? resolved : resolved.$type;
    if (!key) return 'None';
    return String(penitenceNames[key] || key);
  };

  const penitences = (Array.isArray(penData.allPenitences) ? penData.allPenitences : [])
    .map(resolvePenitenceObj)
    .filter((p) => p && typeof p === 'object' && p.$type)
    .map((p, idx) => ({
      id: String(p.$type || `pen_${idx}`),
      name: String(penitenceNames[p.$type] || p.$type),
      completed: Boolean(p.Completed),
      abandoned: Boolean(p.Abandoned),
    }));
  const penitencesPct = penitences.filter((p) => p.completed).length * 12.5;

  // Cherubs
  const cherubChecks = GAME_DATA.cherubs.map((ch) => ({
    ...ch,
    rescued: sets.trueFlags.has(ch.id),
  }));

  // Skills
  const skillChecks = GAME_DATA.skills.map((sk) => ({
    ...sk,
    unlocked: sets.unlockedSkills.has(sk.id),
  }));

  // Achievements
  const achMap = {};
  if (Array.isArray(achRaw)) {
    achRaw.forEach((a) => {
      if (a?.Id) achMap[a.Id] = a;
    });
  } else if (achRaw && typeof achRaw === 'object') {
    Object.assign(achMap, achRaw);
  }
  const achievementChecks = GAME_DATA.achievements.map((a) => {
    const saved = achMap[a.id];
    const unlocked = saved
      ? saved.CurrentStatus === 'UNLOCKED' || saved.CurrentStatus === 2 || saved.Progress >= 100
      : false;
    return {
      ...a,
      unlocked,
      progress: saved?.Progress ?? 0,
    };
  });

  // Equipped Loadout
  const wearSwords = (inv.wearSwords || []).filter(Boolean).map(resolveItemDetails);
  const wearPrayers = (inv.wearPrayers || []).filter(Boolean).map(resolveItemDetails);
  const wearBeads = (inv.wearBeads || []).filter(Boolean).map(resolveItemDetails);
  const wearRelics = (inv.wearRellics || []).filter(Boolean).map(resolveItemDetails);

  // Computed percentage breakdown
  const computedBasePct =
    baseMapPct + upgradesPct + bonesPct + baseEquipPct + baseFlagPct + teleportsPct;
  const computedTotalPct = computedBasePct + ngMapPct + amanecidaPct + penitencesPct;

  const missingFor100 = [];
  if (revealedBaseCount < GAME_DATA.mapCompletion.baseNonIgnoredCount) {
    missingFor100.push({
      label: `Map Exploration (${revealedBaseCount}/${GAME_DATA.mapCompletion.baseNonIgnoredCount} base cells)`,
      missingPct: 38.0 - baseMapPct,
    });
  }
  flagChecks
    .filter((f) => !f.done && f.category !== 'Amanecida (NG+)')
    .forEach((f) => missingFor100.push({ label: `${f.category}: ${f.label}`, missingPct: f.pct }));
  tpChecks
    .filter((t) => !t.done && t.pct > 0)
    .forEach((t) => missingFor100.push({ label: `Teleport Shrine: ${t.name}`, missingPct: t.pct }));
  if (lifeUpgrades < 6) missingFor100.push({ label: `Life Upgrades (${lifeUpgrades}/6)`, missingPct: (6 - lifeUpgrades) * 0.5 });
  if (fervourUpgrades < 6) missingFor100.push({ label: `Fervour Upgrades (${fervourUpgrades}/6)`, missingPct: (6 - fervourUpgrades) * 0.5 });
  if (meaCulpaLevel < 7) missingFor100.push({ label: `Mea Culpa Level (${meaCulpaLevel}/7)`, missingPct: (7 - meaCulpaLevel) * 0.5 });
  if (ownedBonesCount < 44) missingFor100.push({ label: `Ossuary Bones (${ownedBonesCount}/44)`, missingPct: (44 - ownedBonesCount) * 0.25 });
  const missingEquip = 59 - (basePctBeads + basePctPrayers + basePctRelics + basePctSwords);
  if (missingEquip > 0) {
    missingFor100.push({ label: `Base Relics/Prayers/Beads/Hearts (${59 - missingEquip}/59)`, missingPct: missingEquip * 0.25 });
  }

  return {
    meta: {
      percent: Number(pm.Percent ?? computedTotalPct) || 0,
      computedBasePct: Number(computedBasePct.toFixed(2)),
      computedTotalPct: Number(computedTotalPct.toFixed(2)),
      playtime: formatPlaytime(pm.Time),
      isNewGamePlus: Boolean(pm.IsNewGamePlus),
      ngPlusCycles: Number(pm.NewGamePlusUpgrades || 0),
      currentZone: `${pm.CurrentDomain || ''}${pm.CurrentZone || ''}`,
      purgeTears: Math.floor(Number(pm.Purge || currStats.Purge || 0)),
      churchTears: Number(alms.tears || 0),
      activePenitence: resolvePenitenceLabel(penData.currentPenitence),
    },
    equipped: {
      heart: wearSwords[0] || null,
      prayer: wearPrayers[0] || null,
      beads: wearBeads,
      relics: wearRelics,
      maxBeadSlots: 2 + beadSlotsBonus,
    },
    counts: {
      revealedTotal: sets.revealedCoords.size,
      revealedBase: revealedBaseCount,
      totalBaseCells: GAME_DATA.mapCompletion.baseNonIgnoredCount,
      revealedNg: revealedNgCount,
      totalNgCells: GAME_DATA.mapCompletion.ngPlusCount,
      beadsOwned: (inv.ownBeads || []).length,
      prayersOwned: (inv.ownPrayers || []).length,
      relicsOwned: (inv.ownRellics || []).length,
      bonesOwned: ownedBonesCount,
      heartsOwned: (inv.ownSwords || []).length,
      questsOwned: (inv.ownQuestItems || []).length,
      cherubsRescued: cherubChecks.filter((c) => c.rescued).length,
      cherubsTotal: cherubChecks.length,
      skillsUnlocked: skillChecks.filter((s) => s.unlocked).length,
      skillsTotal: skillChecks.length,
      achievementsUnlocked: achievementChecks.filter((a) => a.unlocked).length,
      achievementsTotal: achievementChecks.length,
      lifeUpgrades,
      fervourUpgrades,
      meaCulpaLevel,
      beadSlotsBonus,
      flaskUpgrades,
    },
    breakdown: {
      baseMapPct: Number(baseMapPct.toFixed(2)),
      ngMapPct: Number(ngMapPct.toFixed(2)),
      bonesPct,
      baseEquipPct,
      upgradesPct,
      baseFlagPct,
      amanecidaPct,
      teleportsPct,
      penitencesPct,
    },
    flagChecks,
    tpChecks,
    penitences,
    cherubChecks,
    skillChecks,
    achievementChecks,
    missingFor100,
    ownedItemsSet: sets.ownedItems,
  };
}

export function buildProgressionHints(saveData) {
  if (!saveData) return null;
  const sets = getSaveStatusSets(saveData);
  const analysis = analyzeSaveProgress(saveData);
  if (!sets || !analysis) return null;

  const fl = sets.trueFlags;
  const inv = sets.ownedItems;
  const isNG = analysis.meta.isNewGamePlus;
  const pct = Number(analysis.meta.percent || 0);

  const has = (flag) => fl.has(flag);
  const owns = (id) => isItemOwnedOrEvolved(id, inv) || fl.has(`${id}_USED`);

  const hints = [];
  const pushHint = (h) => hints.push(h);

  const wardenDead = has('D17Z01_BOSSDEAD');
  const pietyDead = has('D01Z06S01_BOSSDEAD');
  const burntDead = has('D02Z05S01_BOSSDEAD');
  const anguishDead = has('D03Z04S01_BOSSDEAD');
  const threeWoundsDone = pietyDead && burntDead && anguishDead;
  const esdrasDead = has('D08Z01S01_BOSSDEAD') || has('ESDRAS_CHAPEL');
  const melquiadesDead = has('D04Z04S01_BOSSDEAD');
  const expositoDead = has('D05Z01S13_BOSSDEAD');
  const quirceDead = has('D09Z01S03_BOSSDEAD');
  const threeMasksDone = melquiadesDead && expositoDead && quirceDead;
  const crisantaDead = has('D06Z01S25_BOSSDEAD');
  const escribarDead = has('D07Z01S02_BOSSDEAD_AC43') || has('D07Z01S02_BOSSDEAD');
  const endingADone = has('D07Z01S03_ENDING_A');
  const sierpesDead = has('D20Z02S08_BOSSDEAD');
  const isidoraDead = has('D01BZ08S01_BOSSDEAD');
  const miriamDone = has('SERENO_DLC2QUEST_FINISHED');
  const confessorsDone = [1, 2, 3, 4, 5, 6, 7].filter((n) => has(`CONFESSOR_${n}_ARENACOMPLETED`));
  const amanecidasDone = [
    { flag: 'SANTOS_AMANECIDA_AXE_DEFEATED', area: 'Mountains of the Endless Dusk (Jibrael)', coords: [19, 36] },
    { flag: 'SANTOS_AMANECIDA_BOW_DEFEATED', area: 'Patio of the Silent Steps', coords: [66, 42] },
    { flag: 'SANTOS_AMANECIDA_FACCATA_DEFEATED', area: 'Wall of the Holy Prohibitions', coords: [66, 52] },
    { flag: 'SANTOS_AMANECIDA_LANCE_DEFEATED', area: 'Graveyard of the Peaks', coords: [37, 56] },
  ];
  const amanecidasMissing = amanecidasDone.filter((a) => !has(a.flag));
  const laudesDead = has('SANTOS_LAUDES_DEFEATED');

  // Determine high-level story stage
  let stage = {
    id: 'endgame',
    actLabel: isNG ? 'True Torment Endgame (150%)' : 'Path of the Penitent (100%)',
    title: 'Pursuing Complete Penance',
    hiddenSummary: 'Most sanctums stand open before you; seek lingering shrines, restless guilt, and hidden trials.',
    unlockedSummary: 'Finishing remaining secrets, endings, Confessors, collectibles, and DLC bosses.',
  };

  if (!wardenDead) {
    stage = {
      id: 'act1_brotherhood',
      actLabel: 'Act I • Brotherhood of the Silent Sorrow',
      title: 'Awakening & First Trial',
      hiddenSummary: 'You stand at the threshold of your pilgrimage in the ruined monastery.',
      unlockedSummary: 'Escape Brotherhood of the Silent Sorrow and defeat the Warden ([14, 41]).',
    };
  } else if (!threeWoundsDone) {
    const countW = [pietyDead, burntDead, anguishDead].filter(Boolean).length;
    stage = {
      id: 'act2_humiliations',
      actLabel: `Act II • The Three Humiliations (${countW}/3)`,
      title: 'Seeking the Three Holy Wounds',
      hiddenSummary: 'Beyond Albero, three sacred realms guard the wounds needed to cross the high bridge.',
      unlockedSummary: `Defeat Ten Piedad ([50, 31]), Our Lady of the Charred Visage ([28, 63]), and Tres Angustias ([29, 19]) (${countW}/3 done).`,
    };
  } else if (!esdrasDead) {
    stage = {
      id: 'act3_bridge',
      actLabel: 'Act III • Bridge of the Three Calvaries',
      title: 'Crossing the Great Bronze Door',
      hiddenSummary: 'With the three wounds claimed, the bronze seal eastward across the bridge can now open.',
      unlockedSummary: 'Proceed to Bridge of the Three Calvaries ([52, 41]). Check Ending C Scapular quest BEFORE triggering Esdras!',
    };
  } else if (!threeMasksDone) {
    const countM = [melquiadesDead, expositoDead, quirceDead].filter(Boolean).length;
    stage = {
      id: 'act4_masks',
      actLabel: `Act IV • The Three Masks (${countM}/3)`,
      title: 'Ascending Mother of Mothers',
      hiddenSummary: 'The great cathedral and its surrounding wings hold three ancient visages to raise the sacred lift.',
      unlockedSummary: `Claim Masks from Melquíades ([70, 46]), Expósito ([70, 32]), and Quirce ([57, 50]) (${countM}/3 done).`,
    };
  } else if (!crisantaDead) {
    stage = {
      id: 'act5_rooftops',
      actLabel: 'Act V • Archcathedral Rooftops',
      title: 'The Anointed Blade Awaits Above',
      hiddenSummary: 'As the sacred lift rises above Mother of Mothers, a fierce sentinel awaits near the summit.',
      unlockedSummary: 'Ascend Archcathedral Rooftops toward Crisanta ([76, 59]) — finish True Ending Eyes/Sword first if aiming for Ending C!',
    };
  } else if (!escribarDead || !endingADone) {
    stage = {
      id: 'act6_cradle',
      actLabel: 'Act VI • Deambulatory of His Holiness',
      title: 'Before the Turned Throne',
      hiddenSummary: 'The summit of Cvstodia lies open. Decide whether you ascend as a martyr or awaken true guilt.',
      unlockedSummary: !escribarDead
        ? 'Challenge His Holiness Escribar at [84, 61] (unlocks Endings A, B, or C).'
        : 'Unlock Ending A (+1.0%) by breaking Confessor Statues with Weight of True Guilt equipped before climbing the ash mound.',
    };
  }

  // MISSABLE ALERT: Gemino's timed Olive Tree quest
  if (has('GEMINO_FIRSTENCOUNTER_DONE') && !has('GEMINO_OFFERING_DONE') && !has('GEMINO_FROZEN')) {
    pushHint({
      id: 'missable_gemino',
      priority: 95,
      category: 'Missable Quest',
      title: 'Withered Olive Quest Active',
      hiddenText: 'The man entombed in the olive tree on the snowy peak needs blazing consecrated oil from a high convent font before major guardians fall.',
      unlockedText: 'Defeat Our Lady of the Charred Visage ([28, 63]) -> fill Empty Golden Thimble (QI59) in Convent [31, 63] -> return to Gemino [38, 45] for Frozen Olive & cave access.',
      coords: [38, 45],
      pctValue: 0.25,
    });
  }

  // CRITICAL MISSABLE: Ending C Resting Place of the Sister BEFORE Esdras
  if (wardenDead && !esdrasDead && !owns('QI203')) {
    pushHint({
      id: 'ending_c_scapular',
      priority: 98,
      category: 'True Ending Path',
      title: 'Ancient Tomb Beneath Salty Echoes (Missable)',
      hiddenText: 'Before confronting the guardian of the great eastern bridge, explore hidden salt caverns beneath Jondo or Grievance where a winged memory rests.',
      unlockedText: 'ENDING C MISSABLE: Break the secret wall in Echoes of Salt -> Resting Place of the Sister [41, 30] to claim Incomplete Scapular (QI203) BEFORE fighting Esdras at [52, 41]!',
      coords: [41, 30],
      pctValue: 0,
    });
  }

  // MAIN PROGRESSION STEPS
  if (!wardenDead) {
    pushHint({
      id: 'main_warden',
      priority: 100,
      category: 'Main Story',
      title: 'Cross the Silent Monastery',
      hiddenText: 'Push east through your starting sanctuary, break free from penance, and overcome the weeping giant barring the exit.',
      unlockedText: 'Defeat Warden of the Silent Sorrow in Brotherhood of the Silent Sorrow [14, 41] (+1.0%).',
      coords: [14, 41],
      pctValue: 1.0,
    });
  } else if (!threeWoundsDone) {
    if (!pietyDead) {
      pushHint({
        id: 'main_piety',
        priority: 92,
        category: 'Main Story',
        title: 'Seek the First Wound Beneath Albero',
        hiddenText: 'Descend beneath the village through sunken tombs and dreaming crypts to claim one of the Three Humiliations.',
        unlockedText: 'Defeat Ten Piedad at Mercy Dreams [50, 31] for the Holy Wound of Attrition (+2.0%).',
        coords: [50, 31],
        pctValue: 2.0,
      });
    }
    if (!burntDead) {
      pushHint({
        id: 'main_burnt',
        priority: 91,
        category: 'Main Story',
        title: 'Climb the Frozen Peaks',
        hiddenText: 'Ascend north past Albero into snow-swept peaks and the austere convent at their summit.',
        unlockedText: 'Defeat Our Lady of the Charred Visage in Convent [28, 63] for the Holy Wound of Contrition (+2.0%).',
        coords: [28, 63],
        pctValue: 2.0,
      });
    }
    if (!anguishDead) {
      pushHint({
        id: 'main_anguish',
        priority: 90,
        category: 'Main Story',
        title: 'Descend Into Jondo’s Chasm',
        hiddenText: 'Journey west below the wasteland toward the colossal upside-down bell and its echoing depths below.',
        unlockedText: 'Ring the bells in Jondo and defeat Tres Angustias in Grievance Ascends [29, 19] (+2.0%).',
        coords: [29, 19],
        pctValue: 2.0,
      });
    }
  } else if (!esdrasDead) {
    pushHint({
      id: 'main_esdras',
      priority: 96,
      category: 'Main Story',
      title: 'Approach the Great Bridge East of Albero',
      hiddenText: owns('QI203')
        ? 'You carry a sibling’s token; cross the long arched bridge east of Albero to witness faith disarm steel.'
        : 'With all three wounds gathered, pass eastward through Albero toward the ancient stone bridge.',
      unlockedText: owns('QI203')
        ? 'Bring Incomplete Scapular (QI203) to Esdras at Bridge [52, 41] to spare him, then meet him in Brotherhood Chapel [3, 44].'
        : 'Meet Esdras of the Anointed Legion on Bridge of the Three Calvaries [52, 41] (+1.0%).',
      coords: [52, 41],
      pctValue: 1.0,
    });
  } else if (!threeMasksDone) {
    if (!melquiadesDead) {
      pushHint({
        id: 'main_melquiades',
        priority: 92,
        category: 'Main Story',
        title: 'Probe the Upper Cathedral Chambers',
        hiddenText: 'Traverse the towering nave of Mother of Mothers upward to face the bejeweled palanquin borne aloft.',
        unlockedText: 'Defeat Melquíades, The Exhumed Archbishop in Mother of Mothers [70, 46] (+2.0%) -> Mask of Orestes.',
        coords: [70, 46],
        pctValue: 2.0,
      });
    }
    if (!expositoDead) {
      pushHint({
        id: 'main_exposito',
        priority: 91,
        category: 'Main Story',
        title: 'Search the Dusty Archive & Canvases',
        hiddenText: 'Descend into the silent library and subterranean picture galleries below Mother of Mothers.',
        unlockedText: 'Defeat Expósito, Scion of Abjuration in Sleeping Canvases [70, 32] (+2.0%) -> Mask of Crescente.',
        coords: [70, 32],
        pctValue: 2.0,
      });
    }
    if (!quirceDead) {
      pushHint({
        id: 'main_quirce',
        priority: 90,
        category: 'Main Story',
        title: 'Storm the High Prison Cells',
        hiddenText: 'Find the passage leading up into the barred prison walls to confront the warrior consumed by flames.',
        unlockedText: 'Defeat Quirce, Returned by the Flames in Wall of the Holy Prohibitions [57, 50] (+1.0%) -> Mask of Dolphos.',
        coords: [57, 50],
        pctValue: 1.0,
      });
    }
  } else if (!crisantaDead) {
    // Ending C warning BEFORE fighting Crisanta
    if (has('ESDRAS_CHAPEL') || owns('QI204') || has('ABNEGATION_FIRST_CONVERSATION')) {
      if (!owns('HE201')) {
        pushHint({
          id: 'ending_c_eyes',
          priority: 97,
          category: 'True Ending Path',
          title: 'Retrieve the Hidden Eyes Before Ascending',
          hiddenText: 'Before climbing to the cathedral’s final duel, unlock the knotted chamber inside Mother of Mothers and seek two monstrous keepers — beneath sunken bones and out on tempestuous black seas.',
          unlockedText: `Collect both Traitor Eyes: ${!sierpesDead ? 'Sierpes [61, 27] (QI201) ' : ''}${!isidoraDead ? 'Isidora [31, 41] (QI202) ' : ''}-> deliver to Fourth Visage [72, 41] -> equip Apodictic Heart (HE201) BEFORE fighting Crisanta!`,
          coords: [72, 41],
          pctValue: 0,
        });
      } else if (analysis.equipped.heart?.id !== 'HE201') {
        pushHint({
          id: 'equip_he201',
          priority: 99,
          category: 'True Ending Path',
          title: 'Attune the True Sword Core First',
          hiddenText: 'Fit the unremovable golden heart inside your sword before crossing swords with the blinded sentinel on the rooftops.',
          unlockedText: 'Equip Apodictic Heart of Mea Culpa (HE201) at a Prie Dieu BEFORE engaging Crisanta [76, 59] for Ending C!',
          coords: [76, 59],
          pctValue: 0,
        });
      }
    }
    pushHint({
      id: 'main_crisanta',
      priority: 93,
      category: 'Main Story',
      title: 'Ride the Three-Faced Elevator to the Summit',
      hiddenText: 'Present all three visages at the ornate lift between Mother of Mothers and the rooftops, then ascend to the apex.',
      unlockedText: 'Insert all 3 Masks on Archcathedral Rooftops elevator and defeat Crisanta [76, 59] (+1.0%).',
      coords: [76, 59],
      pctValue: 1.0,
    });
  } else if (!escribarDead) {
    if (has('CRISANTA_LIBERATED') && !has('ABNEGATION_EYES_RETRIEVED')) {
      pushHint({
        id: 'crisanta_chapel_return',
        priority: 98,
        category: 'True Ending Path',
        title: 'Return to the First Monastery Chapel',
        hiddenText: 'The liberated sentinel now awaits back at the silent brotherhood chapel above your starting chamber.',
        unlockedText: 'Speak with Crisanta in Brotherhood Chapel [3, 44] to receive Holy Wound of Abnegation before Escribar!',
        coords: [3, 44],
        pctValue: 0,
      });
    }
    pushHint({
      id: 'main_escribar',
      priority: 95,
      category: 'Main Story',
      title: 'Confront the Turned Throne',
      hiddenText: 'Step through the high sanctum doors beyond the rooftops to face the sovereign of Cvstodia.',
      unlockedText: 'Enter Deambulatory of His Holiness [84, 61] and defeat His Holiness Escribar.',
      coords: [84, 61],
      pctValue: 0,
    });
  }

  // Confessor Arenas & Weight of True Guilt (Ending A + 3.5%!)
  if (confessorsDone.length < 7 && (threeMasksDone || has('D02Z02S06_BOSSDEAD') || analysis.counts.revealedTotal > 200)) {
    const hasTrueGuilt = inv.has('RB41');
    pushHint({
      id: 'confessors_cleanup',
      priority: !endingADone ? 88 : 65,
      category: 'Confessors & Ending A',
      title: `Shatter & Conquer Guilt Arenas (${confessorsDone.length}/7)`,
      hiddenText: hasTrueGuilt
        ? `With the heaviest weight of guilt attuned (${confessorsDone.length}/7 trials done), strike down the weeping statues scattered across Cvstodia and purge their crimson trials.`
        : 'A spotless pearl bead found high on the graveyard cliffs darkens each time you fall in battle while wearing it — bear its final form to shatter weeping statues.',
      unlockedText: hasTrueGuilt
        ? `Equip Weight of True Guilt (RB41), smash Confessor Statues, and clear all 7 Arenas (${confessorsDone.length}/7 done, +0.5% each = ${(7 - confessorsDone.length) * 0.5}% left) for Cvstodia of Sin (Ending A) + RB34/35/36/HE10.`
        : 'Pick up Immaculate Bead (RB38) in Graveyard [31, 49], equip & die 3 times -> RB41 Weight of True Guilt -> smash & clear all 7 Confessor Arenas (+3.5%).',
      coords: [31, 49],
      pctValue: (7 - confessorsDone.length) * 0.5,
    });
  }

  // DLC NG+ Amanecidas
  if (isNG && (!laudesDead || amanecidasMissing.length > 0)) {
    if (amanecidasMissing.length > 0) {
      const nxt = amanecidasMissing[0];
      pushHint({
        id: 'ng_amanecidas',
        priority: 82,
        category: 'Stir of the Dawn (NG+)',
        title: `Awaken the Four Amanecidas (${4 - amanecidasMissing.length}/4)`,
        hiddenText: 'Echoes of a golden horn linger beneath your starting abbey and at four ancient sarcophagi across Cvstodia — sound Jibrael’s dirge to duel each sleeping champion.',
        unlockedText: `Defeat remaining Amanecidas (${amanecidasMissing.length} left, +2.0% each): Next at ${nxt.area} [${nxt.coords[0]}, ${nxt.coords[1]}].`,
        coords: nxt.coords,
        pctValue: amanecidasMissing.length * 2.0,
      });
    } else if (!laudesDead) {
      pushHint({
        id: 'ng_laudes',
        priority: 85,
        category: 'Stir of the Dawn (NG+)',
        title: 'Challenge the First of the Amanecidas',
        hiddenText: 'Four golden verses resonate together! Return to Jibrael’s sanctum near Petrous/Echoes or the Hall of the Dawning to awaken their leader.',
        unlockedText: 'Defeat Laudes, The First of the Amanecidas in Hall of the Dawning [55, 47] (+2.0%, PR101 Aubade).',
        coords: [55, 47],
        pctValue: 2.0,
      });
    }
  }

  // DLC NG+ Penitence guidance
  if (isNG) {
    const compPens = analysis.penitences.filter((p) => p.completed).length;
    if (compPens < 3) {
      pushHint({
        id: 'ng_penitences',
        priority: 60,
        category: 'True Torment (150%)',
        title: `True Torment Penitences (${compPens}/3 Completed)`,
        hiddenText:
          analysis.meta.activePenitence !== 'None'
            ? `Active penance: ${analysis.meta.activePenitence}. Complete the pilgrimage to earn its permanent reliquary blessing.`
            : 'Kneel before the bronze altar in the opening brotherhood chamber on NG+ ascensions to embrace a sacred Penance.',
        unlockedText: `Penitences completed: ${compPens}/3 (+12.5% each toward 150%). Active: ${analysis.meta.activePenitence}. Rewards RB101/102/103 at Ending.`,
        coords: [6, 42],
        pctValue: (3 - compPens) * 12.5,
      });
    }
  }

  // Miriam Strife & Ruin
  if (!miriamDone && (threeWoundsDone || analysis.counts.revealedTotal > 250)) {
    pushHint({
      id: 'dlc_miriam',
      priority: 52,
      category: 'Strife & Ruin',
      title: 'Shards of the Shimmering Stained Glass',
      hiddenText: 'A displaced traveler waits behind a hidden wall in Mother of Mothers or the lower cathedral, mourning five crimson portals scattered through Cvstodia.',
      unlockedText: 'Speak with Miriam in Library/Mother hub [59, 35] and clear all 5 Mirrors ([25,60], [24,22], [59,38], [78,55], [87,42]) for PR201.',
      coords: [59, 35],
      pctValue: 0,
    });
  }

  // Ossuary & Isidora (requires bones)
  if (!isidoraDead && analysis.counts.bonesOwned >= 20) {
    pushHint({
      id: 'isidora_ossuary',
      priority: 58,
      category: 'Ossuary / Ending C',
      title: `Return Bones Beneath Albero (${analysis.counts.bonesOwned}/44)`,
      hiddenText: 'Place recovered skeletal remains inside the crypt below Albero’s church; as the shelves fill past half, a spectral song beckons beyond a sealed door.',
      unlockedText: `Deliver Bones to Albero Ossuary [32, 40] (${analysis.counts.bonesOwned}/44 owned); at 30+ bones, open door to Isidora [31, 41] for QI202!`,
      coords: [31, 41],
      pctValue: 0,
    });
  }

  // Stat Upgrades & Sidequests
  if (analysis.counts.lifeUpgrades < 6) {
    pushHint({
      id: 'upgrade_life',
      priority: 55,
      category: 'Vitality',
      title: `Dagger Ladies of the Six Sorrows (${analysis.counts.lifeUpgrades}/6)`,
      hiddenText: 'Seek veiled marble shrines weeping beside iron daggers across sunken cisterns, snowy heights, cloisters, archives, and rooftops.',
      unlockedText: `Remaining Life Upgrades: ${6 - analysis.counts.lifeUpgrades}/6 (+0.5% each) — check Cistern [43,31] & [34,19], Graveyard [33,50], Convent [31,64], Library [64,36], Rooftops [78,51].`,
      coords: [43, 31],
      pctValue: (6 - analysis.counts.lifeUpgrades) * 0.5,
    });
  }
  if (analysis.counts.fervourUpgrades < 6) {
    pushHint({
      id: 'upgrade_fervour',
      priority: 54,
      category: 'Fervour',
      title: `Fonts of Oil of the Pilgrims (${analysis.counts.fervourUpgrades}/6)`,
      hiddenText: 'Anoint yourself at ancient baptismal basins filled with sacred oil tucked inside cistern, abyss, cathedral, canvas, and prison chambers.',
      unlockedText: `Remaining Fervour Upgrades: ${6 - analysis.counts.fervourUpgrades}/6 (+0.5% each) — see missing Oil shrines in unlocked Map Mode.`,
      coords: [36, 57],
      pctValue: (6 - analysis.counts.fervourUpgrades) * 0.5,
    });
  }
  if (analysis.counts.meaCulpaLevel < 7) {
    pushHint({
      id: 'upgrade_meaculpa',
      priority: 62,
      category: 'Sword Power',
      title: `Shrines of Mea Culpa (${analysis.counts.meaCulpaLevel}/7)`,
      hiddenText: 'Present your blade at seven hidden Mea Culpa altars across Cvstodia to awaken stronger sword arts and combos.',
      unlockedText: `Remaining Mea Culpa Altars: ${7 - analysis.counts.meaCulpaLevel}/7 (+0.5% each) at [11,37], [30,40], [31,30], [33,63], [73,47], [71,39], [80,56].`,
      coords: [30, 40],
      pctValue: (7 - analysis.counts.meaCulpaLevel) * 0.5,
    });
  }

  // Teleporters, Cherubs, Quicksilver, Map exploration cleanup
  const missingTps = analysis.tpChecks.filter((t) => !t.done && t.pct > 0);
  if (missingTps.length > 0 && analysis.counts.revealedTotal > 80) {
    pushHint({
      id: 'cleanup_teleports',
      priority: 48,
      category: 'World Travel',
      title: `Prie Dieu Teleport Mirrors (${analysis.tpChecks.length - missingTps.length}/${analysis.tpChecks.length})`,
      hiddenText: `Mirrored portal shrines remain unlit in ${missingTps.length} region${missingTps.length > 1 ? 's' : ''}; discovering them unlocks swift passage and world completion %.`,
      unlockedText: `Missing Portal Shrines (+${missingTps.reduce((a, b) => a + b.pct, 0).toFixed(2)}%): ${missingTps.map((t) => t.name).join(', ')}.`,
      pctValue: missingTps.reduce((a, b) => a + b.pct, 0),
    });
  }

  if (analysis.counts.cherubsRescued < analysis.counts.cherubsTotal && analysis.counts.revealedTotal > 100) {
    pushHint({
      id: 'cleanup_cherubs',
      priority: 42,
      category: 'Moonlight',
      title: `Children of Moonlight (${analysis.counts.cherubsRescued}/${analysis.counts.cherubsTotal})`,
      hiddenText: 'Free trapped flying cherubs caged high in corners throughout every province, then seek the giant bull mural in the painted galleries.',
      unlockedText: `${analysis.counts.cherubsTotal - analysis.counts.cherubsRescued} Cherubs left! Check Progress -> Cherubs tab or Map dots -> claim rewards at Bull Painting [66, 32] (20: RE05, 38: PR05).`,
      coords: [66, 32],
      pctValue: 0.25,
    });
  }

  if (analysis.counts.flaskUpgrades < 5 && (owns('QI101') || owns('QI102') || owns('QI103') || owns('QI104') || owns('QI105'))) {
    pushHint({
      id: 'npc_nacimiento',
      priority: 50,
      category: 'Alchemist',
      title: 'Present Quicksilver to Nacimiento',
      hiddenText: 'Bring bottles of liquid mercury found in dark corners to the aging alchemist hidden deep inside Desecrated Cistern to strengthen your healing flasks.',
      unlockedText: `Deliver Quicksilver (${analysis.counts.flaskUpgrades}/5 upgraded) + Tears to Nacimiento in Desecrated Cistern [31, 39].`,
      coords: [31, 39],
      pctValue: 0,
    });
  }

  if (analysis.counts.revealedBase < analysis.counts.totalBaseCells && analysis.counts.revealedBase > 50) {
    pushHint({
      id: 'cleanup_map',
      priority: 35,
      category: 'Exploration',
      title: `Uncharted Chambers (${analysis.counts.revealedBase}/${analysis.counts.totalBaseCells})`,
      hiddenText: 'Strike suspicious dungeon brickwork with your sword and reveal blank squares on your map to uncover hidden shrines toward 100% cartography.',
      unlockedText: `${analysis.counts.totalBaseCells - analysis.counts.revealedBase} base map tiles unrevealed (+${(38.0 - analysis.breakdown.baseMapPct).toFixed(2)}% left). Toggle "Show Untouched Tiles" on /map!`,
      pctValue: Number((38.0 - analysis.breakdown.baseMapPct).toFixed(2)),
    });
  }

  if (hints.length === 0) {
    pushHint({
      id: 'all_complete',
      priority: 100,
      category: 'Complete',
      title: 'Pilgrimage Fulfilled',
      hiddenText: 'Every wound has healed and every secret of Cvstodia rests uncovered. Sorrowful be the heart, Penitent One.',
      unlockedText: `Completion sits at ${pct.toFixed(2)}% — all tracked objectives, bosses, upgrades, and collectibles are complete!`,
      pctValue: 0,
    });
  }

  hints.sort((a, b) => (b.priority || 0) - (a.priority || 0));

  return {
    stage,
    primaryHint: hints[0],
    hints,
    percent: pct,
    isNewGamePlus: isNG,
  };
}
