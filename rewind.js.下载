'use strict';

let persistentSegmentTreeSnapshot = null;
let persistentSegmentTreeRewindTransition = null;

const PERSISTENT_SEGMENT_TREE_REWIND_FADE_SECONDS = 0.5;
const PERSISTENT_SEGMENT_TREE_REWIND_HOLD_SECONDS = 2;
const PERSISTENT_SEGMENT_TREE_REWIND_TOTAL_SECONDS = 3;
const PERSISTENT_SEGMENT_TREE_AUTO_REWIND_SECONDS = 5;
const PERSISTENT_SEGMENT_TREE_AUTO_REWIND_SAMPLE_INTERVAL = 0.25;
const persistentSegmentTreeHistory = [];
let persistentSegmentTreeHistoryAccumulator = 0;

const PERSISTENT_SEGMENT_TREE_VALUES = [
  ['playerCannonAmmo', () => playerCannonAmmo, value => playerCannonAmmo = value],
  ['playerCannonLastShotAt', () => playerCannonLastShotAt, value => playerCannonLastShotAt = value],
  ['playerPaperAirplanes', () => playerPaperAirplanes,
    value => playerPaperAirplanes = value],
  ['playerHealingPotions', () => playerHealingPotions, value => playerHealingPotions = value],
  ['playerSpeedPotions', () => playerSpeedPotions, value => playerSpeedPotions = value],
  ['playerSlowPotions', () => playerSlowPotions, value => playerSlowPotions = value],
  ['playerWeaknessPotions', () => playerWeaknessPotions, value => playerWeaknessPotions = value],
  ['playerInvisibilityPotions', () => playerInvisibilityPotions, value => playerInvisibilityPotions = value],
  ['selectedPlayerInventorySlot', () => selectedPlayerInventorySlot, value => selectedPlayerInventorySlot = value],
  ['selectedActiveSkill', () => selectedActiveSkill, value => selectedActiveSkill = value],
  ['researchBaseEnabled', () => researchBaseEnabled, value => researchBaseEnabled = value],
  ['researchBaseCooldownUntil',
    () => researchBaseCooldownUntil,
    value => researchBaseCooldownUntil = value],
  ['playerActiveSkillCooldownUntil', () => playerActiveSkillCooldownUntil, value => playerActiveSkillCooldownUntil = value],
  ['playerActiveSkillCooldownDuration', () => playerActiveSkillCooldownDuration, value => playerActiveSkillCooldownDuration = value],
  ['playerTimeStopRemaining', () => playerTimeStopRemaining, value => playerTimeStopRemaining = value],
  ['playerRandRemaining', () => playerRandRemaining, value => playerRandRemaining = value],
  ['playerBlackHoleRemaining', () => playerBlackHoleRemaining, value => playerBlackHoleRemaining = value],
  ['playerO3Remaining', () => playerO3Remaining, value => playerO3Remaining = value],
  ['playerPoisonRemaining', () => playerPoisonRemaining, value => playerPoisonRemaining = value],
  ['playerPoisonTickIn', () => playerPoisonTickIn, value => playerPoisonTickIn = value],
  ['playerEnergyCrystalTickIn',
    () => playerEnergyCrystalTickIn,
    value => playerEnergyCrystalTickIn = value],
  ['playerSpeedBuffUntil', () => playerSpeedBuffUntil, value => playerSpeedBuffUntil = value],
  ['playerInvisibilityUntil', () => playerInvisibilityUntil, value => playerInvisibilityUntil = value],
  ['playerSlowUntil', () => playerSlowUntil, value => playerSlowUntil = value],
  ['playerWeaknessUntil', () => playerWeaknessUntil, value => playerWeaknessUntil = value],
  ['finalBossHp', () => finalBossHp, value => finalBossHp = value],
  ['finalBossLastHitAt', () => finalBossLastHitAt, value => finalBossLastHitAt = value],
  ['finalBossLastDamageRealTime', () => finalBossLastDamageRealTime, value => finalBossLastDamageRealTime = value],
  ['finalBossLastPunchRealTime', () => finalBossLastPunchRealTime, value => finalBossLastPunchRealTime = value],
  ['bossRecentHits', () => bossRecentHits, value => bossRecentHits = value],
  ['bossInvulnerableUntil', () => bossInvulnerableUntil, value => bossInvulnerableUntil = value],
  ['bossSummonIn', () => bossSummonIn, value => bossSummonIn = value],
  ['bossFlaggerSpawnCooldown', () => bossFlaggerSpawnCooldown, value => bossFlaggerSpawnCooldown = value],
  ['bossZoneIn', () => bossZoneIn, value => bossZoneIn = value],
  ['bossZoneDamageIn', () => bossZoneDamageIn, value => bossZoneDamageIn = value],
  ['bossMetroCooldown', () => bossMetroCooldown, value => bossMetroCooldown = value],
  ['bossDeskIn', () => bossDeskIn, value => bossDeskIn = value],
  ['bossDeskMotion', () => bossDeskMotion, value => bossDeskMotion = value],
  ['bossBattleTime', () => bossBattleTime, value => bossBattleTime = value],
  ['bossPhase', () => bossPhase, value => bossPhase = value],
  ['bossCloneRoleCursor', () => bossCloneRoleCursor, value => bossCloneRoleCursor = value],
  ['bossCloneSpawnIn', () => bossCloneSpawnIn, value => bossCloneSpawnIn = value],
  ['bossLastStandUsed', () => bossLastStandUsed, value => bossLastStandUsed = value],
  ['bossLastStandPhase', () => bossLastStandPhase, value => bossLastStandPhase = value],
  ['bossLastStandTime', () => bossLastStandTime, value => bossLastStandTime = value],
  ['bossLastStandSpawnIn', () => bossLastStandSpawnIn, value => bossLastStandSpawnIn = value],
  ['bossLastStandAbsorbedCount', () => bossLastStandAbsorbedCount, value => bossLastStandAbsorbedCount = value],
  ['bossLastStandHealing', () => bossLastStandHealing, value => bossLastStandHealing = value],
  ['bossChargeIn', () => bossChargeIn, value => bossChargeIn = value],
  ['bossChargeMotion', () => bossChargeMotion, value => bossChargeMotion = value],
  ['bossTerrainIn', () => bossTerrainIn, value => bossTerrainIn = value],
  ['bossTerrainMotion', () => bossTerrainMotion, value => bossTerrainMotion = value],
  ['bossTerrainSlamCount', () => bossTerrainSlamCount, value => bossTerrainSlamCount = value],
  ['bossTerrainSkillEnabled', () => bossTerrainSkillEnabled, value => bossTerrainSkillEnabled = value],
  ['terrainCellHeights', () => terrainCellHeights, value => terrainCellHeights = value],
  ['bossBlindTime', () => bossBlindTime, value => bossBlindTime = value],
  ['bossBluebirdFlockSize', () => bossBluebirdFlockSize, value => bossBluebirdFlockSize = value],
  ['bossBluebirdFlockElapsed',
    () => bossBluebirdFlockElapsed,
    value => bossBluebirdFlockElapsed = value],
  ['bossBlindFadeOutTime', () => bossBlindFadeOutTime, value => bossBlindFadeOutTime = value],
  ['bossBlindHighlightIn', () => bossBlindHighlightIn, value => bossBlindHighlightIn = value],
  ['bossBlindRefreshIn', () => bossBlindRefreshIn, value => bossBlindRefreshIn = value],
  ['bossBlindContacts', () => bossBlindContacts, value => bossBlindContacts = value],
  ['bossSummonsStarted', () => bossSummonsStarted, value => bossSummonsStarted = value],
  ['bossShieldPityKills', () => bossShieldPityKills, value => bossShieldPityKills = value],
  ['bossMelee', () => bossMelee, value => bossMelee = value],
  ['bossMeleeCooldown', () => bossMeleeCooldown, value => bossMeleeCooldown = value],
  ['bossSpeedBoostUntil', () => bossSpeedBoostUntil, value => bossSpeedBoostUntil = value],
  ['bossWanderTarget', () => bossWanderTarget, value => bossWanderTarget = value],
  ['bossWanderUntil', () => bossWanderUntil, value => bossWanderUntil = value],
  ['bossStamina', () => bossStamina, value => bossStamina = value],
  ['bossStaminaRegenDelay', () => bossStaminaRegenDelay, value => bossStaminaRegenDelay = value],
  ['bossStaminaExhausted', () => bossStaminaExhausted, value => bossStaminaExhausted = value],
  ['playerDashTimeRemaining', () => playerDashTimeRemaining, value => playerDashTimeRemaining = value],
  ['playerDashDirection', () => playerDashDirection, value => playerDashDirection.copy(value)],
  ['playerGroundHeight', () => playerGroundHeight, value => playerGroundHeight = value],
  ['jumpStartHeight', () => jumpStartHeight, value => jumpStartHeight = value],
  ['jumpY', () => jumpY, value => jumpY = value],
  ['velY', () => velY, value => velY = value],
  ['onGround', () => onGround, value => onGround = value],
  ['_jumpSafe', () => _jumpSafe, value => _jumpSafe.copy(value)],
  ['bossDifficulty', () => bossDifficulty, value => bossDifficulty = value],
  ['doorOpenT', () => doorOpenT, value => doorOpenT = value],
  ['hitStop', () => hitStop, value => hitStop = value],
  ['worldAnimationTime', () => worldAnimationTime, value => worldAnimationTime = value],
  ['worldTimeScale', () => worldTimeScale, value => worldTimeScale = value],
  ['lastMoveSpeed', () => lastMoveSpeed, value => lastMoveSpeed = value],
  ['actualPlayerMoveSpeed', () => actualPlayerMoveSpeed, value => actualPlayerMoveSpeed = value],
  ['nearestGuardDist', () => nearestGuardDist, value => nearestGuardDist = value]
];

const PERSISTENT_SEGMENT_TREE_PLAYER_MAXIMUMS = [
  ['hp', () => state.hp],
  ['hpMax', () => state.hpMax],
  ['hpVisible', () => Number(state.hpVisible)],
  ['shields', () => state.shields],
  ['bossStamina', () => bossStamina],
  ['playerCannonAmmo', () => playerCannonAmmo],
  ['playerPaperAirplanes', () => playerPaperAirplanes],
  ['playerHealingPotions', () => playerHealingPotions],
  ['playerSpeedPotions', () => playerSpeedPotions],
  ['playerSlowPotions', () => playerSlowPotions],
  ['playerWeaknessPotions', () => playerWeaknessPotions],
  ['playerInvisibilityPotions', () => playerInvisibilityPotions]
];

function capturePersistentSegmentTreePlayerMaximums(){
  const maximums = {};
  for (const [name, get] of PERSISTENT_SEGMENT_TREE_PLAYER_MAXIMUMS){
    maximums[name] = get();
  }
  return maximums;
}

function updatePersistentSegmentTreePlayerMaximums(){
  if (!persistentSegmentTreeSnapshot) return;
  const maximums = persistentSegmentTreeSnapshot.playerMaximums;
  for (const [name, get] of PERSISTENT_SEGMENT_TREE_PLAYER_MAXIMUMS){
    maximums[name] = Math.max(maximums[name], get());
  }
}

function clonePersistentSegmentTreeValue(value, seen = new Map()){
  if (!value || typeof value !== 'object') return value;
  if (value.isObject3D || value.isMaterial || value.isBufferGeometry ||
      value.isTexture) return value;
  if (value.isVector2 || value.isVector3 || value.isVector4 ||
      value.isEuler || value.isQuaternion || value.isColor){
    return value.clone();
  }
  if (value instanceof Set) return new Set(value);
  if (value instanceof Map) return new Map(value);
  if (seen.has(value)) return seen.get(value);
  if (Array.isArray(value)){
    const copy = [];
    seen.set(value, copy);
    for (const item of value) copy.push(clonePersistentSegmentTreeValue(item, seen));
    return copy;
  }
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) return value;
  const copy = Object.create(prototype);
  seen.set(value, copy);
  for (const key of Object.keys(value)){
    copy[key] = clonePersistentSegmentTreeValue(value[key], seen);
  }
  return copy;
}

function capturePersistentSegmentTreeUserData(userData){
  const copy = clonePersistentSegmentTreeValue(userData || {});
  if (userData && userData.collisionObstacle){
    copy.collisionObstacle = userData.collisionObstacle;
  }
  if (userData && userData.bossOccupant){
    copy.bossOccupant = userData.bossOccupant;
  }
  return copy;
}

function capturePersistentSegmentTreeMaterial(material){
  return {
    material,
    color: material.color && material.color.clone(),
    emissive: material.emissive && material.emissive.clone(),
    opacity: material.opacity,
    transparent: material.transparent,
    visible: material.visible,
    wireframe: material.wireframe,
    emissiveIntensity: material.emissiveIntensity,
    roughness: material.roughness,
    metalness: material.metalness,
    depthWrite: material.depthWrite
  };
}

function capturePersistentSegmentTreeObject(root){
  if (!root) return null;
  const nodes = [];
  root.traverse(object => {
    const materials = Array.isArray(object.material)
      ? object.material : object.material ? [object.material] : [];
    nodes.push({
      object,
      parent: object.parent,
      children: object.children.slice(),
      position: object.position.clone(),
      rotation: object.rotation.clone(),
      scale: object.scale.clone(),
      visible: object.visible,
      userData: capturePersistentSegmentTreeUserData(object.userData),
      renderOrder: object.renderOrder,
      frustumCulled: object.frustumCulled,
      matrixAutoUpdate: object.matrixAutoUpdate,
      materials: materials.map(capturePersistentSegmentTreeMaterial)
    });
  });
  return { root, parent: root.parent, nodes };
}

function restorePersistentSegmentTreeObject(snapshot){
  if (!snapshot) return;
  for (const node of snapshot.nodes){
    for (const child of node.object.children.slice()){
      node.object.remove(child);
    }
  }
  for (const node of snapshot.nodes){
    const object = node.object;
    object.position.copy(node.position);
    object.rotation.copy(node.rotation);
    object.scale.copy(node.scale);
    object.visible = node.visible;
    object.userData = capturePersistentSegmentTreeUserData(node.userData);
    object.renderOrder = node.renderOrder;
    object.frustumCulled = node.frustumCulled;
    object.matrixAutoUpdate = node.matrixAutoUpdate;
    object.matrixWorldNeedsUpdate = true;
    for (const saved of node.materials){
      const material = saved.material;
      if (saved.color && material.color) material.color.copy(saved.color);
      if (saved.emissive && material.emissive) material.emissive.copy(saved.emissive);
      material.opacity = saved.opacity;
      material.transparent = saved.transparent;
      material.visible = saved.visible;
      if (saved.wireframe !== undefined) material.wireframe = saved.wireframe;
      if (saved.emissiveIntensity !== undefined){
        material.emissiveIntensity = saved.emissiveIntensity;
      }
      if (saved.roughness !== undefined) material.roughness = saved.roughness;
      if (saved.metalness !== undefined) material.metalness = saved.metalness;
      material.depthWrite = saved.depthWrite;
      material.needsUpdate = true;
    }
    for (const child of node.children) object.add(child);
  }
  const root = snapshot.root;
  if (root.parent !== snapshot.parent){
    if (root.parent) root.parent.remove(root);
    if (snapshot.parent) snapshot.parent.add(root);
  }
}

function capturePersistentSegmentTreeRecord(item, rootKey = null){
  const root = item && item.isObject3D ? item : rootKey && item && item[rootKey];
  return {
    item,
    rootKey,
    properties: item && item.isObject3D
      ? null : clonePersistentSegmentTreeValue(item),
    object: capturePersistentSegmentTreeObject(root)
  };
}

function restorePersistentSegmentTreeRecord(record){
  const item = record.item;
  if (record.properties){
    for (const key of Object.keys(item)){
      if (!Object.prototype.hasOwnProperty.call(record.properties, key)) delete item[key];
    }
    Object.assign(item, clonePersistentSegmentTreeValue(record.properties));
  }
  restorePersistentSegmentTreeObject(record.object);
  return item;
}

function capturePersistentSegmentTreeList(list, rootKey = null){
  return list.map(item => capturePersistentSegmentTreeRecord(item, rootKey));
}

function detachPersistentSegmentTreeRecord(record){
  const root = record.item && record.item.isObject3D
    ? record.item : record.rootKey && record.item && record.item[record.rootKey];
  if (root && root.parent) root.parent.remove(root);
}

function restorePersistentSegmentTreeList(list, records){
  const savedItems = new Set(records.map(record => record.item));
  for (const item of list){
    if (savedItems.has(item)) continue;
    const root = item && item.isObject3D ? item : item && item.group
      ? item.group : item && item.object ? item.object : item && item.mesh;
    if (root && root.parent) root.parent.remove(root);
  }
  for (const record of records) restorePersistentSegmentTreeRecord(record);
  list.splice(0, list.length, ...records.map(record => record.item));
}

function capturePersistentSegmentTreeState(){
  const savedState = clonePersistentSegmentTreeValue(state);
  savedState.problems = state.problems.slice();
  const values = {};
  for (const [name, get] of PERSISTENT_SEGMENT_TREE_VALUES){
    values[name] = clonePersistentSegmentTreeValue(get());
  }
  const deskMarkers = bossDeskMotion
    ? bossDeskMotion.jobs.map(job => job.marker).filter(Boolean) : [];
  const terrainMarker = bossTerrainMotion && bossTerrainMotion.marker;
  return {
    state: savedState,
    values,
    playerMaximums: capturePersistentSegmentTreePlayerMaximums(),
    cameraPosition: camera.position.clone(),
    cameraQuaternion: camera.quaternion.clone(),
    cameraRotationOrder: camera.rotation.order,
    yawTarget,
    pitchTarget,
    guards: capturePersistentSegmentTreeList(securityGuards, 'group'),
    npcs: capturePersistentSegmentTreeList(npcs, 'group'),
    teacher: teacher ? capturePersistentSegmentTreeRecord(teacher, 'group') : null,
    boss: finalBoss ? capturePersistentSegmentTreeRecord(finalBoss) : null,
    bossClones: capturePersistentSegmentTreeList(bossClones),
    bossCloneArtilleryTargets:
      capturePersistentSegmentTreeList(bossCloneArtilleryTargets, 'group'),
    bossCloneArtilleryShells:
      capturePersistentSegmentTreeList(bossCloneArtilleryShells, 'object'),
    movableDesks: capturePersistentSegmentTreeList(bossMovableDesks),
    bossZones: capturePersistentSegmentTreeList(bossZones, 'group'),
    terrainPatches: capturePersistentSegmentTreeList(terrainPatches),
    bossBlindZones: capturePersistentSegmentTreeList(bossBlindZones, 'group'),
    metroMotion: bossMetroMotion
      ? capturePersistentSegmentTreeRecord(bossMetroMotion, 'group') : null,
    terrainMarker: terrainMarker
      ? capturePersistentSegmentTreeRecord(terrainMarker) : null,
    chargeLine: bossChargeMotion && bossChargeMotion.line
      ? capturePersistentSegmentTreeRecord(bossChargeMotion.line) : null,
    deskMarkers: capturePersistentSegmentTreeList(deskMarkers),
    blackHole: playerBlackHole
      ? capturePersistentSegmentTreeRecord(playerBlackHole, 'group') : null,
    bossCannonProjectiles: capturePersistentSegmentTreeList(bossCannonProjectiles, 'object'),
    bossCannonExplosions: capturePersistentSegmentTreeList(bossCannonExplosions, 'object'),
    pharmacistBottles: capturePersistentSegmentTreeList(pharmacistBottles, 'object'),
    pharmacistPotions: capturePersistentSegmentTreeList(pharmacistPotions, 'object'),
    pharmacistSprays: capturePersistentSegmentTreeList(pharmacistSprays, 'object'),
    playerDebuffBottles: capturePersistentSegmentTreeList(playerDebuffBottles, 'object'),
    debris: capturePersistentSegmentTreeList(debrisList, 'mesh'),
    obstacles: capturePersistentSegmentTreeList(obstacles),
    doorObjects: [
      capturePersistentSegmentTreeRecord(doorGroup),
      capturePersistentSegmentTreeRecord(doorLightMesh),
      capturePersistentSegmentTreeRecord(doorGlowMesh),
      capturePersistentSegmentTreeRecord(doorFloorMesh)
    ],
    interactables: interactables.slice()
  };
}

function restorePersistentSegmentTreeState(snapshot){
  const elapsed = Math.max(state.elapsed, snapshot.state.elapsed);
  const actualElapsed = Math.max(state.actualElapsed, snapshot.state.actualElapsed);
  const currentGuards = securityGuards.slice();
  for (const guard of currentGuards){
    if (snapshot.guards.some(record => record.item === guard)) continue;
    disposeHitCooldownOutline(guard.group);
    if (guard.group.parent) guard.group.parent.remove(guard.group);
  }
  if (teacher && (!snapshot.teacher || snapshot.teacher.item !== teacher) &&
      teacher.group.parent){
    teacher.group.parent.remove(teacher.group);
  }
  if (finalBoss && (!snapshot.boss || snapshot.boss.item !== finalBoss) &&
      finalBoss.parent){
    finalBoss.parent.remove(finalBoss);
  }
  const savedBossClones = new Set(snapshot.bossClones.map(record => record.item));
  for (const clone of bossClones){
    if (!savedBossClones.has(clone) && clone.parent) clone.parent.remove(clone);
  }
  if (playerBlackHole &&
      (!snapshot.blackHole || snapshot.blackHole.item !== playerBlackHole) &&
      playerBlackHole.group.parent){
    playerBlackHole.group.parent.remove(playerBlackHole.group);
  }
  const savedChargeLine = snapshot.chargeLine && snapshot.chargeLine.item;
  if (bossChargeMotion && bossChargeMotion.line &&
      bossChargeMotion.line !== savedChargeLine && bossChargeMotion.line.parent){
    bossChargeMotion.line.parent.remove(bossChargeMotion.line);
  }
  const savedMarkers = new Set(snapshot.deskMarkers.map(record => record.item));
  if (bossDeskMotion){
    for (const job of bossDeskMotion.jobs){
      if (job.marker && !savedMarkers.has(job.marker) && job.marker.parent){
        job.marker.parent.remove(job.marker);
      }
    }
  }
  const savedTerrainMarker = snapshot.terrainMarker && snapshot.terrainMarker.item;
  if (bossTerrainMotion && bossTerrainMotion.marker &&
      bossTerrainMotion.marker !== savedTerrainMarker &&
      bossTerrainMotion.marker.parent){
    bossTerrainMotion.marker.parent.remove(bossTerrainMotion.marker);
  }
  const savedMetroMotion = snapshot.metroMotion && snapshot.metroMotion.item;
  if (bossMetroMotion && bossMetroMotion !== savedMetroMotion){
    disposeBossMetroMotion();
  }

  for (const [name, value] of Object.entries(snapshot.state)){
    const restored = clonePersistentSegmentTreeValue(value);
    if (name === 'problems'){
      state.problems = snapshot.state.problems.slice();
    } else if (state[name] && state[name].isVector3 && restored.isVector3){
      state[name].copy(restored);
    } else {
      state[name] = restored;
    }
  }
  state.elapsed = elapsed;
  state.actualElapsed = actualElapsed;
  for (const [name, get, set] of PERSISTENT_SEGMENT_TREE_VALUES){
    set(clonePersistentSegmentTreeValue(snapshot.values[name]));
  }
  bossMetroMotion = savedMetroMotion
    ? restorePersistentSegmentTreeRecord(snapshot.metroMotion) : null;
  if (bossMetroMotion) syncBossMetroTrackVisuals(bossMetroMotion);
  const maximums = snapshot.playerMaximums;
  state.hpMax = maximums.hpMax;
  state.hp = Math.min(maximums.hp, state.hpMax);
  state.hpVisible = maximums.hpVisible > 0;
  state.shields = maximums.shields;
  bossStamina = maximums.bossStamina;
  playerCannonAmmo = maximums.playerCannonAmmo;
  playerPaperAirplanes = maximums.playerPaperAirplanes;
  playerHealingPotions = maximums.playerHealingPotions;
  playerSpeedPotions = maximums.playerSpeedPotions;
  playerSlowPotions = maximums.playerSlowPotions;
  playerWeaknessPotions = maximums.playerWeaknessPotions;
  playerInvisibilityPotions = maximums.playerInvisibilityPotions;
  const timerText = fmtTime(CONTEST_LEN - state.elapsed);
  if (hudTimer.textContent !== timerText){
    hudTimer.textContent = timerText;
    const ideTime = $('ideTime');
    if (ideTime) ideTime.textContent = timerText;
    hudTimer.classList.toggle('warn', CONTEST_LEN - state.elapsed < 1800);
  }
  camera.position.copy(snapshot.cameraPosition);
  camera.rotation.order = snapshot.cameraRotationOrder;
  camera.quaternion.copy(snapshot.cameraQuaternion);
  yawTarget = snapshot.yawTarget;
  pitchTarget = snapshot.pitchTarget;

  restorePersistentSegmentTreeList(securityGuards, snapshot.guards);
  restorePersistentSegmentTreeList(npcs, snapshot.npcs);
  teacher = snapshot.teacher
    ? restorePersistentSegmentTreeRecord(snapshot.teacher) : null;
  finalBoss = snapshot.boss
    ? restorePersistentSegmentTreeRecord(snapshot.boss) : null;
  restorePersistentSegmentTreeList(bossClones, snapshot.bossClones);
  restorePersistentSegmentTreeList(
    bossCloneArtilleryTargets, snapshot.bossCloneArtilleryTargets
  );
  restorePersistentSegmentTreeList(
    bossCloneArtilleryShells, snapshot.bossCloneArtilleryShells
  );
  syncBossLastStandAppearance();
  preserveBossAggroAfterRewind();
  restorePersistentSegmentTreeList(bossMovableDesks, snapshot.movableDesks);
  restorePersistentSegmentTreeList(bossZones, snapshot.bossZones);
  restorePersistentSegmentTreeList(terrainPatches, snapshot.terrainPatches);
  syncBossTerrainRenderer();
  restorePersistentSegmentTreeList(bossBlindZones, snapshot.bossBlindZones);

  if (snapshot.terrainMarker){
    restorePersistentSegmentTreeRecord(snapshot.terrainMarker);
  }
  if (snapshot.chargeLine){
    restorePersistentSegmentTreeRecord(snapshot.chargeLine);
  }
  if (snapshot.deskMarkers){
    for (const record of snapshot.deskMarkers){
      restorePersistentSegmentTreeRecord(record);
    }
  }
  playerBlackHole = snapshot.blackHole
    ? restorePersistentSegmentTreeRecord(snapshot.blackHole) : null;
  restorePersistentSegmentTreeList(bossCannonProjectiles, snapshot.bossCannonProjectiles);
  restorePersistentSegmentTreeList(bossCannonExplosions, snapshot.bossCannonExplosions);
  restorePersistentSegmentTreeList(pharmacistBottles, snapshot.pharmacistBottles);
  restorePersistentSegmentTreeList(pharmacistPotions, snapshot.pharmacistPotions);
  restorePersistentSegmentTreeList(pharmacistSprays, snapshot.pharmacistSprays);
  restorePersistentSegmentTreeList(playerDebuffBottles, snapshot.playerDebuffBottles);
  restorePersistentSegmentTreeList(debrisList, snapshot.debris);
  restorePersistentSegmentTreeList(obstacles, snapshot.obstacles);
  for (const record of snapshot.doorObjects){
    restorePersistentSegmentTreeRecord(record);
  }
  interactables = snapshot.interactables.slice();

  scene.updateMatrixWorld(true);
  renderHp();
  renderBossHud();
  renderBossStamina();
  renderPlayerCannonAmmo();
  renderPlayerPaperAirplanes();
  renderPlayerPotions();
  renderBossBlind();
  recalcScore();
  updateAllDeskScreens();
  updateInteract();
  updateHitCooldownOutlines();
  drawMinimap(captureLiveMinimapState());
}

function persistentSegmentTreeStatus(){
  if (persistentSegmentTreeSnapshot) return '回溯';
  const cooldown = Math.ceil(Math.max(
    0, playerActiveSkillCooldownUntil - state.worldTime
  ));
  return cooldown > 0 ? `${cooldown}s` : '就绪';
}

function persistentSegmentTreeSnapshotReferencesResource(snapshot, resource){
  if (!snapshot) return false;
  for (const value of Object.values(snapshot)){
    const records = Array.isArray(value) ? value : [value];
    for (const record of records){
      const nodes = record && record.object && record.object.nodes;
      if (!Array.isArray(nodes)) continue;
      for (const node of nodes){
        const object = node.object;
        if (object.geometry === resource) return true;
        const materials = Array.isArray(object.material)
          ? object.material : object.material ? [object.material] : [];
        if (materials.includes(resource)) return true;
      }
    }
  }
  return false;
}

function persistentSegmentTreeReferencesResource(resource){
  for (const snapshot of persistentSegmentTreeHistory){
    if (persistentSegmentTreeSnapshotReferencesResource(snapshot, resource)){
      return true;
    }
  }
  if (persistentSegmentTreeSnapshotReferencesResource(
    persistentSegmentTreeSnapshot, resource
  )) return true;
  return !!(persistentSegmentTreeRewindTransition &&
    persistentSegmentTreeSnapshotReferencesResource(
      persistentSegmentTreeRewindTransition.snapshot, resource
    ));
}

function updatePersistentSegmentTreeHistory(worldDt){
  if (state.dreamWorldActive) return;
  const cooldownRemaining =
    playerActiveSkillCooldownUntil - state.worldTime;
  if (!state.started || state.ended ||
      selectedActiveSkill !== 'persistentSegmentTree' ||
      cooldownRemaining > PERSISTENT_SEGMENT_TREE_AUTO_REWIND_SECONDS){
    persistentSegmentTreeHistory.length = 0;
    persistentSegmentTreeHistoryAccumulator = 0;
    return;
  }
  if (!persistentSegmentTreeHistory.length){
    persistentSegmentTreeHistory.push(capturePersistentSegmentTreeState());
    persistentSegmentTreeHistoryAccumulator = 0;
    return;
  }
  if (worldDt <= 0) return;
  persistentSegmentTreeHistoryAccumulator += worldDt;
  if (persistentSegmentTreeHistoryAccumulator <
      PERSISTENT_SEGMENT_TREE_AUTO_REWIND_SAMPLE_INTERVAL) return;
  persistentSegmentTreeHistoryAccumulator %=
    PERSISTENT_SEGMENT_TREE_AUTO_REWIND_SAMPLE_INTERVAL;
  persistentSegmentTreeHistory.push(capturePersistentSegmentTreeState());

  const oldestTime = state.worldTime -
    PERSISTENT_SEGMENT_TREE_AUTO_REWIND_SECONDS -
    PERSISTENT_SEGMENT_TREE_AUTO_REWIND_SAMPLE_INTERVAL;
  while (persistentSegmentTreeHistory.length > 1 &&
      persistentSegmentTreeHistory[0].state.worldTime < oldestTime){
    persistentSegmentTreeHistory.shift();
  }
}

function beginPersistentSegmentTreeRewind(
  snapshot = persistentSegmentTreeSnapshot, automatic = false
){
  if (!snapshot || persistentSegmentTreeRewindTransition) return false;
  persistentSegmentTreeRewindTransition = {
    snapshot,
    startedAt: performance.now(),
    resumeFrozen: state.frozen,
    automatic,
    restored: false
  };
  persistentSegmentTreeHistory.length = 0;
  persistentSegmentTreeHistoryAccumulator = 0;
  state.keys = {};
  state.frozen = true;
  if (typeof stopAutoClicking === 'function') stopAutoClicking();
  const overlay = $('rewindTransitionOverlay');
  overlay.style.setProperty('--rewind-blackout', '0');
  overlay.style.setProperty('--rewind-message-opacity', '0');
  overlay.classList.remove('hidden');
  return true;
}

function tryBeginPersistentSegmentTreeDeathRewind(){
  if (persistentSegmentTreeRewindTransition) return true;
  if (selectedActiveSkill !== 'persistentSegmentTree' ||
      playerActiveSkillCooldownUntil > state.worldTime ||
      !persistentSegmentTreeHistory.length) return false;

  const targetTime = state.worldTime -
    PERSISTENT_SEGMENT_TREE_AUTO_REWIND_SECONDS;
  let targetIndex = 0;
  for (let index = 1; index < persistentSegmentTreeHistory.length; index++){
    if (persistentSegmentTreeHistory[index].state.worldTime > targetTime) break;
    targetIndex = index;
  }

  const snapshot = persistentSegmentTreeHistory[targetIndex];
  const maximums = { ...snapshot.playerMaximums };
  for (let index = targetIndex; index < persistentSegmentTreeHistory.length; index++){
    const sampledMaximums = persistentSegmentTreeHistory[index].playerMaximums;
    for (const [name, value] of Object.entries(sampledMaximums)){
      maximums[name] = Math.max(maximums[name], value);
    }
  }
  for (const [name, value] of Object.entries(
    capturePersistentSegmentTreePlayerMaximums()
  )){
    maximums[name] = Math.max(maximums[name], value);
  }
  snapshot.playerMaximums = maximums;
  persistentSegmentTreeSnapshot = snapshot;
  return beginPersistentSegmentTreeRewind(snapshot, true);
}

function updatePersistentSegmentTreeRewindTransition(now){
  const transition = persistentSegmentTreeRewindTransition;
  if (!transition) return;
  const elapsed = Math.max(0, (now - transition.startedAt) / 1000);
  const fade = PERSISTENT_SEGMENT_TREE_REWIND_FADE_SECONDS;
  const fadeOutAt = PERSISTENT_SEGMENT_TREE_REWIND_TOTAL_SECONDS - fade;
  const opacity = elapsed < fade
    ? elapsed / fade
    : elapsed < fadeOutAt ? 1
      : 1 - (elapsed - fadeOutAt) / fade;
  const overlay = $('rewindTransitionOverlay');
  overlay.style.setProperty('--rewind-blackout', String(clamp(opacity, 0, 1)));
  overlay.style.setProperty('--rewind-message-opacity', String(clamp(opacity, 0, 1)));

  const remaining = CONTEST_LEN - state.elapsed;
  const timerText = fmtTime(remaining);
  if (hudTimer.textContent !== timerText){
    hudTimer.textContent = timerText;
    const ideTime = $('ideTime');
    if (ideTime) ideTime.textContent = timerText;
    hudTimer.classList.toggle('warn', remaining < 1800);
  }

  if (!transition.restored && elapsed >= fade){
    const contestAlreadyEnded = state.ended;
    try {
      restorePersistentSegmentTreeState(transition.snapshot);
    } catch (error){
      state.frozen = transition.resumeFrozen;
      persistentSegmentTreeRewindTransition = null;
      overlay.classList.add('hidden');
      updatePlayerActiveSkillHud();
      renderPlayerPotions();
      throw error;
    }
    if (contestAlreadyEnded) state.ended = true;
    state.frozen = true;
    persistentSegmentTreeSnapshot = null;
    playerActiveSkillCooldownDuration =
      playerActiveSkillCooldown('persistentSegmentTree');
    playerActiveSkillCooldownUntil =
      state.worldTime + playerActiveSkillCooldownDuration;
    transition.restored = true;
    updatePlayerActiveSkillHud();
    renderPlayerPotions();
  }

  if (elapsed < PERSISTENT_SEGMENT_TREE_REWIND_TOTAL_SECONDS) return;
  state.frozen = transition.resumeFrozen;
  persistentSegmentTreeRewindTransition = null;
  overlay.classList.add('hidden');
  overlay.style.setProperty('--rewind-blackout', '0');
  overlay.style.setProperty('--rewind-message-opacity', '0');
  updatePlayerActiveSkillHud();
  renderPlayerPotions();
  if (!state.ended){
    toast(transition.automatic
      ? '死亡回溯完成：已回到约5秒前，技能冷却90秒。'
      : '回溯完成；物品、生命与护盾保留回溯期间达到的最高值，技能冷却90秒。',
    3200);
  }
}
