'use strict';
/* =========================================================
   boss —— 200 名保安后的最终 Boss
   ========================================================= */
const BOSS_HP_MIN = 10, BOSS_HP_MAX = 100, BOSS_HP_DEFAULT = 30;
const BOSS_PUNCH_RANGE = 2.5;
const BOSS_PUNCH_COOLDOWN = 0.22;
const BOSS_MINION_CAP = 8;
const BOSS_LAST_STAND_TRIGGER_HP = 10;
const BOSS_LAST_STAND_DURATION = 30;
const BOSS_LAST_STAND_FADE_OUT_DURATION = 2;
const BOSS_LAST_STAND_FADE_IN_DURATION = 2;
const BOSS_LAST_STAND_ABSORB_DURATION = 2;
const BOSS_LAST_STAND_HIDDEN_DURATION =
  BOSS_LAST_STAND_DURATION -
  BOSS_LAST_STAND_FADE_OUT_DURATION -
  BOSS_LAST_STAND_FADE_IN_DURATION -
  BOSS_LAST_STAND_ABSORB_DURATION;
const BOSS_LAST_STAND_MINION_CAP = 16;
const BOSS_LAST_STAND_SPAWN_RATE_MULTIPLIER = 1.1;
const BOSS_LAST_STAND_SUMMON_MULTIPLIER = 1;
const BOSS_LAST_STAND_ELITE_CHANCE_MULTIPLIER = 1.1;
const BOSS_LAST_STAND_ELITE_CAP_BONUS = 1;
const BOSS_LAST_STAND_BONUS_HEAL_CHANCE = 0.5;
const BOSS_CLONE_MAX_COUNT = 2;
const BOSS_CLONE_PHASE_TWO_COUNT = 1;
const BOSS_CLONE_PHASE_THREE_COUNT = 2;
const BOSS_CLONE_HP = 10;
const BOSS_CLONE_MINION_CAP = 16;
const BOSS_CLONE_SUMMON_MULTIPLIER = 1.5;
const BOSS_CLONE_SPAWN_INTERVAL = 30;
const BOSS_CLONE_FLAG_INTERVAL = 15;
const BOSS_CLONE_CANNON_INTERVAL = 10;
const BOSS_CLONE_POTION_INTERVAL = 15;
const BOSS_CLONE_ABILITY_FLASH_LEAD = 0.8;
const BOSS_CLONE_ARTILLERY_WARNING = 5;
const BOSS_CLONE_ARTILLERY_MAX_TARGETS = 6;
const BOSS_CLONE_ARTILLERY_DAMAGE = 6;
const BOSS_CLONE_ARTILLERY_RADIUS = 1.35;
const BOSS_CLONE_ARTILLERY_MIN_SPACING = 2.8;
const BOSS_CLONE_POTION_DURATION = 7;
const BOSS_CLONE_FLAG_INVULNERABILITY_DURATION = 5;
const BOSS_CLONE_CANNON_AMMO_REWARD = 4;
const BOSS_CLONE_POTION_SPEED_DURATION = 6;
const BOSS_CLONE_ROLES = ['flag', 'cannon', 'potion'];
const BOSS_METRO_COOLDOWN = 20;
const BOSS_METRO_TRACK_COUNT_MAX = 3;
const BOSS_METRO_TRACK_LAY_DURATION = 2.2;
const BOSS_METRO_DEPARTURE_STAGGER = 0.5;
const BOSS_METRO_SPEED = 9;
const BOSS_METRO_CAR_LENGTH = 1.4;
const BOSS_METRO_TRAIN_CAR_COUNT = 3;
const BOSS_METRO_TRAIN_LENGTH =
  BOSS_METRO_CAR_LENGTH * BOSS_METRO_TRAIN_CAR_COUNT;
const BOSS_METRO_TRAIN_WIDTH = 0.76;
const BOSS_FLAGGER_SHIELD_RADIUS = 7.4;
const BOSS_FLAGGER_SLOWED_SHIELD_RADIUS = 4;
const BOSS_RAPID_DAMAGE_WINDOW = 2.5;
const BOSS_RAPID_DAMAGE_POINTS = 9;
const BOSS_INVULNERABLE_DURATION = 4;
const BOSS_ZONE_DAMAGE_GRACE = 1;
const BOSS_ZONE_DAMAGE_INTERVAL = 1;
const BOSS_ZONE_PLAYER_SPEED_MULTIPLIER = 0.85;
const BOSS_DESK_WARNING = 1.5;
const BOSS_DESK_SPEED = 3.2;
const BOSS_DESK_HOLD = 7;
const BOSS_STAGE_HP_MULTIPLIERS = [1, 1.5, 2];
const BOSS_CHARGE_WARNING = 2;
const BOSS_CHARGE_SPEED = 18;
const BOSS_CHARGE_HIT_RANGE = 0.85;
const BOSS_CHARGE_DAMAGE = 2;
const BOSS_TERRAIN_WARNING = 1.2;
const BOSS_TERRAIN_JUMP_DURATION = 1.2;
const BOSS_TERRAIN_JUMP_HEIGHT = 1.35;
const BOSS_TERRAIN_EFFECT_RADIUS = 2;
const BOSS_TERRAIN_HEIGHT_STEP = 0.9;
const BOSS_TERRAIN_MAX_HEIGHT = 1.8;
const BOSS_TERRAIN_BLOCK_HEIGHT = 0.9;
const BOSS_BLIND_ZONE_RADIUS = 0.62;
const BOSS_BLIND_ZONE_COLUMN_HEIGHT = 2.4;
const BOSS_BLIND_ZONE_HIGHLIGHT = 3;
const BOSS_BLIND_DURATION = 5;
const BOSS_BLIND_FADE_DURATION = 0.22;
const BOSS_BLIND_REFRESH_INTERVAL = 60;
const BOSS_SHIELD_DROP_CHANCE = 0.25;
const BOSS_SHIELD_PITY_KILLS = 5;
const BOSS_SHIELD_MAX = 10;
const BOSS_MELEE_SPEED = 0.8;
const BOSS_MELEE_RANGE = 1.65;
const BOSS_MELEE_WINDUP = 1;
const BOSS_MELEE_COOLDOWN = 1.4;
const BOSS_MELEE_DAMAGE = 3;
const BOSS_FLAGGER_SPAWN_COOLDOWN = 5;
const BOSS_BLUEBIRD_ORBIT_HEIGHT = 3.9;
const BOSS_BLUEBIRD_ORBIT_RADIUS_X = 3.8;
const BOSS_BLUEBIRD_ORBIT_RADIUS_Z = 3.1;
const BOSS_BLUEBIRD_INITIAL_FLOCK_SIZE = 3;
const BOSS_BLUEBIRD_HP = 3;
const BOSS_BLUEBIRD_HIT_INTERVAL = 0.2;
const BOSS_BLUEBIRD_PUNCH_VERTICAL_REACH = 1.5;
const BOSS_BLUEBIRD_PUNCH_CONTACT_RANGE = 0.65;
const BOSS_BLUEBIRD_ATTACK_INTERVAL = 9;
const BOSS_BLUEBIRD_INITIAL_DELAY = 3.5;
const BOSS_BLUEBIRD_ATTACK_STAGGER = 0.68;
const BOSS_BLUEBIRD_WAVE_COOLDOWN = 30;
const BOSS_BLUEBIRD_FLOCK_TIMEOUT = 60;
const BOSS_BLUEBIRD_DEATH_DURATION = 1.2;
const BOSS_BLUEBIRD_EMERGE_DURATION = 1.2;
const BOSS_BLUEBIRD_EMERGE_STAGGER = 0.16;
const BOSS_TERRAIN_RESTORE_DURATION = 1.6;
const BOSS_INTRO_BLACK_DURATION = 0.8;
const BOSS_INTRO_FADE_DURATION = 1.2;
const BOSS_DEATH_SHATTER_DURATION = 0.45;
const BOSS_BLUEBIRD_WARNING = 1.05;
const BOSS_BLUEBIRD_DIVE_DURATION = 0.78;
const BOSS_BLUEBIRD_RECOVERY_DURATION = 1.1;
const BOSS_BLUEBIRD_DAMAGE = 2;
const BOSS_BLUEBIRD_PLAYER_LEAD = 0.32;
const BOSS_TERRAIN_AUTO_RESTORE_DELAY = 45;
const BOSS_TERRAIN_RENDER_EPSILON = 0.01;

const BOSS_DIFFICULTIES = {
  easy:   { summonEvery: 18, summonCount: 2, zoneEvery: 22, zoneDuration: 4, zoneSize: 1.8, deskEvery: 28, chargeEvery: 18, terrainEvery: 34 },
  normal: { summonEvery: 12, summonCount: 3, zoneEvery: 15, zoneDuration: 6, zoneSize: 2.4, deskEvery: 22, chargeEvery: 14, terrainEvery: 26 },
  hard:   { summonEvery: 8, summonCount: 4, zoneEvery: 10, zoneDuration: 8, zoneSize: 3.0, deskEvery: 16, chargeEvery: 11, terrainEvery: 19 }
};

let bossHealthSetting = BOSS_HP_DEFAULT;
let bossDifficulty = 'normal';
let finalBoss = null;
let finalBossHp = 0;
let finalBossLastHitAt = -Infinity;
let finalBossLastDamageRealTime = -Infinity;
let finalBossLastPunchRealTime = -Infinity;
let bossRecentHits = [];

function isFinalBossCollisionActive(){
  return !!(state.bossActive && finalBoss && finalBoss.userData.alive &&
    finalBoss.visible);
}
let bossInvulnerableUntil = 0;
let bossSummonIn = 0;
let bossZoneIn = 0;
let bossZones = [];
let bossZoneDamageIn = BOSS_ZONE_DAMAGE_GRACE;
let bossDeskIn = 0;
let bossDeskMotion = null;
let bossBattleTime = 0;
let bossPhase = 1;
let bossChargeIn = 0;
let bossChargeMotion = null;
let bossTerrainIn = Infinity;
let bossTerrainMotion = null;
let bossTerrainSlamCount = 0;
let bossTerrainRenderMesh = null;
let bossTerrainRestoreAll = false;
const bossTerrainRenderTransform = new THREE.Object3D();
const bossTerrainRenderColor = new THREE.Color();
let bossBlindZones = [];
let bossBlindTime = 0;
let bossBlindFadeOutTime = 0;
let bossBlindHighlightIn = 0;
let bossBlindRefreshIn = 0;
let bossBlindContacts = new Set();
let bossFlaggerSpawnCooldown = 0;
let bossBluebirds = [];
let bossBluebirdSpawnIn = Infinity;
let bossBluebirdFlockSize = BOSS_BLUEBIRD_INITIAL_FLOCK_SIZE;
let bossBluebirdFlockElapsed = 0;
let bossSummonsStarted = false;
let bossShieldPityKills = 0;
let bossMelee = null;
let bossMeleeCooldown = 0;
let bossSpeedBoostUntil = 0;
let bossWanderTarget = null;
let bossWanderUntil = 0;
let bossAggroAfterRewind = false;
let bossLastStandUsed = false;
let bossLastStandPhase = 'inactive';
let bossLastStandTime = 0;
let bossLastStandSpawnIn = 0;
let bossLastStandAbsorbedCount = 0;
let bossLastStandHealing = 0;
let bossLastStandMaterials = null;
const bossClones = [];
const bossCloneArtilleryTargets = [];
const bossCloneArtilleryShells = [];
const bossCloneHudRows = new Map();
let bossCloneRoleCursor = 0;
let bossCloneSpawnIn = Infinity;
let bossMetroCooldown = Infinity;
let bossMetroMotion = null;
let bossIntroRemaining = 0;
let bossIntroToastPending = false;
let pvpAmbientBossSkillCycleActive = false;
let pvpAmbientCloneSkillAt = 0;
let pvpAmbientCloneSkillIndex = 0;

function isBossSkillModeActive(){
  return state.bossActive ||
    (pvpAmbientBossSkillCycleActive &&
      typeof isPvpGameActive === 'function' && isPvpGameActive());
}
let bossDeathAnimation = null;
let bossPostDeathShakeActive = false;
let bossPostDeathShakeTime = 0;
const BOSS_DUST_PARTICLE_CAP = 72;
const BOSS_DUST_EMIT_RATE = 12;
const BOSS_DUST_GRAVITY = 1.4;
const bossDustParticles = Array.from(
  { length: BOSS_DUST_PARTICLE_CAP },
  () => ({
    active: false, x: 0, y: -100, z: 0,
    vx: 0, vy: 0, vz: 0, age: 0, life: 0, size: 0
  })
);
let bossDustPoints = null;
let bossDustPositions = null;
let bossDustSizes = null;
let bossDustOpacities = null;
let bossDustSpawnAccumulator = 0;

function bossTerrainCellColor(height){
  return height >= 1.8 ? 0x5b463e
    : height >= 0.9 ? 0x6a5142 : 0x887052;
}

function markBossTerrainRendererForUpdate(){
  if (!bossTerrainRenderMesh) return;
  bossTerrainRenderMesh.instanceMatrix.needsUpdate = true;
  if (bossTerrainRenderMesh.instanceColor){
    bossTerrainRenderMesh.instanceColor.needsUpdate = true;
  }
}

function updateBossTerrainRenderCell(index, height, markForUpdate = true){
  if (!bossTerrainRenderMesh){
    bossTerrainRenderMesh = new THREE.InstancedMesh(
      getBoxGeo(TERRAIN_CELL_SIZE - 0.02, 1, TERRAIN_CELL_SIZE - 0.02),
      mat(0xffffff, { roughness: 0.96 }),
      TERRAIN_GRID_COLUMNS * TERRAIN_GRID_ROWS
    );
    bossTerrainRenderMesh.frustumCulled = false;
    scene.add(bossTerrainRenderMesh);
    for (let cellIndex = 0;
         cellIndex < TERRAIN_GRID_COLUMNS * TERRAIN_GRID_ROWS;
         cellIndex++){
      bossTerrainRenderTransform.position.set(0, -1000, 0);
      bossTerrainRenderTransform.scale.set(1, 1, 1);
      bossTerrainRenderTransform.updateMatrix();
      bossTerrainRenderMesh.setMatrixAt(
        cellIndex, bossTerrainRenderTransform.matrix
      );
      bossTerrainRenderMesh.setColorAt(cellIndex, bossTerrainRenderColor.setHex(
        bossTerrainCellColor(0)
      ));
    }
  }
  const column = index % TERRAIN_GRID_COLUMNS;
  const row = Math.floor(index / TERRAIN_GRID_COLUMNS);
  const center = terrainCellCenter(column, row);
  const visibleHeight = Math.max(0, height);
  if (visibleHeight <= BOSS_TERRAIN_RENDER_EPSILON){
    bossTerrainRenderTransform.position.set(center.x, -1000, center.z);
    bossTerrainRenderTransform.scale.set(1, 1, 1);
  } else {
    bossTerrainRenderTransform.position.set(
      center.x, visibleHeight / 2, center.z
    );
    bossTerrainRenderTransform.scale.set(1, visibleHeight, 1);
  }
  bossTerrainRenderTransform.updateMatrix();
  bossTerrainRenderMesh.setMatrixAt(
    index, bossTerrainRenderTransform.matrix
  );
  bossTerrainRenderMesh.setColorAt(
    index, bossTerrainRenderColor.setHex(bossTerrainCellColor(height))
  );
  if (markForUpdate) markBossTerrainRendererForUpdate();
}

function syncBossTerrainRenderer(){
  terrainPatchByCell.fill(null);
  for (const patch of terrainPatches){
    terrainPatchByCell[patch.index] = patch;
  }
  if (!bossTerrainRenderMesh) return;
  for (let index = 0; index < terrainCellHeights.length; index++){
    updateBossTerrainRenderCell(index, terrainCellHeights[index], false);
  }
  markBossTerrainRendererForUpdate();
}

function tryGrantBossShield(guaranteedByRand = false){
  const shieldLimit = Math.min(BOSS_SHIELD_MAX, state.hpMax);
  const pvpActive = typeof isPvpGameActive === 'function' &&
    isPvpGameActive();
  if ((!pvpActive && (!state.bossActive || !bossSummonsStarted)) ||
      state.shields >= shieldLimit) return;
  bossShieldPityKills++;
  const guaranteed = guaranteedByRand ||
    bossShieldPityKills >= BOSS_SHIELD_PITY_KILLS;
  if (!guaranteed && Math.random() >= BOSS_SHIELD_DROP_CHANCE) return;
  bossShieldPityKills = 0;
  state.shields++;
  renderHp();
  if (pvpActive && pvpSession.role === 'host'){
    pvpSend({ type: 'loot', item: 'shield' });
  }
  const message = guaranteedByRand ? 'rand() 生效！' : guaranteed ? '保底触发！' : '';
  toast(`${message}保安掉落了银盾！获得 1 盾（${state.shields}/${shieldLimit}）`, 2200);
}

function bossStageHp(phase){
  return Math.round(bossHealthSetting * BOSS_STAGE_HP_MULTIPLIERS[phase - 1]);
}

function bossTotalHp(){
  return bossStageHp(1) + bossStageHp(2) + bossStageHp(3);
}

function getBossPhase(hp = finalBossHp){
  if (hp > bossStageHp(2) + bossStageHp(3)) return 1;
  if (hp > bossStageHp(3)) return 2;
  return 3;
}

function getBossPhaseConfig(){
  const difficulty = BOSS_DIFFICULTIES[bossDifficulty];
  const intensity = bossPhase === 1 ? 1 : bossPhase === 2 ? 0.8 : 0.65;
  return {
    summonEvery: difficulty.summonEvery * intensity,
    summonCount: difficulty.summonCount + (bossPhase - 1) * 2,
    zoneEvery: difficulty.zoneEvery * intensity,
    zoneDuration: difficulty.zoneDuration + bossPhase - 1,
    zoneSize: difficulty.zoneSize + (bossPhase - 1) * 0.35,
    deskEvery: difficulty.deskEvery * intensity,
    chargeEvery: difficulty.chargeEvery,
    terrainEvery: difficulty.terrainEvery * intensity
  };
}

function syncBossPhase(previousPhase){
  bossPhase = Math.max(previousPhase, getBossPhase());
  if (bossPhase === previousPhase) return;
  const config = getBossPhaseConfig();
  bossSummonIn = Math.min(bossSummonIn, config.summonEvery);
  if (bossPhase >= 2 && previousPhase < 2){
    bossCloneSpawnIn = BOSS_CLONE_SPAWN_INTERVAL;
    bossMetroCooldown = BOSS_METRO_COOLDOWN;
    bossZoneIn = Math.min(bossZoneIn || config.zoneEvery, config.zoneEvery);
    bossDeskIn = Math.min(bossDeskIn || config.deskEvery, config.deskEvery);
    bossTerrainIn = bossTerrainSkillEnabled
      ? Math.min(
        bossTerrainIn || config.terrainEvery * 0.5,
        config.terrainEvery * 0.5
      )
      : Infinity;
    if (bossChargeMotion) clearBossCharge();
    bossChargeIn = Infinity;
    toast('最终守卫进入第二阶段！攻势变得更加猛烈，注意周围环境。', 4300);
  }
  if (bossPhase >= 3 && previousPhase < 3){
    bossCloneSpawnIn = BOSS_CLONE_SPAWN_INTERVAL;
    startBossBlind();
    startBossBluebird();
    toast('最终守卫进入第三阶段！场面将更加危险，保持移动。', 3600);
  }
  renderBossHud();
}

function disposeBossChargeLine(){
  if (!bossChargeMotion || !bossChargeMotion.line) return;
  scene.remove(bossChargeMotion.line);
  for (const child of bossChargeMotion.line.children){
    child.geometry.dispose();
    child.material.dispose();
  }
}

function clearBossCharge(){
  disposeBossChargeLine();
  bossChargeMotion = null;
}

function disposeBossBlindZone(zone){
  scene.remove(zone.group);
  for (const child of zone.group.children){
    child.geometry.dispose();
    if (Array.isArray(child.material)){
      for (const material of child.material) material.dispose();
    } else {
      child.material.dispose();
    }
  }
}

function clearBossBlind(){
  bossIntroRemaining = 0;
  bossIntroToastPending = false;
  for (const zone of bossBlindZones) disposeBossBlindZone(zone);
  bossBlindZones = [];
  bossBlindContacts.clear();
  bossBlindTime = 0;
  bossBlindFadeOutTime = 0;
  bossBlindHighlightIn = 0;
  bossBlindRefreshIn = 0;
  const overlay = $('bossBlindOverlay');
  if (overlay){
    overlay.classList.add('hidden');
    overlay.style.opacity = '';
  }
  const message = $('bossBlindMessage');
  if (message) message.textContent = '视野被致盲';
  document.body.classList.remove('boss-blinded');
}

function isBossIntroActive(){
  return bossIntroRemaining > 0;
}

function startBossIntro(){
  bossIntroRemaining = BOSS_INTRO_BLACK_DURATION + BOSS_INTRO_FADE_DURATION;
  bossIntroToastPending = true;
  const overlay = $('bossBlindOverlay');
  if (!overlay) return;
  overlay.classList.remove('hidden');
  overlay.style.opacity = '1';
  document.body.classList.remove('boss-blinded');
  const message = $('bossBlindMessage');
  if (message){
    message.textContent = '恍惚间，最终守卫现身！';
    message.classList.remove('hidden');
  }
  const timer = $('bossBlindTimer');
  if (timer) timer.classList.add('hidden');
}

function updateBossIntro(dt){
  if (bossIntroRemaining <= 0) return false;
  bossIntroRemaining = Math.max(0, bossIntroRemaining - dt);
  const elapsed = BOSS_INTRO_BLACK_DURATION +
    BOSS_INTRO_FADE_DURATION - bossIntroRemaining;
  const fadeProgress = clamp(
    (elapsed - BOSS_INTRO_BLACK_DURATION) / BOSS_INTRO_FADE_DURATION,
    0, 1
  );
  const overlay = $('bossBlindOverlay');
  if (overlay) overlay.style.opacity = String(1 - fadeProgress);
  if (bossIntroRemaining > 0) return true;

  if (overlay){
    overlay.classList.add('hidden');
    overlay.style.opacity = '';
  }
  const message = $('bossBlindMessage');
  if (message) message.textContent = '视野被致盲';
  renderBossBlind();
  if (bossIntroToastPending){
    bossIntroToastPending = false;
    toast('Boss 战中长按 Shift 疾跑，每秒消耗 1 格体力。', 4000);
  }
  return false;
}

function createBossBlindZonePosition(existing){
  for (let attempt = 0; attempt < 100; attempt++){
    const x = -6.7 + Math.random() * 13.4;
    const z = -5.7 + Math.random() * 11.4;
    if (Math.hypot(x - state.pos.x, z - state.pos.z) < 1.5 ||
        collides(x, z, BOSS_BLIND_ZONE_RADIUS)) continue;
    if (existing.some(zone =>
      Math.hypot(x - zone.x, z - zone.z) < BOSS_BLIND_ZONE_RADIUS * 2 + 0.25)) continue;
    return { x, z };
  }
  return null;
}

function refreshBossBlindZones(count){
  const zones = [];
  for (let index = 0; index < count; index++){
    const position = createBossBlindZonePosition(zones);
    if (!position) break;
    const group = new THREE.Group();
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(BOSS_BLIND_ZONE_RADIUS, 28),
      new THREE.MeshBasicMaterial({
        color: 0xc02fff, transparent: true, opacity: 0.68,
        depthWrite: false, side: THREE.DoubleSide
      })
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.035;
    group.add(disc);

    const outline = new THREE.Mesh(
      new THREE.RingGeometry(BOSS_BLIND_ZONE_RADIUS * 0.82, BOSS_BLIND_ZONE_RADIUS, 28),
      new THREE.MeshBasicMaterial({
        color: 0xffe8ff, transparent: true, opacity: 1,
        depthWrite: false, side: THREE.DoubleSide
      })
    );
    outline.rotation.x = -Math.PI / 2;
    outline.position.y = 0.045;
    group.add(outline);

    const column = new THREE.Mesh(
      new THREE.CylinderGeometry(
        BOSS_BLIND_ZONE_RADIUS, BOSS_BLIND_ZONE_RADIUS,
        BOSS_BLIND_ZONE_COLUMN_HEIGHT, 28, 1, true
      ),
      new THREE.MeshBasicMaterial({
        color: 0xc02fff, transparent: true, opacity: 0.2,
        depthWrite: false, side: THREE.DoubleSide
      })
    );
    column.position.y = BOSS_BLIND_ZONE_COLUMN_HEIGHT / 2;
    group.add(column);

    group.position.set(
      position.x, terrainHeightAt(position.x, position.z), position.z
    );
    scene.add(group);
    zones.push({ ...position, group });
  }

  for (const zone of bossBlindZones) disposeBossBlindZone(zone);
  bossBlindZones = zones;
  bossBlindContacts.clear();
  bossBlindHighlightIn = BOSS_BLIND_ZONE_HIGHLIGHT;
  for (const zone of bossBlindZones) zone.group.visible = true;
}

function startBossBlind(){
  clearBossBlind();
  refreshBossBlindZones(3);
  bossBlindRefreshIn = BOSS_BLIND_REFRESH_INTERVAL;
  toast(`致盲区域出现！${bossBlindZones.length} 个圆形区域高亮 ${BOSS_BLIND_ZONE_HIGHLIGHT} 秒，踩中会失明 ${BOSS_BLIND_DURATION} 秒，触发后区域消失。`, 4200);
}

function getBossBlindOverlayOpacity(blindTime = bossBlindTime,
                                   fadeOutTime = bossBlindFadeOutTime){
  if (blindTime > 0){
    return clamp(Math.min(
      (BOSS_BLIND_DURATION - blindTime) / BOSS_BLIND_FADE_DURATION,
      blindTime / BOSS_BLIND_FADE_DURATION
    ), 0, 1);
  }
  return clamp(fadeOutTime / BOSS_BLIND_FADE_DURATION, 0, 1);
}

function renderBossBlind(blindTime = bossBlindTime,
                         fadeOutTime = bossBlindFadeOutTime,
                         opacity = getBossBlindOverlayOpacity(blindTime, fadeOutTime)){
  const overlay = $('bossBlindOverlay');
  if (!overlay) return;
  const active = blindTime > 0 && isBossSkillModeActive() && !state.ended;
  const visible = (active || fadeOutTime > 0) &&
    isBossSkillModeActive() && !state.ended;
  overlay.classList.toggle('hidden', !visible);
  overlay.style.opacity = visible ? String(opacity) : '';
  document.body.classList.toggle('boss-blinded', visible);
  const timer = $('bossBlindTimer');
  if (timer) timer.textContent = `${Math.max(0, blindTime).toFixed(1)} 秒后恢复`;
  const message = $('bossBlindMessage');
  if (message) message.classList.toggle('hidden', !bossBlindPromptEnabled);
  if (timer) timer.classList.toggle('hidden', !bossBlindPromptEnabled);
}

function advanceBossBlindTimers(dt){
  if (bossPhase < 3 || dt <= 0) return false;
  let changed = false;
  if (bossBlindTime > 0){
    bossBlindTime = Math.max(0, bossBlindTime - dt);
    changed = true;
    if (bossBlindTime === 0){
      bossBlindFadeOutTime = BOSS_BLIND_FADE_DURATION;
      toast('视野恢复了。', 1600);
    }
  } else if (bossBlindFadeOutTime > 0){
    bossBlindFadeOutTime = Math.max(0, bossBlindFadeOutTime - dt);
    changed = true;
  }

  if (bossBlindHighlightIn > 0){
    bossBlindHighlightIn = Math.max(0, bossBlindHighlightIn - dt);
    changed = true;
    if (bossBlindHighlightIn === 0){
      for (const zone of bossBlindZones) zone.group.visible = false;
    }
  }
  return changed;
}

function advanceBossTimersDuringPlayerTimeStop(dt){
  if (!state.bossActive || dt <= 0) return;
  let hudChanged = false;
  if (bossInvulnerableUntil > state.worldTime){
    bossInvulnerableUntil = Math.max(
      state.worldTime, bossInvulnerableUntil - dt
    );
    hudChanged = true;
  }
  if (advanceBossBlindTimers(dt)){
    renderBossBlind();
    hudChanged = true;
  }
  if (hudChanged) renderBossHud();
}

function updateBossBlind(dt, cooldownDt = dt){
  if (bossPhase < 3) return;
  advanceBossBlindTimers(dt);

  bossBlindRefreshIn -= cooldownDt;
  if (bossBlindRefreshIn <= 0){
    refreshBossBlindZones(bossBlindZones.length + 1);
    bossBlindRefreshIn = BOSS_BLIND_REFRESH_INTERVAL;
    toast(`致盲区域已重新布置，共 ${bossBlindZones.length} 处，高亮 ${BOSS_BLIND_ZONE_HIGHLIGHT} 秒！`, 2800);
  }

  const contacts = new Set();
  const consumedZones = new Set();
  if (bossBlindHighlightIn === 0){
    for (const zone of bossBlindZones){
      const inside = Math.hypot(state.pos.x - zone.x, state.pos.z - zone.z) <= BOSS_BLIND_ZONE_RADIUS;
      if (!inside) continue;
      if (bossBlindContacts.has(zone)){
        contacts.add(zone);
        continue;
      }
      consumedZones.add(zone);
      if (bossBlindTime > 0) continue;
      bossBlindTime = BOSS_BLIND_DURATION;
      bossBlindFadeOutTime = 0;
      toast(`踩中致盲区域！视野将被遮蔽 ${BOSS_BLIND_DURATION} 秒，该区域已消失。`, 2400);
    }
  }
  if (consumedZones.size){
    for (const zone of consumedZones){
      // Rewind snapshots retain these objects and must be able to restore them.
      scene.remove(zone.group);
    }
    bossBlindZones = bossBlindZones.filter(zone => !consumedZones.has(zone));
  }
  bossBlindContacts = contacts;
  renderBossBlind();
}

function createBossBluebird(slot, orbitSeed){
  const targetRole = isPvpGameActive()
    ? (slot % 2 === 0 ? 'host' : 'guest') : 'player';
  const lastTargetPosition = state.pos.clone();
  if (targetRole !== 'player' && targetRole !== pvpSession.role &&
      pvpSession.remote){
    lastTargetPosition.set(
      pvpSession.remote.x,
      pvpSession.remote.y - 1.65,
      pvpSession.remote.z
    );
  }
  const group = new THREE.Group();
  const blue = new THREE.MeshStandardMaterial({
    color: 0x1678c8, emissive: 0x06345f, emissiveIntensity: 0.35,
    metalness: 0.18, roughness: 0.32
  });
  const deepBlue = new THREE.MeshStandardMaterial({
    color: 0x12375f, emissive: 0x06182b, roughness: 0.38
  });
  const cyan = new THREE.MeshStandardMaterial({
    color: 0x42d8ed, emissive: 0x087b9a, emissiveIntensity: 0.3,
    metalness: 0.12, roughness: 0.3
  });
  const pale = new THREE.MeshStandardMaterial({
    color: 0xb9f5ff, emissive: 0x277b94, emissiveIntensity: 0.18,
    roughness: 0.42
  });
  const gold = new THREE.MeshStandardMaterial({
    color: 0xffc247, emissive: 0x8c4a0b, emissiveIntensity: 0.22,
    metalness: 0.35, roughness: 0.3
  });
  const eyeWhite = new THREE.MeshStandardMaterial({
    color: 0xffffff, emissive: 0x8acbff, emissiveIntensity: 0.18,
    roughness: 0.2
  });
  const eyeDark = new THREE.MeshStandardMaterial({
    color: 0x07121f, roughness: 0.15
  });
  const addSphere = (parent, material, position, scale) => {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 20, 14), material
    );
    mesh.position.copy(position);
    mesh.scale.copy(scale);
    parent.add(mesh);
    return mesh;
  };
  const addFeather = (parent, material, base, direction, length, width) => {
    const axis = direction.clone().normalize();
    const mesh = new THREE.Mesh(
      new THREE.ConeGeometry(width, length, 8), material
    );
    mesh.position.copy(base).addScaledVector(axis, length * 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis);
    parent.add(mesh);
    return mesh;
  };

  const body = addSphere(
    group, blue, new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.34, 0.36, 0.76)
  );
  const head = addSphere(
    group, cyan, new THREE.Vector3(0, 0.31, 0.54),
    new THREE.Vector3(0.25, 0.24, 0.28)
  );

  for (const side of [-1, 1]){
    addSphere(
      group, gold, new THREE.Vector3(side * 0.145, 0.34, 0.735),
      new THREE.Vector3(0.095, 0.105, 0.055)
    );
    addSphere(
      group, eyeWhite, new THREE.Vector3(side * 0.145, 0.34, 0.773),
      new THREE.Vector3(0.069, 0.077, 0.043)
    );
    addSphere(
      group, eyeDark, new THREE.Vector3(side * 0.145, 0.34, 0.809),
      new THREE.Vector3(0.036, 0.044, 0.025)
    );
    addSphere(
      group, eyeWhite, new THREE.Vector3(side * 0.133, 0.36, 0.829),
      new THREE.Vector3(0.014, 0.016, 0.01)
    );
  }

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.32, 7), gold);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.24, 0.86);
  group.add(beak);
  for (const crest of [
    { x: -0.1, z: 0.43, tilt: -0.32, color: pale },
    { x: 0, z: 0.39, tilt: 0, color: gold },
    { x: 0.1, z: 0.43, tilt: 0.32, color: cyan }
  ]){
    const feather = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.34, 7), crest.color);
    feather.position.set(crest.x, 0.53, crest.z);
    feather.rotation.z = crest.tilt;
    group.add(feather);
  }

  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.quadraticCurveTo(0.25, -0.12, 0.52, -0.04);
  wingShape.lineTo(1.23, 0.22);
  wingShape.lineTo(1.12, 0.34);
  wingShape.lineTo(1.07, 0.55);
  wingShape.lineTo(0.94, 0.39);
  wingShape.lineTo(0.84, 0.66);
  wingShape.lineTo(0.73, 0.45);
  wingShape.lineTo(0.61, 0.68);
  wingShape.lineTo(0.51, 0.42);
  wingShape.lineTo(0.37, 0.58);
  wingShape.lineTo(0.31, 0.27);
  wingShape.quadraticCurveTo(0.12, 0.22, 0, 0);
  const wingGeometry = new THREE.ShapeGeometry(wingShape, 2);
  const wingSurface = new THREE.MeshStandardMaterial({
    color: 0x218bd2, emissive: 0x0a3b69, emissiveIntensity: 0.25,
    metalness: 0.12, roughness: 0.36, side: THREE.DoubleSide
  });
  const wingAccent = new THREE.MeshStandardMaterial({
    color: 0x6beaff, emissive: 0x14799b, emissiveIntensity: 0.2,
    roughness: 0.34
  });
  const wings = [];
  for (const side of [-1, 1]){
    const wing = new THREE.Group();
    wing.position.set(side * 0.24, 0.13, -0.02);
    wing.scale.x = side;
    const surface = new THREE.Mesh(wingGeometry, wingSurface);
    surface.rotation.x = -Math.PI / 2;
    wing.add(surface);
    for (let i = 0; i < 4; i++){
      const base = new THREE.Vector3(0.36 + i * 0.12, 0.025, -0.08);
      const direction = new THREE.Vector3(0.65 + i * 0.08, 0, -0.76);
      addFeather(wing, i % 2 ? cyan : wingAccent, base, direction,
        0.67 - i * 0.035, 0.085);
    }
    group.add(wing);
    wings.push(wing);
  }

  const tail = new THREE.Group();
  tail.position.set(0, -0.04, -0.56);
  for (let i = -1; i <= 1; i++){
    addFeather(
      tail, i === 0 ? cyan : deepBlue,
      new THREE.Vector3(i * 0.1, 0, 0),
      new THREE.Vector3(i * 0.22, 0.1, -1),
      i === 0 ? 0.72 : 0.62, 0.105
    );
  }
  group.add(tail);

  const legs = new THREE.Group();
  for (const side of [-1, 1]){
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.035, 0.2, 8), gold
    );
    leg.position.set(side * 0.14, -0.37, 0.02);
    legs.add(leg);
    for (let toe = -1; toe <= 1; toe++){
      const claw = new THREE.Mesh(
        new THREE.ConeGeometry(0.035, 0.18, 6), gold
      );
      claw.rotation.x = Math.PI / 2;
      claw.position.set(side * 0.14 + toe * 0.045, -0.47, 0.13);
      legs.add(claw);
    }
  }
  group.add(legs);

  const bird = {
    group, wings, tail, body, head, bodyMaterial: blue,
    hitbox: new THREE.Box3(),
    phase: 'emerge',
    phaseTime: BOSS_BLUEBIRD_EMERGE_DURATION,
    emergeDelay: slot * BOSS_BLUEBIRD_EMERGE_STAGGER,
    emergeStart: new THREE.Vector3(),
    emergeTarget: new THREE.Vector3(),
    angle: orbitSeed + slot * Math.PI * 2 / bossBluebirdFlockSize,
    orbitSlot: slot, attackCooldown: BOSS_BLUEBIRD_INITIAL_DELAY +
      slot * BOSS_BLUEBIRD_ATTACK_STAGGER,
    attackCount: 0, hp: BOSS_BLUEBIRD_HP, hpMax: BOSS_BLUEBIRD_HP,
    targetRole,
    alive: true, blackHolePulled: false, hitFlashUntil: 0, nextHitAt: 0,
    lastTargetRole: targetRole,
    lastTargetPosition,
    playerVelocity: new THREE.Vector3(),
    target: new THREE.Vector3(), diveStart: new THREE.Vector3(),
    control1: new THREE.Vector3(), control2: new THREE.Vector3(),
    previousPosition: new THREE.Vector3(), recoveryStart: new THREE.Vector3(),
    hit: false
  };
  const orbit = getBossBluebirdOrbitPosition(bird.angle);
  const computerPosition = getBossBluebirdComputerPosition();
  computerPosition.x += (slot % 3 - 1) * 0.055;
  bird.emergeStart.copy(computerPosition);
  bird.emergeTarget.copy(orbit);
  group.position.copy(computerPosition);
  group.scale.setScalar(0.12);
  group.rotation.y = Math.atan2(
    orbit.x - computerPosition.x, orbit.z - computerPosition.z
  );
  scene.add(group);
  createBossBluebirdHealthDisplay(bird);
  updateBossBluebirdHealthDisplayPosition(bird);
  return bird;
}

function getBossBluebirdComputerPosition(){
  const computerDesk = bossMovableDesks[0];
  if (!computerDesk) return new THREE.Vector3(0, 1.26, -3.278);
  computerDesk.updateMatrixWorld(true);
  return computerDesk.localToWorld(new THREE.Vector3(0, 1.26, -0.278));
}

function getBossBluebirdOrbitPosition(angle){
  return new THREE.Vector3(
    Math.sin(angle) * BOSS_BLUEBIRD_ORBIT_RADIUS_X,
    BOSS_BLUEBIRD_ORBIT_HEIGHT + Math.sin(angle * 2.3) * 0.16,
    Math.cos(angle) * BOSS_BLUEBIRD_ORBIT_RADIUS_Z
  );
}

function createBossBluebirdHealthDisplay(bird){
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const context = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  const material = new THREE.SpriteMaterial({
    map: texture, transparent: true, depthTest: false, depthWrite: false
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(1.05, 0.27, 1);
  sprite.renderOrder = 20;
  scene.add(sprite);
  bird.healthDisplay = { canvas, context, texture, material, sprite };
  updateBossBluebirdHealthDisplay(bird);
}

function updateBossBluebirdHealthDisplay(bird){
  const display = bird.healthDisplay;
  if (!display) return;
  const { context, canvas, texture } = display;
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = 'rgba(5, 18, 35, 0.88)';
  context.fillRect(6, 6, 244, 52);
  context.fillStyle = '#d8f8ff';
  context.font = 'bold 22px sans-serif';
  context.textAlign = 'left';
  context.textBaseline = 'middle';
  context.fillText('青鸟', 16, 20);
  context.textAlign = 'right';
  context.fillText(`${bird.hp}/${bird.hpMax}`, 240, 20);
  context.fillStyle = 'rgba(255,255,255,0.2)';
  context.fillRect(16, 34, 224, 12);
  const ratio = Math.max(0, bird.hp / bird.hpMax);
  if (ratio > 0){
    const gradient = context.createLinearGradient(16, 0, 240, 0);
    gradient.addColorStop(0, '#36b8ff');
    gradient.addColorStop(1, '#7bfff0');
    context.fillStyle = gradient;
    context.fillRect(16, 34, 224 * ratio, 12);
  }
  texture.needsUpdate = true;
}

function updateBossBluebirdHealthDisplayPosition(bird){
  if (!bird.healthDisplay) return;
  bird.healthDisplay.sprite.position.set(
    bird.group.position.x, bird.group.position.y + 0.95,
    bird.group.position.z
  );
}

function updateBossBluebirdHitbox(bird){
  bird.group.updateMatrixWorld(true);
  return bird.hitbox.setFromObject(bird.group);
}

function bossBluebirdHorizontalDistance(bird, x, z){
  const bounds = updateBossBluebirdHitbox(bird);
  const nearestX = clamp(x, bounds.min.x, bounds.max.x);
  const nearestZ = clamp(z, bounds.min.z, bounds.max.z);
  return Math.hypot(x - nearestX, z - nearestZ);
}

function disposeBossBluebird(bird){
  if (bird.healthDisplay){
    const display = bird.healthDisplay;
    scene.remove(display.sprite);
    display.texture.dispose();
    display.material.dispose();
    bird.healthDisplay = null;
  }
  const resources = new Set();
  for (const root of [bird.group]){
    if (!root) continue;
    scene.remove(root);
    root.traverse(object => {
      if (object.geometry) resources.add(object.geometry);
      if (Array.isArray(object.material)){
        for (const material of object.material) resources.add(material);
      } else if (object.material){
        resources.add(object.material);
      }
    });
  }
  for (const resource of resources) resource.dispose();
}

function removeBossBluebird(bird){
  disposeBossBluebird(bird);
  bossBluebirds = bossBluebirds.filter(candidate => candidate !== bird);
  if (bossPhase >= 3 && bossBluebirds.length === 0 &&
      bossBluebirdSpawnIn === Infinity){
    bossBluebirdFlockSize++;
    bossBluebirdSpawnIn = BOSS_BLUEBIRD_WAVE_COOLDOWN;
    bossBluebirdFlockElapsed = 0;
    toast(
      `青鸟群被击退！${BOSS_BLUEBIRD_WAVE_COOLDOWN} 秒后将有 ${bossBluebirdFlockSize} 只青鸟从电脑中飞出。`,
      3000
    );
  }
}

function releaseBossBluebirdsFromBlackHole(){
  for (const bird of bossBluebirds){
    if (!bird.blackHolePulled) continue;
    bird.blackHolePulled = false;
    if (!bird.alive || bird.phase === 'death') continue;
    bird.phase = 'recover';
    bird.phaseTime = BOSS_BLUEBIRD_RECOVERY_DURATION;
    bird.recoveryStart.copy(bird.group.position);
    bird.evasiveRecovery = true;
  }
}

function clearBossBluebirds(){
  for (const bird of bossBluebirds.slice()) disposeBossBluebird(bird);
  bossBluebirds.length = 0;
  bossBluebirdSpawnIn = Infinity;
  bossBluebirdFlockElapsed = 0;
}

function startBossBluebird(){
  clearBossBluebirds();
  spawnBossBluebirdFlock(true);
  toast(
    `青鸟群从考场电脑中飞出，共 ${bossBluebirdFlockSize} 只！注意分批俯冲。`,
    3400
  );
}

function spawnBossBluebirdFlock(initialWave = false){
  const orbitSeed = Math.random() * Math.PI * 2;
  for (let slot = 0; slot < bossBluebirdFlockSize; slot++){
    const bird = createBossBluebird(slot, orbitSeed);
    bird.attackCooldown = (initialWave ? BOSS_BLUEBIRD_INITIAL_DELAY : 2.2) +
      slot * BOSS_BLUEBIRD_ATTACK_STAGGER;
    bossBluebirds.push(bird);
  }
  bossBluebirdSpawnIn = Infinity;
  bossBluebirdFlockElapsed = 0;
}

function getBossBluebirdTarget(bird){
  if (!isPvpGameActive() || bird.targetRole === 'player'){
    return {
      role: 'player',
      x: state.pos.x,
      feetY: playerFeetHeight(),
      z: state.pos.z,
      isRemote: false
    };
  }
  if (bird.targetRole === pvpSession.role){
    return {
      role: bird.targetRole,
      x: state.pos.x,
      feetY: playerFeetHeight(),
      z: state.pos.z,
      isRemote: false
    };
  }
  const remote = pvpSession.remote;
  if (!remote || remote.hp <= 0 ||
      performance.now() - remote.updatedAt > 1200){
    return null;
  }
  return {
    role: bird.targetRole,
    x: remote.x,
    feetY: Math.max(0, remote.y - 1.65),
    z: remote.z,
    isRemote: true
  };
}

function aimBossBluebirdAtPlayer(bird, target = getBossBluebirdTarget(bird)){
  if (!target) return;
  const lead = BOSS_BLUEBIRD_PLAYER_LEAD;
  const angle = bird.angle + bird.orbitSlot * 0.9 + bird.attackCount * 1.17;
  bird.target.set(
    clamp(target.x + bird.playerVelocity.x * lead +
      Math.cos(angle) * 0.34, -7, 7),
    target.feetY + 0.86,
    clamp(target.z + bird.playerVelocity.z * lead +
      Math.sin(angle) * 0.34, -6, 6)
  );
  bird.group.rotation.y = Math.atan2(
    bird.target.x - bird.group.position.x,
    bird.target.z - bird.group.position.z
  );
}

function beginBossBluebirdDive(bird){
  bird.phase = 'dive';
  bird.phaseTime = BOSS_BLUEBIRD_DIVE_DURATION;
  bird.hit = false;
  bird.diveStart.copy(bird.group.position);
  bird.control1.copy(bird.diveStart).add(new THREE.Vector3(0, -0.65, 0));
  bird.control2.copy(bird.target).add(new THREE.Vector3(0, 1.9, 0));
}

function beginBossBluebirdRecovery(bird, evasive = false){
  bird.phase = 'recover';
  bird.phaseTime = BOSS_BLUEBIRD_RECOVERY_DURATION;
  bird.recoveryStart.copy(bird.group.position);
  bird.evasiveRecovery = evasive;
}

function bossBluebirdDiveHitsPlayer(from, to, target){
  const playerX = target.x;
  const playerY = target.feetY + 0.85;
  const playerZ = target.z;
  const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z;
  const lengthSq = dx * dx + dy * dy + dz * dz;
  const along = lengthSq > 0
    ? clamp(
      ((playerX - from.x) * dx + (playerY - from.y) * dy +
       (playerZ - from.z) * dz) / lengthSq,
      0, 1
    )
    : 0;
  const nearestX = from.x + dx * along;
  const nearestY = from.y + dy * along;
  const nearestZ = from.z + dz * along;
  return Math.hypot(
    playerX - nearestX, playerY - nearestY, playerZ - nearestZ
  ) <= 0.92;
}

function hitByBossBluebird(targetRole = 'player'){
  if (isPvpGameActive()){
    if (pvpSession.role !== 'host') return;
    if (targetRole === 'guest'){
      pvpSend({
        type: 'guard-hit',
        amount: BOSS_BLUEBIRD_DAMAGE,
        source: 'bluebird'
      });
      return;
    }
    if (targetRole !== 'host') return;
  }
  if (!state.hpVisible) revealHp();
  if (playerInvulnerable(state.worldTime)){
    toast('你及时躲开了青鸟的俯冲！', 1800);
    return;
  }
  state.lastDamageAt = state.worldTime;
  if (!damagePlayer(
    null, state.worldTime,
    `青鸟俯冲命中！受到 ${BOSS_BLUEBIRD_DAMAGE} 格伤害。`,
    BOSS_BLUEBIRD_DAMAGE
  )){
    if (isPvpGameActive()){
      pvpEndGame('defeat', '你被青鸟击倒。');
    } else {
      endByGuards();
    }
  }
}

function damageBossBluebird(bird, damage = 1){
  if (!isBossSkillModeActive() || !bird || !bird.alive || damage <= 0) return false;
  if (state.worldTime < bird.nextHitAt) return false;
  bird.nextHitAt = state.worldTime + BOSS_BLUEBIRD_HIT_INTERVAL;
  bird.hp = Math.max(0, bird.hp - damage);
  bird.hitFlashUntil = state.worldTime + 0.18;
  updateBossBluebirdHealthDisplay(bird);
  if (bird.hp === 0){
    bird.alive = false;
    bird.phase = 'death';
    bird.phaseTime = BOSS_BLUEBIRD_DEATH_DURATION;
    if (bird.healthDisplay) bird.healthDisplay.sprite.visible = false;
    toast('青鸟被击败！它的身影正在量子化消散。', 1800);
  } else {
    bird.angle += bird.orbitSlot % 2 ? 1.35 : -1.35;
    beginBossBluebirdRecovery(bird, true);
    toast(`青鸟受击！剩余 ${bird.hp}/${bird.hpMax} 点生命，正在拉高变线！`, 1700);
  }
  return true;
}

function punchBossBluebird(bird){
  if (!state.bossActive || !bird || !bird.alive) return;
  const distance = bossBluebirdHorizontalDistance(
    bird, state.pos.x, state.pos.z
  );
  const verticalGap = bird.group.position.y - playerFeetHeight();
  if (distance > BOSS_BLUEBIRD_PUNCH_CONTACT_RANGE ||
      verticalGap < -0.3 ||
      verticalGap > BOSS_BLUEBIRD_PUNCH_VERTICAL_REACH ||
      !inAttackArc(bird.group.position.x, bird.group.position.z)){
    toast('你没能打中青鸟；站在高处跳起后再尝试。', 1200);
    return;
  }
  if (!damageBossBluebird(bird, 1)) return;
  audio.punch();
  kickView(0.05, (Math.random() - 0.5) * 0.05);
  hitStop = 0.075;
}

function updateBossBluebird(dt, t, playerDetected){
  if (bossPhase < 3) return;
  if (bossBluebirds.length === 0){
    if (playerDetected && Number.isFinite(bossBluebirdSpawnIn)){
      bossBluebirdSpawnIn = Math.max(0, bossBluebirdSpawnIn - dt);
      if (bossBluebirdSpawnIn === 0){
        spawnBossBluebirdFlock();
        toast(
          `${bossBluebirdFlockSize} 只青鸟从考场电脑中飞出！`,
          2600
        );
      }
    }
    return;
  }

  if (dt > 0) bossBluebirdFlockElapsed += dt;
  while (bossBluebirdFlockElapsed >= BOSS_BLUEBIRD_FLOCK_TIMEOUT &&
      bossBluebirds.some(bird => bird.alive)){
    bossBluebirdFlockElapsed -= BOSS_BLUEBIRD_FLOCK_TIMEOUT;
    const slot = bossBluebirdFlockSize;
    bossBluebirdFlockSize++;
    const extraBird = createBossBluebird(
      slot, Math.random() * Math.PI * 2
    );
    extraBird.attackCooldown = 2.2 +
      slot * BOSS_BLUEBIRD_ATTACK_STAGGER;
    bossBluebirds.push(extraBird);
    toast('青鸟群超过 60 秒仍未被歼灭，额外一只青鸟从电脑中飞出！', 3000);
  }

  for (const bird of bossBluebirds.slice()){
    if (bird.phase === 'death'){
      bird.phaseTime -= dt;
      const progress = clamp(
        1 - bird.phaseTime / BOSS_BLUEBIRD_DEATH_DURATION, 0, 1
      );
      const elapsed = BOSS_BLUEBIRD_DEATH_DURATION - bird.phaseTime;
      const flicker = (Math.sin(elapsed * 38) + 1) / 2;
      bird.group.visible = Math.floor(
        elapsed * 12
      ) % 2 === 0;
      bird.group.position.y += dt * (0.45 + progress);
      bird.group.rotation.x += dt * 3.4;
      bird.group.rotation.z += dt * 2.2;
      bird.group.scale.setScalar(1 - progress * 0.82 + flicker * 0.06);
      bird.bodyMaterial.emissive.setRGB(0.35 + flicker * 0.65,
        0.65 + flicker * 0.35, 1);
      bird.bodyMaterial.emissiveIntensity = 0.8 + flicker * 2.8;
      if (bird.phaseTime <= 0) removeBossBluebird(bird);
      continue;
    }

    if (bird.blackHolePulled){
      updateBossBluebirdHealthDisplayPosition(bird);
      continue;
    }

    const target = getBossBluebirdTarget(bird);
    if (!target){
      if (bird.phase === 'warning'){
        bird.phase = 'orbit';
        bird.phaseTime = 0;
        bird.attackCooldown = BOSS_BLUEBIRD_ATTACK_INTERVAL;
      } else if (bird.phase === 'dive'){
        beginBossBluebirdRecovery(bird, true);
      }
      updateBossBluebirdHealthDisplayPosition(bird);
      continue;
    }

    if (dt > 0){
      const inverseDt = Math.min(1 / dt, 30);
      if (bird.lastTargetRole !== target.role){
        bird.playerVelocity.set(0, 0, 0);
        bird.lastTargetPosition.set(target.x, target.feetY, target.z);
        bird.lastTargetRole = target.role;
      } else {
        const velocityX = clamp(
          (target.x - bird.lastTargetPosition.x) * inverseDt, -5, 5
        );
        const velocityZ = clamp(
          (target.z - bird.lastTargetPosition.z) * inverseDt, -5, 5
        );
        const tracking = clamp(dt * 3.2, 0, 1);
        bird.playerVelocity.x +=
          (velocityX - bird.playerVelocity.x) * tracking;
        bird.playerVelocity.z +=
          (velocityZ - bird.playerVelocity.z) * tracking;
        bird.lastTargetPosition.set(target.x, target.feetY, target.z);
      }
    }

    if (bird.phase === 'emerge'){
      bird.emergeDelay = Math.max(0, bird.emergeDelay - dt);
      if (bird.emergeDelay === 0){
        bird.phaseTime = Math.max(0, bird.phaseTime - dt);
        const progress = 1 - bird.phaseTime / BOSS_BLUEBIRD_EMERGE_DURATION;
        const eased = progress * progress * (3 - 2 * progress);
        bird.group.position.lerpVectors(
          bird.emergeStart, bird.emergeTarget, eased
        );
        bird.group.position.y += Math.sin(progress * Math.PI) * 0.45;
        bird.group.scale.setScalar(0.12 + 0.88 * eased);
        bird.group.rotation.y = Math.atan2(
          bird.emergeTarget.x - bird.group.position.x,
          bird.emergeTarget.z - bird.group.position.z
        );
        if (bird.phaseTime <= 0){
          bird.phase = 'orbit';
          bird.group.position.copy(bird.emergeTarget);
          bird.group.scale.setScalar(1);
        }
      }
    } else if (bird.phase === 'orbit'){
      bird.angle += dt * (0.46 + bird.orbitSlot * 0.025);
      const orbitPosition = getBossBluebirdOrbitPosition(bird.angle);
      bird.group.position.copy(orbitPosition);
      const tangentX = Math.cos(bird.angle) * BOSS_BLUEBIRD_ORBIT_RADIUS_X;
      const tangentZ = -Math.sin(bird.angle) * BOSS_BLUEBIRD_ORBIT_RADIUS_Z;
      bird.group.rotation.set(
        0, Math.atan2(tangentX, tangentZ),
        Math.sin(t * 1.2 + bird.orbitSlot) * 0.08, 'YXZ'
      );
      if (bossBluebirdCanDetectTarget(bird, target, playerDetected)){
        bird.attackCooldown = Math.max(0, bird.attackCooldown - dt);
        if (bird.attackCooldown === 0){
          bird.phase = 'warning';
          bird.phaseTime = BOSS_BLUEBIRD_WARNING;
          bird.hit = false;
          bird.attackCount++;
          aimBossBluebirdAtPlayer(bird, target);
          if (!isPvpGameActive()
              ? bird.orbitSlot === 0
              : target.role === pvpSession.role && bird.orbitSlot < 2){
            toast('青鸟正在预判你的移动！及时移动躲避俯冲！', 2200);
          }
        }
      }
    } else if (bird.phase === 'warning'){
      if (!bossBluebirdCanDetectTarget(bird, target, playerDetected)){
        bird.phase = 'orbit';
        bird.phaseTime = 0;
        bird.attackCooldown = BOSS_BLUEBIRD_ATTACK_INTERVAL;
      } else {
        if (bird.phaseTime > BOSS_BLUEBIRD_WARNING * 0.48){
          aimBossBluebirdAtPlayer(bird, target);
        }
        bird.group.rotation.x = 0.12;
        bird.phaseTime -= dt;
        if (bird.phaseTime <= 0) beginBossBluebirdDive(bird);
      }
    } else if (bird.phase === 'dive'){
      if (!bossBluebirdCanDetectTarget(bird, target, playerDetected)){
        beginBossBluebirdRecovery(bird, true);
      } else {
        bird.previousPosition.copy(bird.group.position);
        bird.phaseTime = Math.max(0, bird.phaseTime - dt);
        const progress = 1 - bird.phaseTime / BOSS_BLUEBIRD_DIVE_DURATION;
        const inverse = 1 - progress;
        bird.group.position.set(
          inverse * inverse * inverse * bird.diveStart.x +
            3 * inverse * inverse * progress * bird.control1.x +
            3 * inverse * progress * progress * bird.control2.x +
            progress * progress * progress * bird.target.x,
          inverse * inverse * inverse * bird.diveStart.y +
            3 * inverse * inverse * progress * bird.control1.y +
            3 * inverse * progress * progress * bird.control2.y +
            progress * progress * progress * bird.target.y,
          inverse * inverse * inverse * bird.diveStart.z +
            3 * inverse * inverse * progress * bird.control1.z +
            3 * inverse * progress * progress * bird.control2.z +
            progress * progress * progress * bird.target.z
        );
        const vx = bird.group.position.x - bird.previousPosition.x;
        const vy = bird.group.position.y - bird.previousPosition.y;
        const vz = bird.group.position.z - bird.previousPosition.z;
        bird.group.rotation.set(
          Math.atan2(-vy, Math.hypot(vx, vz)),
          Math.atan2(vx, vz), 0, 'YXZ'
        );
        if (!bird.hit && bossBluebirdDiveHitsPlayer(
          bird.previousPosition, bird.group.position, target
        )){
          bird.hit = true;
          hitByBossBluebird(target.role);
        }
        if (bird.phaseTime <= 0) beginBossBluebirdRecovery(bird);
      }
    } else if (bird.phase === 'recover'){
      bird.phaseTime = Math.max(0, bird.phaseTime - dt);
      bird.angle += dt * (0.3 + bird.orbitSlot * 0.02);
      const target = getBossBluebirdOrbitPosition(bird.angle);
      const progress = 1 - bird.phaseTime / BOSS_BLUEBIRD_RECOVERY_DURATION;
      const eased = 1 - Math.pow(1 - progress, 3);
      bird.group.position.lerpVectors(bird.recoveryStart, target, eased);
      bird.group.position.y += Math.sin(progress * Math.PI) *
        (bird.evasiveRecovery ? 1.45 : 0.7);
      bird.group.rotation.set(
        -1.05 * (1 - eased),
        Math.atan2(target.x - bird.group.position.x,
          target.z - bird.group.position.z),
        Math.sin(t * 1.2) * 0.06, 'YXZ'
      );
      if (bird.phaseTime <= 0){
        bird.phase = 'orbit';
        bird.group.rotation.x = 0;
        bird.evasiveRecovery = false;
        bird.attackCooldown = BOSS_BLUEBIRD_ATTACK_INTERVAL;
      }
    }

    const flapping = bird.phase === 'dive' ? 0.18 :
      bird.phase === 'recover' ? 0.72 : 1;
    const flap = Math.sin(t * 15 + bird.orbitSlot) * 0.62 * flapping;
    bird.wings[0].rotation.z = -flap;
    bird.wings[1].rotation.z = flap;
    bird.wings[0].rotation.x = bird.phase === 'dive' ? -0.16 : 0;
    bird.wings[1].rotation.x = bird.phase === 'dive' ? -0.16 : 0;
    bird.tail.rotation.x = Math.sin(t * 7) * 0.12;
    bird.body.rotation.z = bird.phase === 'orbit'
      ? Math.sin(t * 1.2) * 0.035 : 0;
    bird.head.rotation.y = bird.phase === 'orbit'
      ? Math.sin(t * 0.8) * 0.08 : 0;
    bird.bodyMaterial.emissiveIntensity = !lowFpsHitEffectsDisabled &&
      state.worldTime < bird.hitFlashUntil
      ? 1.1 : 0.35;
    updateBossBluebirdHealthDisplayPosition(bird);
  }
}

function finishBossCharge(){
  clearBossCharge();
  bossChargeIn = getBossPhaseConfig().chargeEvery;
}

function getBossChargeDistance(start, dx, dz){
  const boundaryDistances = [];
  if (dx > 0) boundaryDistances.push((7.2 - start.x) / dx);
  else if (dx < 0) boundaryDistances.push((-7.2 - start.x) / dx);
  if (dz > 0) boundaryDistances.push((6.2 - start.z) / dz);
  else if (dz < 0) boundaryDistances.push((-6.2 - start.z) / dz);
  return Math.max(1, Math.min(...boundaryDistances.filter(distance => distance > 0)));
}

function aimBossChargeAtPlayer(charge){
  charge.target = getHostileFactionTarget(
    finalBoss, bossPlayerCanDetect(finalBoss)
  );
  const targetPosition = factionTargetPosition(charge.target);
  if (!targetPosition) return;
  let dx = targetPosition.x - charge.start.x;
  let dz = targetPosition.z - charge.start.z;
  const length = Math.hypot(dx, dz);
  if (length < 0.01){
    dx = Math.sin(finalBoss.rotation.y);
    dz = Math.cos(finalBoss.rotation.y);
  } else {
    dx /= length;
    dz /= length;
  }

  const distance = getBossChargeDistance(charge.start, dx, dz);
  charge.dx = dx;
  charge.dz = dz;
  charge.distance = distance;
  charge.line.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(dx, 0, dz)
  );
  const lineScale = distance / charge.lineLength;
  for (const linePart of charge.line.children){
    if (linePart.userData.chargeArrow){
      linePart.position.y = linePart.userData.distanceRatio * distance;
    } else {
      linePart.position.y = distance / 2;
      linePart.scale.y = lineScale;
    }
  }
  finalBoss.rotation.y = Math.atan2(dx, dz);
}

function createBossCharge(){
  const start = { x: finalBoss.position.x, z: finalBoss.position.z };
  const target = getHostileFactionTarget(
    finalBoss, bossPlayerCanDetect(finalBoss)
  );
  const targetPosition = factionTargetPosition(target);
  if (!targetPosition) return;
  let dx = targetPosition.x - start.x, dz = targetPosition.z - start.z;
  const length = Math.hypot(dx, dz);
  if (length < 0.01){
    dx = Math.sin(finalBoss.rotation.y);
    dz = Math.cos(finalBoss.rotation.y);
  } else {
    dx /= length;
    dz /= length;
  }

  const distance = getBossChargeDistance(start, dx, dz);
  const line = new THREE.Group();
  const outer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, distance, 8),
    new THREE.MeshBasicMaterial({
      color: 0xff1735, transparent: true, opacity: 0.8, depthWrite: false
    })
  );
  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, distance, 8),
    new THREE.MeshBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 1, depthWrite: false
    })
  );
  outer.position.y = distance / 2;
  core.position.y = distance / 2;
  line.add(outer, core);
  for (let offset = 1.15; offset < distance; offset += 1.65){
    const arrow = new THREE.Mesh(
      new THREE.ConeGeometry(0.12, 0.34, 6),
      new THREE.MeshBasicMaterial({
        color: 0xffb33e, transparent: true, opacity: 0.72,
        depthWrite: false
      })
    );
    arrow.position.y = offset;
    arrow.userData.chargeArrow = true;
    arrow.userData.distanceRatio = offset / distance;
    line.add(arrow);
  }
  line.position.set(start.x, 1, start.z);
  line.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(dx, 0, dz)
  );
  scene.add(line);
  bossChargeMotion = {
    phase: 'warning', time: BOSS_CHARGE_WARNING,
    start, dx, dz, distance, lineLength: distance, traveled: 0, line, target
  };
  finalBoss.rotation.y = Math.atan2(dx, dz);
  toast(`最终守卫锁定了冲撞路线！${BOSS_CHARGE_WARNING} 秒后沿高亮直线冲锋。`, 3000);
  audio.beep(260, 0.25, 0.05, 'square');
}

function bossChargeHitsTarget(fromX, fromZ, toX, toZ, target){
  if (!isFactionTargetAlive(target)) return false;
  const position = factionTargetPosition(target);
  if (!position) return false;
  const targetGroundY = target === 'player'
    ? playerFeetHeight() : position.y;
  const center = new THREE.Vector3(
    position.x,
    targetGroundY + 0.9,
    position.z
  );
  const dx = toX - fromX, dz = toZ - fromZ;
  const lengthSq = dx * dx + dz * dz;
  const t = lengthSq === 0 ? 0 : clamp(
    ((center.x - fromX) * dx + (center.z - fromZ) * dz) / lengthSq,
    0, 1
  );
  const nearestX = fromX + dx * t, nearestZ = fromZ + dz * t;
  return Math.hypot(center.x - nearestX, center.z - nearestZ) <= BOSS_CHARGE_HIT_RANGE &&
    Math.abs(targetGroundY - terrainHeightAt(fromX, fromZ)) <= BOSS_CHARGE_HIT_RANGE;
}

function damagePlayerWithBossCharge(){
  if (!state.hpVisible) revealHp();
  if (playerInvulnerable(state.worldTime)){
    toast('你在千钧一发之际避开了冲撞伤害！', 1800);
    return;
  }
  state.lastDamageAt = state.worldTime;
  for (let hit = 0; hit < BOSS_CHARGE_DAMAGE; hit++){
    if (!damagePlayer(null, state.worldTime, `冲撞命中！受到 ${BOSS_CHARGE_DAMAGE} 格伤害。`)){
      endByGuards();
      return;
    }
  }
}

function damageBossChargeTarget(target){
  if (target === 'player'){
    damagePlayerWithBossCharge();
  } else {
    damageFactionTarget(target, BOSS_CHARGE_DAMAGE);
  }
}

function updateBossCharge(dt, t, cooldownDt = dt){
  if (bossPhase !== 1) return;
  if (!bossCanDetectPlayer()){
    if (bossChargeMotion) finishBossCharge();
    return;
  }
  if (!bossChargeMotion){
    if (bossMelee) return;
    bossChargeIn -= cooldownDt;
    if (bossChargeIn <= 0) createBossCharge();
    return;
  }

  const charge = bossChargeMotion;
  const pulse = 0.5 + 0.5 * Math.sin(t * 16);
  for (const linePart of charge.line.children){
    if (linePart.userData.chargeArrow){
      linePart.material.opacity = 0.4 + pulse * 0.55;
      linePart.material.color.setHex(pulse > 0.5 ? 0xffdc70 : 0xff633f);
      linePart.scale.setScalar(0.82 + pulse * 0.18);
      continue;
    }
    linePart.material.opacity = 0.3 + pulse * 0.7;
    linePart.material.color.setHex(pulse > 0.5 ? 0xffffff : 0xff163c);
  }
  if (charge.phase === 'warning'){
    if (charge.time > BOSS_CHARGE_WARNING / 2){
      aimBossChargeAtPlayer(charge);
    }
    charge.time -= dt;
    if (charge.time <= 0){
      charge.phase = 'dash';
      toast('冲撞发动！', 900);
      audio.beep(120, 0.3, 0.07, 'sawtooth');
    }
    return;
  }

  const slowMultiplier = enemySlowMultiplier(finalBoss.userData);
  const step = Math.min(BOSS_CHARGE_SPEED * slowMultiplier * dt,
                        charge.distance - charge.traveled);
  const fromX = finalBoss.position.x, fromZ = finalBoss.position.z;
  const toX = fromX + charge.dx * step, toZ = fromZ + charge.dz * step;
  const steps = Math.max(1, Math.ceil(step / 0.08));
  let travelDistance = step;
  let blocked = false;
  for (let i = 1; i <= steps; i++){
    const progress = i / steps;
    if (!navigationPositionIsClear(
      fromX + charge.dx * step * progress,
      fromZ + charge.dz * step * progress,
      0.42
    )){
      travelDistance = step * (i - 1) / steps;
      blocked = true;
      break;
    }
  }
  const hitToX = fromX + charge.dx * travelDistance;
  const hitToZ = fromZ + charge.dz * travelDistance;
  if (bossChargeHitsTarget(
      fromX, fromZ, hitToX, hitToZ, charge.target)){
    const targetPosition = factionTargetPosition(charge.target);
    const dx = targetPosition.x - fromX, dz = targetPosition.z - fromZ;
    const projection = clamp(dx * charge.dx + dz * charge.dz, 0, travelDistance);
    finalBoss.position.x = fromX + charge.dx * projection;
    finalBoss.position.z = fromZ + charge.dz * projection;
    damageBossChargeTarget(charge.target);
    finishBossCharge();
    return;
  }
  if (blocked){
    finalBoss.position.x = hitToX;
    finalBoss.position.z = hitToZ;
    finishBossCharge();
    return;
  }
  finalBoss.position.x = toX;
  finalBoss.position.z = toZ;
  finalBoss.rotation.y = Math.atan2(charge.dx, charge.dz);
  charge.traveled += step;
  if (charge.traveled >= charge.distance) finishBossCharge();
}

function bossMeleeHit(actor, isClone, target){
  const label = isClone ? 'Boss 分身' : '最终守卫';
  target = target || getHostileFactionTarget(
    actor, bossPlayerCanDetect(actor)
  );
  const targetPosition = factionTargetPosition(target);
  if (!targetPosition) return;
  const targetY = target === 'player'
    ? playerFeetHeight() : targetPosition.y;
  const inRange = Math.hypot(
    targetPosition.x - actor.position.x,
    targetPosition.z - actor.position.z
  ) <= BOSS_MELEE_RANGE &&
    Math.abs(targetY - terrainHeightAt(actor.position.x, actor.position.z)) <= 0.9;
  if (!inRange){
    if (target === 'player') toast(`你躲开了${label}的近战攻击！`, 1500);
  } else {
    if (target === 'player'){
      if (!state.hpVisible) revealHp();
      if (!playerInvulnerable(state.worldTime)){
        state.lastDamageAt = state.worldTime;
        for (let hit = 0; hit < BOSS_MELEE_DAMAGE; hit++){
          if (!damagePlayer(null, state.worldTime,
            `${label}近战命中！受到 ${BOSS_MELEE_DAMAGE} 格伤害。`)){
            endByGuards();
            break;
          }
        }
      } else {
        toast('你在千钧一发之际避开了近战伤害！', 1800);
      }
    } else {
      damageFactionTarget(target, BOSS_MELEE_DAMAGE);
    }
  }
  if (isClone){
    actor.userData.meleeCooldown = BOSS_MELEE_COOLDOWN;
    actor.userData.melee = null;
  } else {
    bossMeleeCooldown = BOSS_MELEE_COOLDOWN;
    bossMelee = null;
  }
}

function updateBossGroundHeight(actor, dt, bob = 0){
  const targetY = terrainHeightAt(actor.position.x, actor.position.z) + bob;
  const maxStep = 2.4 * dt;
  actor.position.y += clamp(targetY - actor.position.y, -maxStep, maxStep);
}

function updateBossActorMelee(actor, dt, t, cooldownDt, isClone = false){
  if (!actor || (!isClone && bossChargeMotion)) return;
  const data = actor.userData;
  let melee = isClone ? data.melee : bossMelee;
  let cooldown = isClone ? data.meleeCooldown : bossMeleeCooldown;
  if (cooldown > 0) cooldown = Math.max(0, cooldown - cooldownDt);
  if (isClone) data.meleeCooldown = cooldown;
  else bossMeleeCooldown = cooldown;

  const target = getHostileFactionTarget(
    actor, bossPlayerCanDetect(actor)
  );
  const targetPosition = factionTargetPosition(target);
  if (!targetPosition){
    melee = null;
    data.armor.emissive.setHex(0x000000);
    if (isClone) data.melee = melee;
    else bossMelee = melee;
    return;
  }
  if (melee && !isFactionTargetAlive(melee.target)) melee = null;
  const dx = targetPosition.x - actor.position.x;
  const dz = targetPosition.z - actor.position.z;
  const distance = Math.hypot(dx, dz);
  if (melee){
    melee.time -= dt;
    const pulse = 0.5 + 0.5 * Math.sin(t * 16);
    data.armor.emissive.setHex(pulse > 0.5 ? 0xff3518 : 0x190500);
    if (melee.time <= 0) bossMeleeHit(actor, isClone, melee.target);
    else if (isClone) data.melee = melee;
    else bossMelee = melee;
    return;
  }

  data.armor.emissive.setHex(0x000000);
  if (cooldown > 0) return;
  if (distance <= BOSS_MELEE_RANGE){
    melee = { time: BOSS_MELEE_WINDUP, target };
    if (isClone) data.melee = melee;
    else bossMelee = melee;
    toast(
      `${isClone ? 'Boss 分身' : '最终守卫'}举拳蓄力！${BOSS_MELEE_WINDUP} 秒后发动近战，快拉开距离！`,
      2200
    );
    return;
  }
  if (distance <= 0.01) return;

  const slowMultiplier = enemySlowMultiplier(data);
  const step = Math.min(
    BOSS_MELEE_SPEED * slowMultiplier * dt,
    distance - BOSS_MELEE_RANGE * 0.75
  );
  if (step <= 0) return;
  moveWithObstacleAvoidance(
    actor.position, targetPosition.x, targetPosition.z, step, 0.42,
    data.combatNavigation || (data.combatNavigation = {})
  );
}

function updateBossMelee(dt, t, cooldownDt = dt){
  updateBossActorMelee(finalBoss, dt, t, cooldownDt);
}

function updateBossWander(dt){
  if (!finalBoss || dt <= 0) return;
  const position = finalBoss.position;
  if (bossWanderTarget && state.worldTime < bossWanderUntil){
    const dx = bossWanderTarget.x - position.x;
    const dz = bossWanderTarget.z - position.z;
    const distance = Math.hypot(dx, dz);
    if (distance > 0.25){
      const slowMultiplier = enemySlowMultiplier(finalBoss.userData);
      const step = Math.min(BOSS_MELEE_SPEED * slowMultiplier * dt, distance);
      moveWithObstacleAvoidance(
        position, bossWanderTarget.x, bossWanderTarget.z,
        step, 0.42, finalBoss.userData.wanderNavigation ||
          (finalBoss.userData.wanderNavigation = {})
      );
      finalBoss.rotation.y = Math.atan2(dx, dz);
      return;
    }
  }

  bossWanderTarget = null;
  if (finalBoss.userData) finalBoss.userData.wanderNavigation = null;
  for (let attempt = 0; attempt < 12; attempt++){
    const x = -6.8 + Math.random() * 13.6;
    const z = -5.8 + Math.random() * 11.6;
    if (Math.hypot(x - position.x, z - position.z) < 1.2 ||
        collides(x, z, 0.45)) continue;
    bossWanderTarget = { x, z };
    bossWanderUntil = state.worldTime + 3 + Math.random() * 4;
    break;
  }
}

function bossCanDetectPlayer(){
  return bossActorCanDetectPlayer(finalBoss);
}

function bossActorCanDetectPlayer(actor){
  if (!actor) return false;
  return !!getHostileFactionTarget(actor, bossPlayerCanDetect(actor));
}

function bossPlayerCanDetect(actor){
  if (!actor) return false;
  if (bossAggroAfterRewind) return true;
  if (!playerIsInvisible()) return true;
  if (actualPlayerMoveSpeed < 0.08) return false;
  return Math.hypot(
    state.pos.x - actor.position.x,
    state.pos.z - actor.position.z,
    playerFeetHeight() -
      terrainHeightAt(actor.position.x, actor.position.z)
  ) <= PLAYER_INVISIBILITY_DETECTION_RANGE;
}

function bossBluebirdCanDetectPlayer(bird){
  if (!playerIsInvisible()) return true;
  const distance = Math.hypot(
    state.pos.x - bird.group.position.x,
    state.pos.z - bird.group.position.z,
    playerFeetHeight() - terrainHeightAt(
      bird.group.position.x, bird.group.position.z
    )
  );
  return playerIsWithinGuardDetectionRange(distance);
}

function bossBluebirdCanDetectTarget(bird, target, playerDetected){
  if (!target) return false;
  if (target.isRemote){
    return pvpRemotePlayerIsWithinGuardDetectionRange(bird.group.position);
  }
  if (!playerDetected) return false;
  return bossBluebirdCanDetectPlayer(bird);
}

function preserveBossAggroAfterRewind(){
  if (!state.bossActive || !finalBoss || !finalBoss.userData.alive) return;
  bossAggroAfterRewind = true;
  bossWanderTarget = null;
  bossWanderUntil = 0;
}

function setBossHealth(value){
  bossHealthSetting = Math.round(clamp(value, BOSS_HP_MIN, BOSS_HP_MAX));
  if (state.bossActive){
    const previousPhase = bossPhase;
    finalBossHp = Math.min(finalBossHp, bossTotalHp());
    syncBossPhase(previousPhase);
    renderBossHud();
    if (finalBossHp <= 0) defeatFinalBoss();
  }
}

function setBossDifficulty(value){
  if (!Object.prototype.hasOwnProperty.call(BOSS_DIFFICULTIES, value)) return;
  bossDifficulty = value;
  if (state.bossActive){
    const config = getBossPhaseConfig();
    bossSummonIn = config.summonEvery;
    bossZoneIn = bossPhase >= 2 ? config.zoneEvery : Infinity;
    bossTerrainIn = bossPhase >= 2 ? config.terrainEvery : Infinity;
    if (bossPhase >= 2) bossDeskIn = config.deskEvery;
    bossChargeIn = bossPhase === 1 ? config.chargeEvery : Infinity;
    for (const zone of bossZones.filter(zone => zone.phase === 'warning')){
      removeBossZone(zone);
    }
  }
}

function getBossSkillHint(){
  if (bossMetroMotion){
    return bossMetroMotion.phase === 'laying'
      ? '地铁轨道正在铺设！远离轨道，准备躲避列车'
      : '地铁列车驶入考场！跳起或离开轨道躲避';
  }
  if (bossLastStandPhase === 'fadeOut'){
    return `最终守卫强制无敌并淡出中 · ${bossLastStandTime.toFixed(1)} 秒`;
  }
  if (bossLastStandPhase === 'hidden'){
    return `最终守卫消失中 · 增援保安即将到达 · ${bossLastStandTime.toFixed(1)} 秒`;
  }
  if (bossLastStandPhase === 'fadeIn'){
    return `最终守卫正在重新现身 · ${bossLastStandTime.toFixed(1)} 秒`;
  }
  if (bossLastStandPhase === 'absorbing'){
    return `最终守卫正在吸收碎片并持续恢复生命 · ${bossLastStandTime.toFixed(1)} 秒`;
  }
  const invulnerableFor = bossInvulnerableUntil - state.worldTime;
  if (bossChargeMotion && bossChargeMotion.phase === 'warning'){
    return `直线冲撞即将发动 · ${bossChargeMotion.time.toFixed(1)} 秒后`;
  }
  if (bossChargeMotion && bossChargeMotion.phase === 'dash'){
    return '最终守卫正在冲撞！快躲开直线轨迹';
  }
  if (bossTerrainMotion && bossTerrainMotion.phase === 'warning'){
    return `最终守卫正在蓄力砸地 · ${Math.max(0, bossTerrainMotion.time).toFixed(1)} 秒后`;
  }
  if (bossTerrainMotion && bossTerrainMotion.phase === 'jump'){
    return '最终守卫跃起砸地！避开金色标记区域';
  }
  const warningBirds = bossBluebirds.filter(bird => bird.phase === 'warning');
  if (warningBirds.length){
    return `${warningBirds.length} 只青鸟锁定了你！及时移动躲避俯冲！`;
  }
  if (bossBluebirds.some(bird => bird.phase === 'dive')){
    return '青鸟群正在错开俯冲！快躲开！';
  }
  if (invulnerableFor > 0){
    return `最终守卫无敌中 · ${invulnerableFor.toFixed(1)} 秒`;
  }
  if (bossMelee){
    return `最终守卫近战蓄力 · ${bossMelee.time.toFixed(1)} 秒后攻击，快躲开！`;
  }
  if (bossZones.some(zone => zone.phase === 'warning')){
    const warnings = bossZones.filter(zone => zone.phase === 'warning');
    return `${warnings.length} 个矩形封锁区即将开启 · ${Math.min(...warnings.map(zone => zone.time)).toFixed(1)} 秒后`;
  }
  if (bossZones.some(zone => zone.phase === 'active')){
    if (isPlayerInsideBossZone()){
      return '你身处危险区域！移动受限，持续停留会受伤，离开可脱困';
    }
    const activeZones = bossZones.filter(zone => zone.phase === 'active');
    return `${activeZones.length} 个危险区域已开启，注意避开`;
  }
  if (bossDeskMotion && bossDeskMotion.phase === 'warning'){
    return `Boss 正在锁定 ${bossDeskMotion.jobs.length} 张桌子 · ${bossDeskMotion.time.toFixed(1)} 秒后移动`;
  }
  if (bossDeskMotion && bossDeskMotion.phase === 'slide'){
    return `${bossDeskMotion.jobs.length} 张桌子正在移动！绕开它们或跳过去`;
  }
  if (bossDeskMotion && bossDeskMotion.phase === 'hold'){
    return `${bossDeskMotion.jobs.length} 张桌子阻挡中 · ${bossDeskMotion.time.toFixed(1)} 秒后移开`;
  }
  if (bossDeskMotion) return '桌子正在归位';
  if (bossPhase === 1) return `下次冲撞：${Math.max(0, bossChargeIn).toFixed(1)} 秒`;
  if (bossPhase >= 2){
    const terrainHint = bossTerrainSkillEnabled
      ? `下次地形重击：${Math.max(0, bossTerrainIn).toFixed(1)} 秒`
      : 'Boss 地形技能已关闭';
    const cloneCount = bossClones.filter(clone => clone.userData.alive).length;
    const activeBirds = bossBluebirds.filter(bird => bird.alive);
    const bluebirdHint = bossPhase >= 3
      ? activeBirds.length
        ? ` · 青鸟 ${activeBirds.length}/${bossBluebirdFlockSize} 只 · 下一轮俯冲 ${Math.min(...activeBirds.map(bird => bird.phase === 'orbit' ? bird.attackCooldown : bird.phaseTime)).toFixed(1)} 秒`
        : Number.isFinite(bossBluebirdSpawnIn)
          ? ` · 下一群 ${bossBluebirdFlockSize} 只青鸟 ${Math.max(0, bossBluebirdSpawnIn).toFixed(1)} 秒后到达`
          : ''
      : '';
    return `${terrainHint} · 禁区 ${Math.max(0, bossZoneIn).toFixed(1)} 秒` +
      ` · 下次地铁 ${bossMetroCooldown.toFixed(1)} 秒` +
      bluebirdHint +
      (cloneCount ? ` · 分身 ${cloneCount}` : '');
  }
  return `下次区域封锁：${Math.max(0, bossZoneIn).toFixed(1)} 秒`;
}

function renderBossCloneHud(){
  const container = $('bossCloneBars');
  if (!container) return;
  const activeClones = bossClones.filter(clone => clone.userData.alive);
  const activeSet = new Set(activeClones);
  for (const [clone, row] of bossCloneHudRows){
    if (activeSet.has(clone)) continue;
    row.root.remove();
    bossCloneHudRows.delete(clone);
  }
  for (const clone of activeClones){
    let row = bossCloneHudRows.get(clone);
    if (!row){
      const root = document.createElement('div');
      root.className = `boss-clone-hud-row boss-clone-hud-${clone.userData.role}`;
      const label = document.createElement('span');
      label.className = 'boss-clone-hud-label';
      label.textContent = `${bossCloneRoleLabel(clone.userData.role)}分身`;
      const track = document.createElement('div');
      track.className = 'boss-clone-hp-track';
      track.setAttribute('role', 'progressbar');
      track.setAttribute('aria-label', `${label.textContent}血量`);
      const fill = document.createElement('i');
      fill.className = 'boss-clone-hp-fill';
      track.append(fill);
      const hp = document.createElement('span');
      hp.className = 'boss-clone-hp-text';
      root.append(label, track, hp);
      container.append(root);
      row = { root, track, fill, hp };
      bossCloneHudRows.set(clone, row);
    }
    const hp = Math.max(0, clone.userData.hp);
    const hpMax = Math.max(1, clone.userData.hpMax);
    row.fill.style.width = `${clamp(hp / hpMax * 100, 0, 100)}%`;
    row.hp.textContent = `${hp}/${hpMax}`;
    row.track.setAttribute('aria-valuemin', '0');
    row.track.setAttribute('aria-valuemax', String(hpMax));
    row.track.setAttribute('aria-valuenow', String(hp));
  }
  container.classList.toggle('hidden', activeClones.length === 0);
}

function renderBossHud(){
  const hud = $('bossHud');
  if (!hud) return;
  hud.classList.toggle('hidden', !state.bossActive);
  const fill = $('bossHpFill');
  if (fill){
    fill.style.width = `${clamp(finalBossHp / bossTotalHp() * 100, 0, 100)}%`;
  }
  const phaseLabel = $('bossStageText');
  if (phaseLabel) phaseLabel.textContent = `阶段 ${bossPhase}`;
  const divider1 = $('bossHpDivider1');
  if (divider1) divider1.style.left = `${bossStageHp(3) / bossTotalHp() * 100}%`;
  const divider2 = $('bossHpDivider2');
  if (divider2){
    divider2.style.left = `${(bossStageHp(3) + bossStageHp(2)) / bossTotalHp() * 100}%`;
  }
  const hp = $('bossHpText');
  if (hp){
    hp.textContent = `${Math.max(0, Math.round(finalBossHp))} / ${bossTotalHp()}`;
  }
  renderBossCloneHud();

  const hazard = $('bossHazardText');
  if (!hazard) return;
  const invulnerableFor = bossInvulnerableUntil - state.worldTime;
  hazard.classList.toggle('boss-invulnerable',
    bossLastStandPhase !== 'inactive' || invulnerableFor > 0);
  hazard.classList.toggle('boss-charge-warning',
    !!bossChargeMotion && bossChargeMotion.phase === 'warning');
  hazard.classList.toggle('boss-melee-warning', !!bossMelee);
  hazard.classList.toggle('boss-bluebird-warning',
    bossBluebirds.some(bird => bird.phase === 'warning'));
  if (bossBlindTime > 0){
    hazard.textContent = bossBlindPromptEnabled
      ? `视野被致盲 · ${bossBlindTime.toFixed(1)} 秒后恢复`
      : '';
  } else {
    hazard.textContent = getBossSkillHint();
  }
  hazard.classList.toggle('boss-zone-danger',
    bossZones.some(zone => zone.phase === 'active') &&
    isPlayerInsideBossZone());
}

function setBossLastStandOpacity(opacity){
  if (!finalBoss) return;
  if (!bossLastStandMaterials){
    const materialClones = new Map();
    const meshes = [];
    finalBoss.traverse(object => {
      if (!object.isMesh || !object.material) return;
      const originals = Array.isArray(object.material)
        ? object.material : [object.material];
      const clones = originals.map(material => {
        if (!materialClones.has(material)){
          materialClones.set(material, material.clone());
        }
        return materialClones.get(material);
      });
      meshes.push({ object, originals, clones });
      object.material = Array.isArray(object.material) ? clones : clones[0];
    });
    const materialReferences = {};
    for (const key of ['armor', 'trim', 'eye']){
      const original = finalBoss.userData[key];
      materialReferences[key] = original;
      if (materialClones.has(original)){
        finalBoss.userData[key] = materialClones.get(original);
      }
    }
    bossLastStandMaterials = { meshes, materialClones, materialReferences };
  }
  for (const material of bossLastStandMaterials.materialClones.values()){
    material.transparent = true;
    material.opacity = opacity;
    material.depthWrite = opacity >= 1;
    material.needsUpdate = true;
  }
}

function restoreBossLastStandMaterials(){
  if (!bossLastStandMaterials) return;
  for (const { object, originals } of bossLastStandMaterials.meshes){
    object.material = Array.isArray(object.material) ? originals : originals[0];
  }
  if (finalBoss){
    for (const [key, material] of
      Object.entries(bossLastStandMaterials.materialReferences)){
      finalBoss.userData[key] = material;
    }
  }
  for (const material of bossLastStandMaterials.materialClones.values()){
    material.dispose();
  }
  bossLastStandMaterials = null;
}

function syncBossLastStandAppearance(){
  if (!finalBoss) return;
  if (bossLastStandPhase === 'inactive'){
    restoreBossLastStandMaterials();
    return;
  }
  if (bossLastStandPhase === 'fadeOut'){
    finalBoss.visible = true;
    setBossLastStandOpacity(
      clamp(bossLastStandTime / BOSS_LAST_STAND_FADE_OUT_DURATION, 0, 1)
    );
  } else if (bossLastStandPhase === 'hidden'){
    finalBoss.visible = false;
    setBossLastStandOpacity(0);
  } else if (bossLastStandPhase === 'fadeIn'){
    finalBoss.visible = true;
    setBossLastStandOpacity(
      1 - clamp(bossLastStandTime / BOSS_LAST_STAND_FADE_IN_DURATION, 0, 1)
    );
  } else {
    finalBoss.visible = true;
    setBossLastStandOpacity(1);
  }
}

function clearBossLastStand(){
  restoreBossLastStandMaterials();
  for (const guard of securityGuards){
    const suction = guard.userData.bossSuction;
    if (!suction) continue;
    disposeBossSuctionDebris(guard);
    delete guard.userData.bossSuction;
    guard.userData.alive = false;
    if (guard.group.parent) guard.group.parent.remove(guard.group);
  }
  pruneDeadGuards();
  bossLastStandPhase = 'inactive';
  bossLastStandTime = 0;
  bossLastStandSpawnIn = 0;
  bossLastStandAbsorbedCount = 0;
  bossLastStandHealing = 0;
}

function startBossLastStand(){
  bossLastStandUsed = true;
  bossLastStandPhase = 'fadeOut';
  bossLastStandTime = BOSS_LAST_STAND_FADE_OUT_DURATION;
  bossLastStandSpawnIn = 0;
  bossLastStandAbsorbedCount = 0;
  bossLastStandHealing = 0;
  bossMelee = null;
  clearBossCharge();
  clearBossTerrainMotion();
  clearBossDeskMotion();
  clearBossZone();
  clearBossBlind();
  setBossLastStandOpacity(1);
  toast('最终守卫触发最后防线！强制无敌并逐渐消失，场上保安正在增援。', 4200, 'right');
  renderBossHud();
}

function beginBossGuardAbsorption(){
  let index = 0;
  for (const guard of securityGuards){
    if (!guard.userData.alive) continue;
    const data = guard.userData;
    const heal = (data.bossElite || data.pharmacist ? 3 : 2) +
      (Math.random() < BOSS_LAST_STAND_BONUS_HEAL_CHANCE ? 1 : 0);
    data.bossSuction = {
      elapsed: 0,
      duration: BOSS_LAST_STAND_ABSORB_DURATION,
      heal,
      healApplied: 0
    };
    disposeHitCooldownOutline(guard.group);
    spawnBodyDebris(guard.group, {
      suctionTarget: finalBoss,
      suctionOwner: guard,
      suctionDuration: BOSS_LAST_STAND_ABSORB_DURATION,
      suctionTargetOffset: new THREE.Vector3(0, 1.55, 0)
    });
    guard.group.visible = false;
    if (guard.group.parent) guard.group.parent.remove(guard.group);
    index++;
  }
  if (index){
    toast(`最终守卫将 ${index} 名保安震碎成碎片，正将碎片吸入体内；吸收过程中持续恢复生命，每名保安有 50% 概率额外恢复 1 点生命！`, 4600, 'right');
  }
}

function updateBossGuardAbsorption(dt){
  for (const guard of securityGuards){
    const data = guard.userData;
    const suction = data.bossSuction;
    if (!data.alive || !suction) continue;
    suction.elapsed += dt;
    const progress = clamp(
      suction.elapsed / suction.duration, 0, 1
    );
    const eased = progress * progress * (3 - 2 * progress);
    const healed = Math.floor(suction.heal * eased);
    const healDelta = healed - suction.healApplied;
    if (healDelta > 0){
      finalBossHp += healDelta;
      bossLastStandHealing += healDelta;
      suction.healApplied = healed;
      renderBossHud();
    }
    if (progress < 1) continue;
    data.alive = false;
    delete data.bossSuction;
    bossLastStandAbsorbedCount++;
    disposeHitCooldownOutline(guard.group);
    if (guard.group.parent) guard.group.parent.remove(guard.group);
  }
  pruneDeadGuards();
}

function updateBossLastStand(dt){
  if (bossLastStandPhase === 'inactive') return false;
  bossLastStandTime = Math.max(0, bossLastStandTime - dt);

  if (bossLastStandPhase === 'fadeOut' || bossLastStandPhase === 'hidden'){
    bossLastStandSpawnIn -= dt;
    if (bossLastStandSpawnIn <= 0){
      summonBossGuards(
        BOSS_LAST_STAND_SUMMON_MULTIPLIER,
        BOSS_LAST_STAND_MINION_CAP
      );
      bossLastStandSpawnIn =
        getBossPhaseConfig().summonEvery / BOSS_LAST_STAND_SPAWN_RATE_MULTIPLIER;
    }
  }

  if (bossLastStandPhase === 'fadeOut'){
    syncBossLastStandAppearance();
    if (bossLastStandTime <= 0){
      bossLastStandPhase = 'hidden';
      bossLastStandTime = BOSS_LAST_STAND_HIDDEN_DURATION;
      syncBossLastStandAppearance();
    }
  } else if (bossLastStandPhase === 'hidden'){
    if (bossLastStandTime <= 0){
      bossLastStandPhase = 'fadeIn';
      bossLastStandTime = BOSS_LAST_STAND_FADE_IN_DURATION;
      syncBossLastStandAppearance();
    }
  } else if (bossLastStandPhase === 'fadeIn'){
    syncBossLastStandAppearance();
    if (bossLastStandTime <= 0){
      bossLastStandPhase = 'absorbing';
      bossLastStandTime = BOSS_LAST_STAND_ABSORB_DURATION;
      syncBossLastStandAppearance();
      beginBossGuardAbsorption();
    }
  } else {
    syncBossLastStandAppearance();
    updateBossGuardAbsorption(dt);
    if (bossLastStandTime <= 0){
      if (bossLastStandAbsorbedCount){
        toast(
          `最终守卫吸收了 ${bossLastStandAbsorbedCount} 名保安的碎片，恢复 ${Math.round(bossLastStandHealing)} 点生命！`,
          3200, 'right'
        );
      } else {
        toast('最终守卫重新现身，但场上没有保安可供吸收。', 2400, 'right');
      }
      clearBossLastStand();
      bossInvulnerableUntil = state.worldTime;
      toast('最终守卫重新加入战斗！', 2200, 'right');
      renderBossHud();
    }
  }
  return true;
}

function buildFinalBoss(){
  const group = new THREE.Group();
  const armor = new THREE.MeshStandardMaterial({
    color: 0x351820, roughness: 0.48, metalness: 0.55
  });
  const trim = new THREE.MeshStandardMaterial({
    color: 0xc18b43, roughness: 0.35, metalness: 0.78
  });
  const face = new THREE.MeshStandardMaterial({
    color: 0xe8cba0, roughness: 0.72, metalness: 0.04
  });
  const eye = new THREE.MeshBasicMaterial({ color: 0xff314a });
  const addBox = (w, h, d, material, x, y, z) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };
  const addSphere = (radius, material, x, y, z) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 12), material);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };

  addBox(0.92, 1.12, 0.60, armor, 0, 1.16, 0);
  addBox(1.12, 0.22, 0.68, trim, 0, 1.55, 0);
  addBox(0.48, 0.40, 0.46, armor, 0, 1.98, 0.02);
  addBox(0.48, 0.08, 0.12, trim, 0, 2.08, 0.28);
  addBox(0.12, 0.07, 0.04, eye, -0.13, 2.00, 0.26);
  addBox(0.12, 0.07, 0.04, eye,  0.13, 2.00, 0.26);
  addBox(0.30, 0.68, 0.34, armor, -0.68, 1.20, 0);
  addBox(0.30, 0.68, 0.34, armor,  0.68, 1.20, 0);
  addBox(0.32, 0.84, 0.36, armor, -0.15, 0.40, 0);
  addBox(0.32, 0.84, 0.36, armor,  0.15, 0.40, 0);

  const crest = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.48, 6),
    trim
  );
  crest.position.set(0, 2.40, 0);
  group.add(crest);

  group.position.set(5.9, 0, 0);
  group.scale.setScalar(1.25);
  group.userData = { alive: true, armor, trim, eye };
  scene.add(group);
  return group;
}

function bossCloneRoleLabel(role){
  if (role === 'flag') return '旗帜';
  if (role === 'cannon') return '大炮';
  return '药剂';
}

function bossCloneAbilityInterval(role){
  return role === 'cannon' ? BOSS_CLONE_CANNON_INTERVAL
    : role === 'potion' ? BOSS_CLONE_POTION_INTERVAL
      : BOSS_CLONE_FLAG_INTERVAL;
}

function createBossCloneCooldownDisplay(clone){
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({
    map: texture, transparent: true, depthWrite: false
  });
  const sprite = new THREE.Sprite(material);
  sprite.position.set(0, 2.9, 0);
  sprite.scale.set(1.05, 0.263, 1);
  clone.add(sprite);
  clone.userData.cooldownDisplay = {
    canvas,
    context: canvas.getContext('2d'),
    texture,
    material,
    sprite,
    label: `${bossCloneRoleLabel(clone.userData.role)}分身`,
    showBarOverride: true,
    showCountdownOverride: true,
    lastProgress: -1,
    lastSeconds: '',
    lastBarsEnabled: null,
    lastCountdownEnabled: null
  };
  updateBossCloneCooldownDisplay(clone, true);
}

function updateBossCloneCooldownDisplay(clone, force = false){
  const data = clone.userData;
  drawEliteCooldownDisplay(
    data.cooldownDisplay,
    data.role === 'cannon',
    data.alive,
    data.nextAbilityAt - state.worldTime,
    data.abilityCooldownDuration,
    force
  );
}

function disposeBossCloneCooldownDisplay(clone){
  const display = clone.userData.cooldownDisplay;
  if (!display) return;
  clone.remove(display.sprite);
  display.texture.dispose();
  display.material.dispose();
  clone.userData.cooldownDisplay = null;
}

function updateBossCloneAbilityFeedback(clone, t){
  const data = clone.userData;
  const remaining = data.nextAbilityAt - state.worldTime;
  const flashing = remaining > 0 &&
    remaining <= BOSS_CLONE_ABILITY_FLASH_LEAD &&
    Math.sin(t * 45) > 0;
  setBossCloneSkillFlash(clone, flashing);
  if (!flashing && data.melee){
    const pulse = 0.5 + 0.5 * Math.sin(t * 16);
    data.armor.emissive.setHex(pulse > 0.5 ? 0xff3518 : 0x190500);
  }
  updateBossCloneCooldownDisplay(clone);
}

function setBossCloneSkillFlash(clone, flashing){
  const data = clone.userData;
  const emissiveColor = flashing ? data.abilityFlashColor : 0x000000;
  for (const material of [data.armor, data.trim]){
    material.emissive.setHex(emissiveColor);
    material.emissiveIntensity = flashing ? 1.8 : 1;
  }
}

function chooseBossCloneRole(){
  const activeRoles = new Set(
    bossClones.filter(clone => clone.userData.alive).map(clone => clone.userData.role)
  );
  for (let attempt = 0; attempt < BOSS_CLONE_ROLES.length; attempt++){
    const role = BOSS_CLONE_ROLES[bossCloneRoleCursor % BOSS_CLONE_ROLES.length];
    bossCloneRoleCursor++;
    if (!activeRoles.has(role)) return role;
  }
  return BOSS_CLONE_ROLES[
    Math.floor(Math.random() * BOSS_CLONE_ROLES.length)
  ];
}

function findBossCloneSpawnPosition(){
  if (!finalBoss) return null;
  for (let attempt = 0; attempt < 48; attempt++){
    const angle = Math.random() * Math.PI * 2;
    const radius = 2.1 + Math.random() * 1.2;
    const x = clamp(finalBoss.position.x + Math.cos(angle) * radius, -6.8, 6.8);
    const z = clamp(finalBoss.position.z + Math.sin(angle) * radius, -5.8, 5.8);
    if (collides(x, z, 0.55) ||
        Math.hypot(x - state.pos.x, z - state.pos.z) < 1.25 ||
        bossClones.some(clone => clone.userData.alive &&
          Math.hypot(x - clone.position.x, z - clone.position.z) < 1.55)){
      continue;
    }
    return { x, z };
  }
  return null;
}

function addBossCloneEquipment(clone, role){
  let item;
  if (role === 'flag'){
    item = new THREE.Group();
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.05, 1.25, 8),
      new THREE.MeshStandardMaterial({ color: 0xb9a376, metalness: 0.6, roughness: 0.4 })
    );
    pole.position.y = 0.65;
    const cloth = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.36, 0.035),
      new THREE.MeshStandardMaterial({
        color: 0xa62232, emissive: 0x4d0610, roughness: 0.7,
        side: THREE.DoubleSide
      })
    );
    cloth.position.set(0.29, 1.02, 0);
    item.add(pole, cloth);
    item.position.set(0.54, 0.88, 0.16);
  } else if (role === 'cannon'){
    item = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.17, 0.82, 10),
      new THREE.MeshStandardMaterial({
        color: 0x364656, metalness: 0.78, roughness: 0.32
      })
    );
    body.rotation.x = Math.PI / 2;
    body.position.set(0, 0.1, 0.37);
    const muzzle = new THREE.Mesh(
      new THREE.TorusGeometry(0.15, 0.04, 6, 12),
      new THREE.MeshStandardMaterial({
        color: 0xc98b46, metalness: 0.72, roughness: 0.35
      })
    );
    muzzle.position.set(0, 0.1, 0.78);
    item.add(body, muzzle);
    item.position.set(-0.54, 1.32, 0.08);
    clone.userData.cannonMuzzle = muzzle;
  } else {
    item = new THREE.Group();
    const glass = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 12, 10),
      new THREE.MeshStandardMaterial({
        color: 0x63dc84, emissive: 0x17652a, transparent: true,
        opacity: 0.86, roughness: 0.25
      })
    );
    glass.position.y = 0.22;
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.09, 0.17, 10),
      new THREE.MeshStandardMaterial({ color: 0xbac8ad, metalness: 0.4, roughness: 0.3 })
    );
    neck.position.y = 0.56;
    item.add(glass, neck);
    item.position.set(0.53, 1.18, 0.12);
  }
  clone.add(item);
  clone.userData.equipment = item;
}

function spawnBossClone(role){
  const position = findBossCloneSpawnPosition();
  if (!position) return null;
  const clone = buildFinalBoss();
  clone.position.set(
    position.x, terrainHeightAt(position.x, position.z), position.z
  );
  clone.userData.alive = true;
  clone.userData.isBossClone = true;
  clone.userData.role = role;
  clone.userData.hp = BOSS_CLONE_HP;
  clone.userData.hpMax = BOSS_CLONE_HP;
  clone.userData.abilityCooldownDuration = bossCloneAbilityInterval(role);
  clone.userData.nextAbilityAt =
    state.worldTime + clone.userData.abilityCooldownDuration;
  clone.userData.lastHitAt = -Infinity;
  clone.userData.lastDamageRealTime = -Infinity;
  clone.userData.melee = null;
  clone.userData.meleeCooldown = 0;
  clone.userData.cannonAimUntil = 0;
  clone.userData.abilityFlashColor = {
    flag: 0xff4a54,
    cannon: 0x68caff,
    potion: 0x83ff9c
  }[role];
  const armorColors = {
    flag: 0x4a1b29,
    cannon: 0x25394f,
    potion: 0x24432f
  };
  clone.userData.armor.color.setHex(armorColors[role]);
  clone.userData.eye.color.setHex(
    role === 'flag' ? 0xff4a54 : role === 'cannon' ? 0x68caff : 0x83ff9c
  );
  addBossCloneEquipment(clone, role);
  createBossCloneCooldownDisplay(clone);
  bossClones.push(clone);
  addBossReplayActor(clone, 'boss');
  return clone;
}

function updateBossCloneSpawning(dt){
  if (bossPhase < 2 || bossLastStandPhase !== 'inactive' ||
      state.ended || state.frozen || !state.bossActive) return;
  bossCloneSpawnIn -= dt;
  if (bossCloneSpawnIn > 0) return;
  const activeCount = bossClones.filter(clone => clone.userData.alive).length;
  const activeLimit = bossPhase >= 3
    ? BOSS_CLONE_MAX_COUNT : BOSS_CLONE_PHASE_TWO_COUNT;
  if (activeCount < activeLimit){
    const clone = spawnBossClone(chooseBossCloneRole());
    if (clone){
      toast(
        '最终守卫召来了新的分身！留意它的行动。',
        4200, 'right'
      );
    }
  }
  bossCloneSpawnIn = BOSS_CLONE_SPAWN_INTERVAL;
}

function disposeBossCloneObject(object){
  if (!object) return;
  if (object.parent) object.parent.remove(object);
  object.traverse(child => {
    if (child.geometry) child.geometry.dispose();
    if (Array.isArray(child.material)){
      for (const material of child.material) material.dispose();
    } else if (child.material){
      child.material.dispose();
    }
  });
}

function clearBossCloneAttacks(){
  for (const target of bossCloneArtilleryTargets){
    disposeBossCloneObject(target.group);
  }
  for (const shell of bossCloneArtilleryShells){
    disposeBossCloneObject(shell.object);
  }
  bossCloneArtilleryTargets.length = 0;
  bossCloneArtilleryShells.length = 0;
  clearBossClonePotionProjectiles();
}

function clearBossClones(){
  clearBossCloneAttacks();
  for (const clone of bossClones){
    clone.userData.alive = false;
    disposeBossCloneCooldownDisplay(clone);
    disposeHitCooldownOutline(clone);
    disposeBossCloneObject(clone);
  }
  bossClones.length = 0;
  bossCloneRoleCursor = 0;
  bossCloneSpawnIn = Infinity;
}

function damageBossClone(clone, damage = 1){
  if (!state.bossActive || !clone || !clone.userData.alive || damage <= 0) return false;
  const weaknessMultiplier = state.worldTime <
    (clone.userData.weaknessUntil || 0) ? 1.5 : 1;
  const appliedDamage = weaknessMultiplier > 1
    ? Math.ceil(damage * weaknessMultiplier) : damage;
  clone.userData.hp = Math.max(0, clone.userData.hp - appliedDamage);
  if (clone.userData.hp === 0){
    clone.userData.alive = false;
    setBossCloneSkillFlash(clone, false);
    disposeBossCloneCooldownDisplay(clone);
    disposeHitCooldownOutline(clone);
    spawnBodyDebris(clone, { speed: 4.5 });
    scene.remove(clone);
    const rewardMessage = grantBossCloneDefeatReward(clone.userData.role);
    toast(
      `最终守卫的${bossCloneRoleLabel(clone.userData.role)}分身被击败并碎裂！${rewardMessage}`,
      2400
    );
  } else {
    showHitCooldownOutline(clone);
    toast(
      `${bossCloneRoleLabel(clone.userData.role)}分身受击！剩余 ${clone.userData.hp}/${clone.userData.hpMax} 点生命。`,
      1600
    );
  }
  renderBossHud();
  return true;
}

function grantBossCloneDefeatReward(role){
  if (role === 'flag'){
    state.flaggerInvulnerableUntil = Math.max(
      state.flaggerInvulnerableUntil || 0,
      state.worldTime + BOSS_CLONE_FLAG_INVULNERABILITY_DURATION
    );
    renderHp();
    return `获得 ${BOSS_CLONE_FLAG_INVULNERABILITY_DURATION} 秒无敌！`;
  }
  if (role === 'cannon'){
    addPlayerCannonAmmo(BOSS_CLONE_CANNON_AMMO_REWARD);
    return `获得 ${BOSS_CLONE_CANNON_AMMO_REWARD} 发炮弹！`;
  }

  const recoveredHp = restoreHalfLostPlayerHp();
  playerSpeedBuffUntil = Math.max(playerSpeedBuffUntil, state.worldTime) +
    BOSS_CLONE_POTION_SPEED_DURATION;
  const recoveryMessage = recoveredHp > 0
    ? `恢复 ${recoveredHp} 点生命`
    : '生命值已满，无需恢复生命';
  return `${recoveryMessage}，并获得 ${BOSS_CLONE_POTION_SPEED_DURATION} 秒加速！`;
}

function restoreHalfLostPlayerHp(){
  const lostHp = Math.max(0, state.hpMax - state.hp);
  const recoveredHp = Math.min(lostHp, Math.ceil(lostHp / 2));
  if (recoveredHp > 0){
    state.hp += recoveredHp;
    renderHp();
  }
  return recoveredHp;
}

function punchBossClone(clone){
  if (!state.bossActive || !clone || !clone.userData.alive) return;
  const dx = clone.position.x - state.pos.x;
  const dz = clone.position.z - state.pos.z;
  if (Math.hypot(dx, dz) > BOSS_PUNCH_RANGE ||
      !inAttackArc(clone.position.x, clone.position.z)){
    toast('你没能打中 Boss 分身。', 1100);
    return;
  }
  if (playerTimeStopRemaining > 0){
    if (getRealTimeSeconds() - clone.userData.lastDamageRealTime <
        playerBossHitInterval(BOSS_PUNCH_COOLDOWN)) return;
    clone.userData.lastDamageRealTime = getRealTimeSeconds();
    clone.userData.lastHitAt = state.worldTime;
  } else {
    if (state.worldTime - clone.userData.lastHitAt <
        playerBossHitInterval(BOSS_PUNCH_COOLDOWN)) return;
    clone.userData.lastHitAt = state.worldTime;
  }
  audio.punch();
  kickView(0.05, (Math.random() - 0.5) * 0.05);
  hitStop = 0.075;
  damageBossClone(clone, 1);
}

function chooseBossCloneArtilleryPosition(existing){
  let fallback = null;
  let fallbackSpacing = -1;
  for (let attempt = 0; attempt < 160; attempt++){
    const x = -6.7 + Math.random() * 13.4;
    const z = -5.7 + Math.random() * 11.4;
    if (collides(x, z, 0.45) ||
        Math.hypot(x - state.pos.x, z - state.pos.z) < 1.8){
      continue;
    }
    const spacing = existing.length
      ? Math.min(...existing.map(point => Math.hypot(x - point.x, z - point.z)))
      : Infinity;
    if (spacing > fallbackSpacing){
      fallback = { x, z };
      fallbackSpacing = spacing;
    }
    if (spacing >= BOSS_CLONE_ARTILLERY_MIN_SPACING) return { x, z };
  }
  return fallback;
}

function createBossCloneArtilleryMarker(position){
  const group = new THREE.Group();
  const radius = BOSS_CLONE_ARTILLERY_RADIUS;
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 24),
    new THREE.MeshBasicMaterial({
      color: 0xff3d24, transparent: true, opacity: 0.52,
      depthWrite: false, side: THREE.DoubleSide
    })
  );
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.035;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.78, radius, 24),
    new THREE.MeshBasicMaterial({
      color: 0xffe890, transparent: true, opacity: 0.95,
      depthWrite: false, side: THREE.DoubleSide
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  const column = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 3.8, 24, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xff2415, transparent: true, opacity: 0.24,
      depthWrite: false, side: THREE.DoubleSide
    })
  );
  column.position.y = 1.9;
  const outerRing = new THREE.Mesh(
    new THREE.RingGeometry(radius * 1.1, radius * 1.2, 24),
    new THREE.MeshBasicMaterial({
      color: 0xfff36c, transparent: true, opacity: 0.9,
      depthWrite: false, side: THREE.DoubleSide
    })
  );
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = 0.065;
  group.add(disc, ring, column, outerRing);
  group.position.set(
    position.x, terrainHeightAt(position.x, position.z), position.z
  );
  scene.add(group);
  addBossReplayActor(group, 'visual');
  bossCloneArtilleryTargets.push({
    group, x: position.x, z: position.z,
    time: BOSS_CLONE_ARTILLERY_WARNING
  });
}

function launchBossCloneArtillery(clone){
  const targetCount = Math.min(
    BOSS_CLONE_ARTILLERY_MAX_TARGETS,
    Math.max(1, Math.ceil(finalBossHp / 10))
  );
  if (clone){
    clone.userData.cannonAimUntil =
      state.worldTime + BOSS_CLONE_ARTILLERY_WARNING;
    clone.userData.equipment.rotation.x = -Math.PI / 2;
    clone.updateMatrixWorld(true);
    spawnBossCloneArtilleryLaunch(clone);
  }
  const positions = [];
  for (let i = 0; i < targetCount; i++){
    const position = chooseBossCloneArtilleryPosition(positions);
    if (!position) break;
    positions.push(position);
    createBossCloneArtilleryMarker(position);
  }
  if (positions.length){
    toast(
      `🚨举炮分身朝天发射巨型炮弹！${positions.length} 个轰炸区将在 ${BOSS_CLONE_ARTILLERY_WARNING} 秒后爆炸，立刻离开红色巨型警示圈！`,
      5600, 'right'
    );
    audio.beep(180, 0.32, 0.08, 'sawtooth');
  }
}

function createBossCloneArtilleryShellVisual(){
  const object = new THREE.Group();
  const center = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 16, 12),
    new THREE.MeshStandardMaterial({
      color: 0x28211e, emissive: 0xff2610, emissiveIntensity: 1.5,
      roughness: 0.35
    })
  );
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(0.78, 12, 10),
    new THREE.MeshBasicMaterial({
      color: 0xff361b, transparent: true, opacity: 0.55,
      blending: THREE.AdditiveBlending, depthWrite: false
    })
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.9, 0.1, 8, 24),
    new THREE.MeshBasicMaterial({
      color: 0xffffa0, transparent: true, opacity: 1,
      depthWrite: false
    })
  );
  ring.rotation.x = -Math.PI / 2;
  object.add(center, glow, ring);
  return { object, center, glow, ring };
}

function spawnBossCloneArtilleryLaunch(clone){
  const shell = createBossCloneArtilleryShellVisual();
  const muzzle = clone.userData.cannonMuzzle;
  const origin = muzzle
    ? muzzle.getWorldPosition(new THREE.Vector3())
    : clone.position.clone().add(new THREE.Vector3(0, 1.8, 0));
  shell.object.position.copy(origin);
  scene.add(shell.object);
  addBossReplayActor(shell.object, 'visual');
  bossCloneArtilleryShells.push({
    ...shell, x: origin.x, z: origin.z, groundHeight: 0,
    speed: 8, targetY: ROOM_H - 0.3, phase: 'launching', life: 0
  });
}

function spawnBossCloneArtilleryShell(x, z){
  const shell = createBossCloneArtilleryShellVisual();
  shell.object.position.set(x, ROOM_H - 0.15, z);
  scene.add(shell.object);
  addBossReplayActor(shell.object, 'visual');
  bossCloneArtilleryShells.push({
    ...shell, x, z, groundHeight: terrainHeightAt(x, z),
    speed: 9.5, phase: 'falling', life: 0
  });
}

function impactBossCloneArtillery(shell){
  const horizontalDistance = Math.hypot(
    state.pos.x - shell.x, state.pos.z - shell.z
  );
  if (horizontalDistance <= BOSS_CLONE_ARTILLERY_RADIUS &&
      Math.abs(playerFeetHeight() - shell.groundHeight) <= 1.2 &&
      !playerInvulnerable(state.worldTime)){
    if (!state.hpVisible) revealHp();
    state.lastDamageAt = state.worldTime;
    if (!damagePlayer(
      null, state.worldTime,
      `巨型天降炮弹命中！受到 ${BOSS_CLONE_ARTILLERY_DAMAGE} 格伤害。`,
      BOSS_CLONE_ARTILLERY_DAMAGE
    )){
      endByGuards();
    }
  }
  shell.phase = 'impact';
  shell.life = 0.34;
  shell.object.position.y = shell.groundHeight + 0.12;
  shell.object.scale.setScalar(1);
  audio.beep(55, 0.35, 0.1, 'sawtooth');
}

function updateBossCloneArtillery(dt){
  for (let i = bossCloneArtilleryTargets.length - 1; i >= 0; i--){
    const target = bossCloneArtilleryTargets[i];
    target.time -= dt;
    const pulse = 0.5 + 0.5 * Math.sin((BOSS_CLONE_ARTILLERY_WARNING - target.time) * 17);
    target.group.children[0].material.opacity = 0.3 + pulse * 0.42;
    target.group.children[1].material.opacity = 0.55 + pulse * 0.45;
    target.group.children[2].material.opacity = 0.1 + pulse * 0.36;
    target.group.children[3].material.opacity = 0.38 + pulse * 0.6;
    if (target.time > 0) continue;
    disposeBossCloneObject(target.group);
    bossCloneArtilleryTargets.splice(i, 1);
    spawnBossCloneArtilleryShell(target.x, target.z);
  }
  for (let i = bossCloneArtilleryShells.length - 1; i >= 0; i--){
    const shell = bossCloneArtilleryShells[i];
    if (shell.phase === 'launching'){
      shell.object.position.y += shell.speed * dt;
      if (shell.object.position.y >= shell.targetY){
        disposeBossCloneObject(shell.object);
        bossCloneArtilleryShells.splice(i, 1);
      }
    } else if (shell.phase === 'falling'){
      shell.object.position.y -= shell.speed * dt;
      if (shell.object.position.y <= shell.groundHeight + 0.24){
        impactBossCloneArtillery(shell);
      }
    } else {
      shell.life -= dt;
      const progress = clamp(1 - shell.life / 0.34, 0, 1);
      shell.object.scale.setScalar(1 + progress * 2);
      shell.center.material.opacity = 0.9 * (1 - progress);
      shell.glow.material.opacity = 0.55 * (1 - progress);
      shell.ring.material.opacity = 0.9 * (1 - progress);
      if (shell.life <= 0){
        disposeBossCloneObject(shell.object);
        bossCloneArtilleryShells.splice(i, 1);
      }
    }
  }
}

function updateBossClones(dt, t){
  updateBossClonePotionProjectiles(dt);
  if (!bossClones.length) return;
  for (const clone of bossClones){
    if (!clone.userData.alive) continue;
    const target = getHostileFactionTarget(
      clone, bossPlayerCanDetect(clone)
    );
    const targetPosition = factionTargetPosition(target);
    const dx = targetPosition ? targetPosition.x - clone.position.x : 0;
    const dz = targetPosition ? targetPosition.z - clone.position.z : 0;
    clone.rotation.y = Math.atan2(dx, dz);
    updateBossGroundHeight(clone, dt);
    clone.userData.eye.color.setHex(
      Math.sin(t * 5) > 0 ? 0xffffff : 0xffb84a
    );
    if (clone.userData.equipment){
      clone.userData.equipment.rotation.x =
        state.worldTime < clone.userData.cannonAimUntil ? -Math.PI / 2 : 0;
    }
    updateBossActorMelee(
      clone, dt, t, dt * enemySlowMultiplier(clone.userData), true
    );
    if (state.ended) return;
    if (state.worldTime < (clone.userData.speedBoostUntil || 0)){
      clone.userData.nextAbilityAt -= dt;
    }
    updateBossCloneAbilityFeedback(clone, t);
    if (state.worldTime < clone.userData.nextAbilityAt) continue;
    if (clone.userData.role === 'flag'){
      summonBossGuards(BOSS_CLONE_SUMMON_MULTIPLIER, BOSS_CLONE_MINION_CAP);
    } else if (clone.userData.role === 'cannon'){
      launchBossCloneArtillery(clone);
    } else {
      const effects = ['speed', 'heal', 'slow', 'weakness'];
      const effect = effects[Math.floor(Math.random() * effects.length)];
      applyBossClonePotionEffect(effect, clone.position);
    }
    clone.userData.nextAbilityAt =
      state.worldTime + clone.userData.abilityCooldownDuration;
  }
  updateBossCloneArtillery(dt);
}

function isBossDeathAnimationActive(){
  return bossDeathAnimation !== null;
}

function isBossCinematicActive(){
  return isBossIntroActive() || isBossDeathAnimationActive();
}

function clearBossDeathEffect(){
  bossDeathAnimation = null;
  bossPostDeathShakeActive = false;
  bossPostDeathShakeTime = 0;
  clearBossDustEffect();
  camera.position.set(state.pos.x, state.pos.y, state.pos.z);
  camera.rotation.set(state.pitch, state.yaw, 0, 'YXZ');
}

function ensureBossDustEffect(){
  if (bossDustPoints) return;
  const geometry = new THREE.BufferGeometry();
  bossDustPositions = new Float32Array(BOSS_DUST_PARTICLE_CAP * 3);
  bossDustSizes = new Float32Array(BOSS_DUST_PARTICLE_CAP);
  bossDustOpacities = new Float32Array(BOSS_DUST_PARTICLE_CAP);
  for (let index = 0; index < BOSS_DUST_PARTICLE_CAP; index++){
    bossDustPositions[index * 3 + 1] = -100;
  }
  geometry.setAttribute(
    'position', new THREE.BufferAttribute(bossDustPositions, 3)
  );
  geometry.setAttribute('size', new THREE.BufferAttribute(bossDustSizes, 1));
  geometry.setAttribute(
    'opacity', new THREE.BufferAttribute(bossDustOpacities, 1)
  );
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute float size;
      attribute float opacity;
      varying float vOpacity;
      void main(){
        vOpacity = opacity;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp(size * (4.0 / max(1.0, -mvPosition.z)), 1.0, 7.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying float vOpacity;
      void main(){
        float edge = 1.0 - smoothstep(
          0.18, 0.5, length(gl_PointCoord - vec2(0.5))
        );
        gl_FragColor = vec4(0.78, 0.75, 0.68, vOpacity * edge);
      }
    `
  });
  bossDustPoints = new THREE.Points(geometry, material);
  bossDustPoints.frustumCulled = false;
  scene.add(bossDustPoints);
}

function clearBossDustEffect(){
  if (bossDustPoints){
    scene.remove(bossDustPoints);
    bossDustPoints.geometry.dispose();
    bossDustPoints.material.dispose();
  }
  bossDustPoints = null;
  bossDustPositions = null;
  bossDustSizes = null;
  bossDustOpacities = null;
  bossDustSpawnAccumulator = 0;
  for (const particle of bossDustParticles) particle.active = false;
}

function spawnBossDustParticle(){
  const particle = bossDustParticles.find(item => !item.active);
  if (!particle) return;

  const halfWidth = ROOM_W / 2 - 0.08;
  const halfDepth = ROOM_D / 2 - 0.08;
  if (Math.random() < 0.65){
    particle.x = (Math.random() * 2 - 1) * halfWidth;
    particle.y = ROOM_H - 0.06;
    particle.z = (Math.random() * 2 - 1) * halfDepth;
  } else {
    const side = Math.floor(Math.random() * 4);
    particle.y = 2.4 + Math.random() * (ROOM_H - 2.5);
    if (side === 0){
      particle.x = -halfWidth;
      particle.z = (Math.random() * 2 - 1) * halfDepth;
    } else if (side === 1){
      particle.x = halfWidth;
      particle.z = (Math.random() * 2 - 1) * halfDepth;
    } else if (side === 2){
      particle.x = (Math.random() * 2 - 1) * halfWidth;
      particle.z = -halfDepth;
    } else {
      particle.x = (Math.random() * 2 - 1) * halfWidth;
      particle.z = halfDepth;
    }
  }
  particle.vx = (Math.random() - 0.5) * 0.24;
  particle.vy = -(0.15 + Math.random() * 0.4);
  particle.vz = (Math.random() - 0.5) * 0.24;
  particle.age = 0;
  particle.life = 2.6 + Math.random() * 1.8;
  particle.size = 3 + Math.random() * 4;
  particle.active = true;
}

function startBossDustEffect(){
  if (lowFpsHitEffectsDisabled) return;
  ensureBossDustEffect();
  bossDustSpawnAccumulator = 0;
  for (let count = 0; count < 12; count++) spawnBossDustParticle();
  updateBossDustAttributes();
}

function updateBossDustAttributes(){
  if (!bossDustPoints) return;
  const positionAttribute = bossDustPoints.geometry.getAttribute('position');
  const sizeAttribute = bossDustPoints.geometry.getAttribute('size');
  const opacityAttribute = bossDustPoints.geometry.getAttribute('opacity');
  for (let index = 0; index < BOSS_DUST_PARTICLE_CAP; index++){
    const particle = bossDustParticles[index];
    const offset = index * 3;
    bossDustPositions[offset] = particle.x;
    bossDustPositions[offset + 1] = particle.y;
    bossDustPositions[offset + 2] = particle.z;
    bossDustSizes[index] = particle.size;
    const fadeIn = Math.min(1, particle.age / 0.2);
    const fadeOut = Math.min(1, (particle.life - particle.age) / 0.7);
    bossDustOpacities[index] = particle.active
      ? 0.62 * fadeIn * fadeOut : 0;
  }
  positionAttribute.needsUpdate = true;
  sizeAttribute.needsUpdate = true;
  opacityAttribute.needsUpdate = true;
}

function updateBossDustEffect(dt){
  if (lowFpsHitEffectsDisabled) return;
  ensureBossDustEffect();
  bossDustSpawnAccumulator += dt * BOSS_DUST_EMIT_RATE;
  const spawnCount = Math.floor(bossDustSpawnAccumulator);
  bossDustSpawnAccumulator -= spawnCount;
  for (let count = 0; count < spawnCount; count++){
    spawnBossDustParticle();
  }

  for (let index = 0; index < BOSS_DUST_PARTICLE_CAP; index++){
    const particle = bossDustParticles[index];
    if (!particle.active) continue;
    particle.age += dt;
    if (particle.age >= particle.life){
      particle.active = false;
      particle.y = -100;
      continue;
    }
    particle.vy -= BOSS_DUST_GRAVITY * dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.z += particle.vz * dt;
  }
  updateBossDustAttributes();
}

function startBossDeathAnimation(){
  if (!finalBoss) return;
  const firstDebrisIndex = debrisList.length;
  spawnBodyDebris(finalBoss, { speed: 4.5 });
  for (let index = firstDebrisIndex; index < debrisList.length; index++){
    addBossReplayActor(debrisList[index].mesh, 'visual');
  }
  scene.remove(finalBoss);
  finalBoss.userData.alive = false;
  bossDeathAnimation = {
    elapsed: 0,
    duration: BOSS_DEATH_SHATTER_DURATION
  };
}

function finishBossDeathAnimation(){
  if (!bossDeathAnimation) return;
  bossDeathAnimation = null;
  bossPostDeathShakeActive = true;
  bossPostDeathShakeTime = 0;
  startBossDustEffect();
  state.bossActive = false;
  bossAggroAfterRewind = false;
  if (finalBoss) finalBoss.userData.alive = false;
  beginBossTerrainRestore();
  clearBossZone();
  clearBossDeskMotion();
  removeBossMinions();
  renderBossHud();
  audio.beep(660, 0.2, 0.06, 'sine');
  setTimeout(() => audio.beep(990, 0.35, 0.05, 'sine'), 180);
  toast('最终守卫倒下了。', 2600);
  camera.position.set(state.pos.x, state.pos.y, state.pos.z);
  camera.rotation.set(state.pitch, state.yaw, 0, 'YXZ');
  openFinalDoor();
}

function updateBossDeathAnimation(dt){
  if (!bossDeathAnimation || !finalBoss) return;
  const animation = bossDeathAnimation;
  animation.elapsed += dt;
  const shake = clamp(animation.elapsed / animation.duration, 0, 1);
  if (shake > 0){
    const time = animation.elapsed;
    const amount = shake * 0.08;
    camera.position.set(
      state.pos.x + Math.sin(time * 37) * amount,
      state.pos.y + Math.abs(Math.sin(time * 31)) * amount * 0.35,
      state.pos.z + Math.sin(time * 29 + 0.7) * amount
    );
    camera.rotation.set(
      state.pitch + Math.sin(time * 33) * amount * 0.45,
      state.yaw + Math.cos(time * 27) * amount * 0.3,
      Math.sin(time * 24) * amount * 0.2,
      'YXZ'
    );
  } else {
    camera.position.set(state.pos.x, state.pos.y, state.pos.z);
    camera.rotation.set(state.pitch, state.yaw, 0, 'YXZ');
  }

  if (animation.elapsed >= animation.duration) finishBossDeathAnimation();
}

function updateBossPostDeathShake(dt){
  if (!bossPostDeathShakeActive) return;
  if (state.dreamWorldActive || state.ended){
    bossPostDeathShakeActive = false;
    clearBossDustEffect();
    return;
  }
  if (state.view !== 'world' || !state.doorOpen) return;
  if (!shakeEnabled){
    clearBossDustEffect();
    camera.position.set(state.pos.x, state.pos.y, state.pos.z);
    camera.rotation.set(state.pitch, state.yaw, 0, 'YXZ');
    return;
  }
  bossPostDeathShakeTime += dt;
  const time = bossPostDeathShakeTime;
  const amount = 0.08;
  camera.position.set(
    state.pos.x + Math.sin(time * 37) * amount,
    state.pos.y + Math.abs(Math.sin(time * 31)) * amount * 0.35,
    state.pos.z + Math.sin(time * 29 + 0.7) * amount
  );
  camera.rotation.set(
    state.pitch + Math.sin(time * 33) * amount * 0.45,
    state.yaw + Math.cos(time * 27) * amount * 0.3,
    Math.sin(time * 24) * amount * 0.2,
    'YXZ'
  );
  updateBossDustEffect(dt);
}

function startFinalBoss(directStart = false){
  if (state.ended || state.bossActive || !bossChallengeEnabled) return;
  clearBossDeathEffect();
  clearBossClones();
  clearBossLastStand();
  clearBossBlind();
  clearBossBluebirds();
  clearBossTerrain();
  disposeBossMetroMotion();
  bossAggroAfterRewind = false;
  bossFlaggerSpawnCooldown = 0;
  state.bossBattleGuardKills = 0;
  state.bossActive = true;
  state.doorOpen = false;
  finalBossHp = bossTotalHp();
  bossPhase = 1;
  finalBossLastHitAt = -Infinity;
  finalBossLastDamageRealTime = -Infinity;
  finalBossLastPunchRealTime = -Infinity;
  bossRecentHits = [];
  bossInvulnerableUntil = 0;
  bossSummonsStarted = false;
  bossShieldPityKills = 0;
  bossBattleTime = 0;
  bossCloneRoleCursor = Math.floor(Math.random() * BOSS_CLONE_ROLES.length);
  bossCloneSpawnIn = Infinity;
  bossBlindTime = 0;
  bossBluebirdSpawnIn = Infinity;
  bossBluebirdFlockSize = BOSS_BLUEBIRD_INITIAL_FLOCK_SIZE;
  bossMetroCooldown = Infinity;
  bossSpeedBoostUntil = 0;
  bossWanderTarget = null;
  bossWanderUntil = 0;
  finalBoss = buildFinalBoss();
  startBossIntro();
  const config = getBossPhaseConfig();
  bossSummonIn = config.summonEvery;
  bossZoneIn = Infinity;
  bossTerrainIn = Infinity;
  bossDeskIn = Infinity;
  bossChargeIn = config.chargeEvery;
  bossMelee = null;
  bossMeleeCooldown = 0;
  renderBossHud();
  startBossReplayRecording(finalBoss);
  if (!directStart){
    toast('第 200 名保安倒下了。', 2400, 'right');
  }
  audio.beep(110, 0.55, 0.08, 'sawtooth');
  setTimeout(() => audio.beep(72, 0.8, 0.07, 'sawtooth'), 300);
}

function punchFinalBoss(){
  if (!isFinalBossCollisionActive()) return;
  const dx = finalBoss.position.x - state.pos.x;
  const dz = finalBoss.position.z - state.pos.z;
  if (Math.hypot(dx, dz) > BOSS_PUNCH_RANGE ||
      !inAttackArc(finalBoss.position.x, finalBoss.position.z)){
    toast('你没能打中最终守卫。', 1100);
    return;
  }
  const nowRealTime = getRealTimeSeconds();
  if (playerTimeStopRemaining > 0){
    if (nowRealTime - finalBossLastPunchRealTime <
        playerBossHitInterval(BOSS_PUNCH_COOLDOWN)) return;
  } else if (state.worldTime - finalBossLastHitAt <
      playerBossHitInterval(BOSS_PUNCH_COOLDOWN)) return;
  finalBossLastPunchRealTime = nowRealTime;
  finalBossLastHitAt = state.worldTime;
  audio.punch();
  kickView(0.05, (Math.random() - 0.5) * 0.05);
  hitStop = 0.075;
  const hitBoss = finalBoss;
  const hitBossRotationBeforeHit = hitBoss.rotation.y;
  if (damageFinalBoss(1) && finalBoss === hitBoss){
    hitBoss.rotation.y = playerTimeStopRemaining > 0
      ? hitBossRotationBeforeHit
      : Math.atan2(-dx, -dz);
    showHitCooldownOutline(hitBoss);
  }
}

function damageFinalBoss(damage = 1){
  if (!state.bossActive || isBossDeathAnimationActive() || !finalBoss ||
      !finalBoss.userData.alive || damage <= 0) return false;
  if (bossLastStandPhase !== 'inactive') return false;
  if (playerTimeStopRemaining > 0){
    const now = getRealTimeSeconds();
    if (now - finalBossLastDamageRealTime <
        playerBossHitInterval(BOSS_PUNCH_COOLDOWN)) return false;
  }
  if (bossPhase >= 2 && state.worldTime < bossInvulnerableUntil){
    return false;
  }
  const previousPhase = bossPhase;
  const weaknessMultiplier = state.worldTime < (finalBoss.userData.weaknessUntil || 0)
    ? 1.5 : 1;
  const scaledDamage = weaknessMultiplier > 1
    ? Math.ceil(damage * weaknessMultiplier)
    : Math.floor(damage);
  if (!bossLastStandUsed &&
      finalBossHp > BOSS_LAST_STAND_TRIGGER_HP &&
      finalBossHp - scaledDamage <= BOSS_LAST_STAND_TRIGGER_HP){
    finalBossHp = BOSS_LAST_STAND_TRIGGER_HP;
    bossRecentHits = [];
    syncBossPhase(previousPhase);
    startBossLastStand();
    return true;
  }
  const appliedDamage = Math.min(scaledDamage, finalBossHp);
  finalBossHp = Math.max(0, finalBossHp - appliedDamage);
  finalBossLastDamageRealTime = getRealTimeSeconds();
  if (bossPhase >= 2){
    bossRecentHits = bossRecentHits.filter(
      hit => state.worldTime - hit.time <= BOSS_RAPID_DAMAGE_WINDOW
    );
    bossRecentHits.push({ time: state.worldTime, damage: appliedDamage });
  }
  renderBossHud();
  if (finalBossHp <= 0){
    defeatFinalBoss();
  } else if (bossPhase >= 2 &&
      bossRecentHits.reduce((total, hit) => total + hit.damage, 0) >= BOSS_RAPID_DAMAGE_POINTS){
    bossRecentHits = [];
    bossInvulnerableUntil = state.worldTime + BOSS_INVULNERABLE_DURATION;
    toast('最终守卫受到猛烈攻击，进入短暂无敌状态！', 2400);
    renderBossHud();
  }
  if (finalBossHp > 0){
    syncBossPhase(previousPhase);
    notifyPharmacistNearbyDamage(finalBoss.position, finalBoss);
  }
  return true;
}

function removeBossMinions(){
  for (const guard of securityGuards){
    if (!guard.userData.bossMinion) continue;
    guard.userData.alive = false;
    disposeHitCooldownOutline(guard.group);
    disposePlayerFriendlyGuardTint(guard);
    scene.remove(guard.group);
  }
  pruneDeadGuards();
}

function cleanupFinalBoss(){
  clearBossLastStand();
  clearBossClones();
  clearBossBluebirds();
  disposeBossMetroMotion();
  bossMetroCooldown = Infinity;
  state.bossActive = false;
  bossAggroAfterRewind = false;
  bossRecentHits = [];
  bossInvulnerableUntil = 0;
  bossSpeedBoostUntil = 0;
  bossWanderTarget = null;
  bossWanderUntil = 0;
  clearBossBlind();
  renderBossStamina();
  bossMelee = null;
  bossMeleeCooldown = 0;
  clearBossCharge();
  if (finalBoss){
    disposeHitCooldownOutline(finalBoss);
    scene.remove(finalBoss);
    finalBoss = null;
  }
  clearBossZone();
  clearBossTerrain();
  clearBossDeskMotion();
  removeBossMinions();
  renderBossHud();
}

function defeatFinalBoss(){
  if (!state.bossActive || isBossDeathAnimationActive()) return;
  clearBossLastStand();
  clearBossClones();
  clearBossBluebirds();
  disposeBossMetroMotion();
  bossMetroCooldown = Infinity;
  bossAggroAfterRewind = false;
  bossRecentHits = [];
  bossInvulnerableUntil = 0;
  bossSpeedBoostUntil = 0;
  clearBossCannonAttacks();
  clearBossBlind();
  renderBossStamina();
  bossMelee = null;
  bossMeleeCooldown = 0;
  clearBossCharge();
  removeBossMinions();
  renderBossHud();
  startBossDeathAnimation();
}

function countBossMinions(){
  let count = 0;
  for (const guard of securityGuards){
    if (guard.userData.alive && guard.userData.bossMinion) count++;
  }
  return count;
}

  function bossDeskCanOccupy(x, z, desk, checkPlayer = true){
    const obstacle = desk.userData.collisionObstacle;
    if (Math.abs(x) > 7.0 || Math.abs(z) > 6.0) return false;
    if (terrainOverlapsRect(x, z, obstacle.hw, obstacle.hd, 0.05)) return false;
    if (finalBoss &&
        Math.abs(x - finalBoss.position.x) < obstacle.hw + 0.55 &&
        Math.abs(z - finalBoss.position.z) < obstacle.hd + 0.55) return false;
    for (const other of obstacles){
      if (other === obstacle) continue;
      if (Math.abs(x - other.x) < obstacle.hw + other.hw &&
          Math.abs(z - other.z) < obstacle.hd + other.hd) return false;
    }
    return !checkPlayer ||
      Math.abs(x - state.pos.x) >= obstacle.hw + 0.35 ||
      Math.abs(z - state.pos.z) >= obstacle.hd + 0.35;
  }

  function bossDeskRoute(start, target, desk, flexibility = 0){
    const middleX = (start.x + target.x) / 2;
    const middleZ = (start.z + target.z) / 2;
    const routes = [
      [start, target],
      [start, { x: target.x, z: start.z }, target],
      [start, { x: start.x, z: target.z }, target]
    ];
    for (let detour = 1; detour <= flexibility; detour++){
      const offset = 1.1 + detour * 0.8;
      for (const sign of [-1, 1]){
        routes.push(
          [start, { x: middleX + offset * sign, z: start.z },
            { x: middleX + offset * sign, z: target.z }, target],
          [start, { x: start.x, z: middleZ + offset * sign },
            { x: target.x, z: middleZ + offset * sign }, target]
        );
      }
    }
    for (const route of routes){
      let clear = true;
      for (let i = 1; i < route.length && clear; i++){
        const from = route[i - 1], to = route[i];
        const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.z - from.z) / 0.2));
        for (let step = 1; step <= steps; step++){
          const t = step / steps;
          if (!bossDeskCanOccupy(
            from.x + (to.x - from.x) * t,
            from.z + (to.z - from.z) * t,
            desk
          )){
            clear = false;
            break;
          }
        }
      }
      if (clear) return route.filter((point, index) => index === 0 ||
        Math.hypot(point.x - route[index - 1].x, point.z - route[index - 1].z) > 0.01);
    }
    return null;
  }

  function clearBossDeskMotion(){
    if (bossDeskMotion){
      for (const job of bossDeskMotion.jobs){
        if (job.marker) scene.remove(job.marker);
      }
    }
    bossDeskMotion = null;
    for (const desk of bossMovableDesks){
      const home = desk.userData.home;
      if (!home) continue;
      const dx = home.x - desk.position.x;
      const dz = home.z - desk.position.z;
      desk.position.set(home.x, 0, home.z);
      desk.userData.collisionObstacle.x = home.x;
      desk.userData.collisionObstacle.z = home.z;
      const occupant = desk.userData.bossOccupant;
      if (occupant && occupant.userData.state === 'seated'){
        occupant.group.position.x += dx;
        occupant.group.position.z += dz;
        if (occupant.userData.seatX !== undefined) occupant.userData.seatX += dx;
        if (occupant.userData.seatZ !== undefined) occupant.userData.seatZ += dz;
      }
    }
  }

  function startBossDeskMove(){
    const desks = bossMovableDesks.filter(desk =>
      desk.userData.home && desk.userData.collisionObstacle);
    if (!desks.length || !finalBoss) return false;
    const dx = state.pos.x - finalBoss.position.x;
    const dz = state.pos.z - finalBoss.position.z;
    const length = Math.hypot(dx, dz) || 1;
    const ux = dx / length, uz = dz / length;
    const px = -uz, pz = ux;
    const battleTime = Math.max(0, bossBattleTime || 0);
    const count = Math.min(5, desks.length,
      1 + Math.max(0, bossPhase - 2) + Math.floor(battleTime / 45));
    const flexibility = Math.min(4, bossPhase + Math.floor(battleTime / 60));
    const targetCenter = {
      x: state.pos.x - ux * 1.85,
      z: state.pos.z - uz * 1.85
    };
    const offsets = Array.from({ length: count }, (_, index) =>
      count === 1 ? 0 : (index / (count - 1) - 0.5) * Math.min(6, 2.2 + count * 0.7));
    const deskChoices = desks.slice().sort((a, b) =>
      Math.hypot(a.position.x - targetCenter.x, a.position.z - targetCenter.z) -
      Math.hypot(b.position.x - targetCenter.x, b.position.z - targetCenter.z));
    const jobs = [];
    for (let index = 0; index < count; index++){
      const offset = offsets[index];
      const targetCandidates = [];
      for (const spread of [offset, offset + 0.7, offset - 0.7, offset + 1.4, offset - 1.4]){
        for (const distance of [1.85, 2.6]){
          targetCandidates.push({
            x: clamp(state.pos.x - ux * distance + px * spread, -7, 7),
            z: clamp(state.pos.z - uz * distance + pz * spread, -6, 6)
          });
        }
      }
      let chosen = null;
      for (const desk of deskChoices){
        if (jobs.some(job => job.desk === desk)) continue;
        for (const target of targetCandidates){
          const obstacle = desk.userData.collisionObstacle;
          if (jobs.some(job =>
            Math.abs(target.x - job.target.x) < obstacle.hw * 2 &&
            Math.abs(target.z - job.target.z) < obstacle.hd * 2)) continue;
          const path = bossDeskRoute(
            { x: desk.position.x, z: desk.position.z }, target, desk, flexibility
          );
          if (path){
            chosen = { desk, target, path };
            break;
          }
        }
        if (chosen) break;
      }
      if (chosen){
        jobs.push({
          desk: chosen.desk, target: chosen.target, path: chosen.path,
          waypoint: 1, marker: null, done: false
        });
      }
    }
    if (!jobs.length){
      toast('最终守卫试图移动桌子，但路线被挡住了！', 1800);
      return false;
    }

    const warningMaterial = new THREE.MeshBasicMaterial({
      color: 0xff3e50, transparent: true, opacity: 0.8,
      side: THREE.DoubleSide, depthWrite: false
    });
    for (const job of jobs){
      job.marker = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.0, 32), warningMaterial);
      job.marker.rotation.x = -Math.PI / 2;
      job.marker.position.set(
        job.target.x, terrainHeightAt(job.target.x, job.target.z) + 0.035,
        job.target.z
      );
      scene.add(job.marker);
    }
    const battleDuration = Math.max(0, bossBattleTime || 0);
    bossDeskMotion = {
      phase: 'warning', time: BOSS_DESK_WARNING,
      jobs,
      speed: Math.min(6.5, BOSS_DESK_SPEED + (bossPhase - 2) * 0.8 + battleDuration / 55),
      flexibility
    };
    toast(`最终守卫正在操控 ${jobs.length} 张桌子！红色标记处将被阻挡。`, 2600);
    return true;
  }

  function moveBossDeskAlongPath(job, dt, speed){
    const desk = job.desk;
    let distanceLeft = speed * dt;
    while (distanceLeft > 0 && job.waypoint < job.path.length){
      const target = job.path[job.waypoint];
      const dx = target.x - desk.position.x;
      const dz = target.z - desk.position.z;
      const distance = Math.hypot(dx, dz);
      if (distance < 0.001){
        job.waypoint++;
        continue;
      }
      const step = Math.min(distance, distanceLeft);
      const x = desk.position.x + dx / distance * step;
      const z = desk.position.z + dz / distance * step;
      if (!bossDeskCanOccupy(x, z, desk)){
        job.blocked = true;
        return false;
      }
      desk.position.set(x, 0, z);
      desk.userData.collisionObstacle.x = x;
      desk.userData.collisionObstacle.z = z;
      const occupant = desk.userData.bossOccupant;
      if (occupant && occupant.userData.state === 'seated'){
        const moveX = dx / distance * step;
        const moveZ = dz / distance * step;
        occupant.group.position.x += moveX;
        occupant.group.position.z += moveZ;
        if (occupant.userData.seatX !== undefined) occupant.userData.seatX += moveX;
        if (occupant.userData.seatZ !== undefined) occupant.userData.seatZ += moveZ;
      }
      distanceLeft -= step;
      if (step >= distance - 0.001) job.waypoint++;
    }
    return job.waypoint >= job.path.length;
  }

  function updateBossDesk(dt, t, cooldownDt = dt){
    if (!bossMovableDesks.length) return;
    if (!bossDeskMotion){
      bossDeskIn -= cooldownDt;
      if (bossDeskIn <= 0){
        if (!startBossDeskMove()) bossDeskIn = 5;
        else {
          const elapsed = Math.max(0, bossBattleTime || 0);
          bossDeskIn = Math.max(8, getBossPhaseConfig().deskEvery * (1 - Math.min(0.45, elapsed / 240)));
        }
      }
      return;
    }

    const motion = bossDeskMotion;
    for (const job of motion.jobs){
      if (!job.marker) continue;
      const pulse = 0.5 + 0.5 * Math.sin(t * 9);
      job.marker.material.opacity = 0.4 + pulse * 0.5;
      job.marker.scale.setScalar(0.9 + pulse * 0.15);
    }
    if (motion.phase === 'warning'){
      motion.time -= dt;
      if (motion.time <= 0){
        motion.phase = 'slide';
        toast(`${motion.jobs.length} 张桌子开始移动！注意躲避。`, 1800);
      }
    } else if (motion.phase === 'slide'){
      for (const job of motion.jobs){
        if (job.done) continue;
        job.blocked = false;
        job.done = moveBossDeskAlongPath(job, dt, motion.speed);
        if (job.blocked){
          const route = bossDeskRoute(
            { x: job.desk.position.x, z: job.desk.position.z },
            job.target, job.desk, motion.flexibility
          );
          if (route){
            job.path = route;
            job.waypoint = 1;
          }
        }
      }
      if (motion.jobs.every(job => job.done)){
        motion.phase = 'hold';
        motion.time = BOSS_DESK_HOLD;
        for (const job of motion.jobs){
          if (job.marker){
            scene.remove(job.marker);
            job.marker = null;
          }
        }
        toast('桌子挡住了去路！绕行或跳过去，数秒后会归位。', 2400);
      }
    } else if (motion.phase === 'hold'){
      motion.time -= dt;
      if (motion.time <= 0){
        for (const job of motion.jobs){
          const home = job.desk.userData.home;
          job.path = bossDeskRoute(
            { x: job.desk.position.x, z: job.desk.position.z },
            home, job.desk, motion.flexibility
          );
          job.waypoint = 1;
          job.done = !job.path;
        }
        motion.phase = 'return';
      }
    } else if (motion.phase === 'return'){
      for (const job of motion.jobs){
        if (job.done) continue;
        if (!job.path){
          const home = job.desk.userData.home;
          job.path = bossDeskRoute(
            { x: job.desk.position.x, z: job.desk.position.z },
            home, job.desk, motion.flexibility
          );
          job.waypoint = 1;
        }
        if (job.path){
          job.blocked = false;
          job.done = moveBossDeskAlongPath(job, dt, motion.speed);
          if (job.blocked){
            const home = job.desk.userData.home;
            const route = bossDeskRoute(
              { x: job.desk.position.x, z: job.desk.position.z },
              home, job.desk, motion.flexibility
            );
            if (route){
              job.path = route;
              job.waypoint = 1;
            } else {
              job.path = null;
            }
          }
        }
      }
      if (motion.jobs.every(job => job.done)){
        clearBossDeskMotion();
      }
    }
  }
function summonBossGuards(countMultiplier = 1, minionCap = BOSS_MINION_CAP){
  pruneDeadGuards();
  const config = getBossPhaseConfig();
  const count = Math.min(
    config.summonCount * countMultiplier,
    minionCap - countBossMinions()
  );
  if (count <= 0) return;
  bossSummonsStarted = true;
  const reservedPositions = [];
  let spawned = 0;

  for (let i = 0; i < count; i++){
    const position = findGuardSpawnPosition(4.5, reservedPositions);
    if (!position) continue;
    reservedPositions.push(position);
    const guard = buildSecurityGuard(position.x, position.z);
    guard.userData = {
      speed: GUARD_SPEED_BASE + 0.22,
      alive: true,
      bossMinion: true
    };
    securityGuards.push(guard);
    addBossReplayActor(guard, 'guard');
    spawned++;
  }
  if (!spawned){
    toast('最终守卫暂时找不到安全位置召唤保安。', 1800, 'right');
    return;
  }
  toast(`最终守卫召来了 ${spawned} 名保安！`, 1800, 'right');
  audio.beep(175, 0.25, 0.06, 'sawtooth');
}

function countLivingBossEliteGuards(type){
  return securityGuards.reduce((count, guard) =>
    count + (guard.userData.alive && guard.userData[type] ? 1 : 0), 0
  );
}

function bossEliteSpawnLimit(){
  return bossEliteCountLimit + (
    bossLastStandPhase !== 'inactive' ? BOSS_LAST_STAND_ELITE_CAP_BONUS : 0
  );
}

function guardsShareFlaggerFaction(flagger, guard){
  const flaggerCharmed = guardBelongsToPlayerFaction(flagger);
  if (flaggerCharmed !== guardBelongsToPlayerFaction(guard)) return false;
  if (!flaggerCharmed || !isPvpGameActive()) return true;
  const flaggerRole = flagger.userData.charmedByRole || pvpSession.role;
  const guardRole = guard.userData.charmedByRole || pvpSession.role;
  return flaggerRole === guardRole;
}

function isGuardProtectedByBossFlag(guard, flaggers = securityGuards){
  if (!guard || guard.userData.bossFlagger) return false;
  return flaggers.some(flagger => {
    if (!flagger.userData.alive || !flagger.userData.bossFlagger ||
        !guardsShareFlaggerFaction(flagger, guard)) return false;
    const shieldRadius = enemySlowMultiplier(flagger.userData) === 1
      ? BOSS_FLAGGER_SHIELD_RADIUS
      : BOSS_FLAGGER_SLOWED_SHIELD_RADIUS;
    return Math.hypot(
      guard.group.position.x - flagger.group.position.x,
      guard.group.position.z - flagger.group.position.z
    ) <= shieldRadius;
  });
}

function canRefreshPreBossElite(){
  return preBossEliteEnabled && state.started && state.teacherDown &&
    !state.bossActive && !state.doorOpen && !state.ended;
}

function countLivingPharmacists(){
  return securityGuards.reduce((count, guard) =>
    count + (guard.userData.alive && guard.userData.pharmacist ? 1 : 0), 0
  );
}

function summonBossPharmacist(){
  if ((!state.bossActive && !canRefreshPreBossElite()) ||
      countLivingPharmacists() >= bossEliteSpawnLimit()) return false;
  const position = findGuardSpawnPosition(
    state.bossActive ? 4.5 : GUARD_SPAWN_DIST, []
  );
  if (!position) return false;
  const speedBonus = state.bossActive ? 0 : Math.min(0.35, state.guardKills * 0.04);
  summonPharmacistGuard(
    position, state.bossActive,
    GUARD_SPEED_BASE + PHARMACIST_SPEED_BONUS + speedBonus
  );
  toast('药剂师保安现身！', 2200, 'right');
  audio.beep(210, 0.25, 0.06, 'square');
  return true;
}

function summonBossEliteGuard(){
  if ((!state.bossActive && !canRefreshPreBossElite()) ||
      countLivingBossEliteGuards('bossFlagger') >= bossEliteSpawnLimit()) return false;
  const position = findGuardSpawnPosition(GUARD_SPAWN_DIST, []);
  if (!position) return false;

  const guard = buildSecurityGuard(position.x, position.z);
  guard.userData = {
    speed: GUARD_SPEED_BASE + 0.22,
    alive: true,
    bossElite: true,
    bossFlagger: true,
    bossMinion: state.bossActive,
    eliteHp: 4,
    eliteHpMax: 4
  };
  addBossEliteFlag(guard.group);
  securityGuards.push(guard);
  addBossReplayActor(guard, 'guard');
  toast('精英保安举旗现身！他需要命中 4 次；在他倒下前，其他保安不会受伤。', 4200, 'right');
  audio.beep(230, 0.3, 0.07, 'square');
  return true;
}

function summonBossCannonGuard(){
  if ((!state.bossActive && !canRefreshPreBossElite()) ||
      countLivingBossEliteGuards('bossCannon') >= bossEliteSpawnLimit()) return false;
  const position = findGuardSpawnPosition(GUARD_SPAWN_DIST, []);
  if (!position) return false;

  const guard = buildSecurityGuard(position.x, position.z);
  const firstCooldown = BOSS_CANNON_FIRST_SHOT_DELAY_MIN +
    Math.random() * (
      BOSS_CANNON_FIRST_SHOT_DELAY_MAX -
      BOSS_CANNON_FIRST_SHOT_DELAY_MIN
    );
  guard.userData = {
    speed: GUARD_SPEED_BASE + 0.22,
    alive: true,
    bossElite: true,
    bossCannon: true,
    bossMinion: state.bossActive,
    eliteHp: 4,
    eliteHpMax: 4,
    cannonCooldown: firstCooldown,
    cannonCooldownDuration: firstCooldown,
    cannonFlashTime: 0
  };
  createEliteCooldownDisplay(guard);
  const cannon = addBossEliteCannon(guard.group);
  guard.cannon = cannon;
  guard.cannonMuzzle = cannon.userData.muzzle;
  securityGuards.push(guard);
  addBossReplayActor(guard, 'guard');
  toast('精英保安举炮现身！他会保持距离并每 5 秒发射炮弹，注意躲避。', 4200, 'right');
  audio.beep(190, 0.3, 0.07, 'square');
  return true;
}

function addBossEliteFlag(group){
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.045, 1.65, 8),
    new THREE.MeshStandardMaterial({ color: 0xd9dce5, metalness: 0.65, roughness: 0.4 })
  );
  pole.position.set(0.4, 1.62, 0.08);
  pole.rotation.z = -0.18;
  group.add(pole);
  const grip = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xd0a070, roughness: 0.8 })
  );
  grip.position.set(0.34, 1.2, 0.12);
  group.add(grip);

  const cloth = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.5),
    new THREE.MeshStandardMaterial({
      color: 0xc52a3a, roughness: 0.78, side: THREE.DoubleSide
    })
  );
  cloth.position.set(0.79, 2.12, 0.08);
  group.add(cloth);

  const emblem = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.12, 0.025),
    new THREE.MeshBasicMaterial({ color: 0xffd45c })
  );
  emblem.position.set(0.79, 2.12, 0.105);
  group.add(emblem);
}

function addBossEliteCannon(group){
  const metal = mat(0x253247, { metalness: 0.72, roughness: 0.36 });
  const muzzleMaterial = mat(0xffa33b, {
    emissive: 0xff5b16, emissiveIntensity: 0.7,
    metalness: 0.35, roughness: 0.42
  });
  const cannon = new THREE.Group();
  cannon.position.set(0.02, 1.34, 0.12);
  group.add(cannon);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.72, 10), metal);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.z = 0.27;
  cannon.add(barrel);
  const breech = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.25, 0.28), metal);
  breech.position.set(0, -0.12, -0.04);
  cannon.add(breech);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.25, 0.12), metal);
  grip.position.set(0, -0.28, 0.02);
  cannon.add(grip);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), muzzleMaterial);
  muzzle.position.z = 0.65;
  muzzle.visible = false;
  cannon.add(muzzle);
  cannon.userData.muzzle = muzzle;
  return cannon;
}

function updateBossEliteSummon(dt){
  const preBossRefresh = !state.bossActive && canRefreshPreBossElite();
  if (state.bossActive ? finalBossHp <= 0 : !preBossRefresh) return;
  const healthLost = state.bossActive
    ? 1 - clamp(finalBossHp / bossTotalHp(), 0, 1)
    : 0;
  const lastStandActive = bossLastStandPhase !== 'inactive';
  const maxChancePerSecond = bossEliteMaxChancePercent / 100 *
    (lastStandActive ? BOSS_LAST_STAND_ELITE_CHANCE_MULTIPLIER : 1);
  const chancePerSecond = maxChancePerSecond * (1 + 5 * healthLost) / 6;
  const spawnChance = 1 - Math.exp(-chancePerSecond * dt);
  const eliteSpawnLimit = bossEliteSpawnLimit();
  bossFlaggerSpawnCooldown = Math.max(0, bossFlaggerSpawnCooldown - dt);
  if (bossFlaggerSpawnCooldown === 0 &&
      countLivingBossEliteGuards('bossFlagger') < eliteSpawnLimit &&
      Math.random() < spawnChance && summonBossEliteGuard()){
    bossFlaggerSpawnCooldown = BOSS_FLAGGER_SPAWN_COOLDOWN;
  }
  if (countLivingBossEliteGuards('bossCannon') < eliteSpawnLimit &&
      Math.random() < spawnChance){
    summonBossCannonGuard();
  }
  const pharmacistSpawnChance =
    1 - Math.exp(-chancePerSecond * 0.8 * dt);
  if (countLivingPharmacists() < eliteSpawnLimit &&
      Math.random() < pharmacistSpawnChance){
    summonBossPharmacist();
  }
}

function bossTerrainCellIsProtected(column, row){
  if (column < 0 || column >= TERRAIN_GRID_COLUMNS ||
      row < 0 || row >= TERRAIN_GRID_ROWS) return true;
  const { x, z } = terrainCellCenter(column, row);
  const halfCell = TERRAIN_CELL_SIZE / 2;
  for (const obstacle of obstacles){
    if (Math.abs(x - obstacle.x) < halfCell + obstacle.hw &&
        Math.abs(z - obstacle.z) < halfCell + obstacle.hd) return true;
  }
  if (Math.abs(x - state.pos.x) < halfCell + 0.45 &&
      Math.abs(z - state.pos.z) < halfCell + 0.45) return true;
  if (finalBoss &&
      Math.abs(x - finalBoss.position.x) < halfCell + 0.55 &&
      Math.abs(z - finalBoss.position.z) < halfCell + 0.55) return true;
  return securityGuards.some(guard => guard.userData.alive &&
    Math.abs(x - guard.group.position.x) < halfCell + 0.35 &&
    Math.abs(z - guard.group.position.z) < halfCell + 0.35);
}

function chooseBossTerrainTarget(){
  const candidates = [];
  for (let row = BOSS_TERRAIN_EFFECT_RADIUS;
       row < TERRAIN_GRID_ROWS - BOSS_TERRAIN_EFFECT_RADIUS; row++){
    for (let column = BOSS_TERRAIN_EFFECT_RADIUS;
         column < TERRAIN_GRID_COLUMNS - BOSS_TERRAIN_EFFECT_RADIUS; column++){
      if (bossTerrainCellIsProtected(column, row)) continue;
      const { x, z } = terrainCellCenter(column, row);
      const playerDistance = Math.hypot(x - state.pos.x, z - state.pos.z);
      if (playerDistance < 2.8 || playerDistance > 5.3) continue;
      if (finalBoss && Math.hypot(
        x - finalBoss.position.x, z - finalBoss.position.z
      ) < 1.8) continue;
      candidates.push({ column, row, x, z });
    }
  }
  return candidates.length
    ? candidates[Math.floor(Math.random() * candidates.length)]
    : null;
}

function setBossTerrainCellHeight(column, row, height){
  const center = terrainCellCenter(column, row);
  const cell = terrainCellCoordinates(center.x, center.z);
  if (!cell) return false;
  const roundedHeight = clamp(
    Math.round(height / BOSS_TERRAIN_HEIGHT_STEP) * BOSS_TERRAIN_HEIGHT_STEP,
    0, BOSS_TERRAIN_MAX_HEIGHT
  );
  const oldHeight = terrainCellHeights[cell.index];
  if (Math.abs(oldHeight - roundedHeight) < 0.001) return false;
  terrainCellHeights[cell.index] = roundedHeight;

  let patch = terrainPatchByCell[cell.index];
  if (roundedHeight === 0){
    if (patch){
      terrainPatchByCell[cell.index] = null;
      terrainPatches.splice(terrainPatches.indexOf(patch), 1);
    }
    updateBossTerrainRenderCell(cell.index, 0);
    return true;
  }

  const { x, z } = center;
  const blocksNavigation = roundedHeight > BOSS_TERRAIN_BLOCK_HEIGHT;
  if (!patch){
    patch = {
      index: cell.index,
      column,
      row,
      x,
      z,
      hw: TERRAIN_CELL_SIZE / 2,
      hd: TERRAIN_CELL_SIZE / 2,
      height: roundedHeight,
      blocksNavigation,
      autoRestoreAt: state.worldTime + BOSS_TERRAIN_AUTO_RESTORE_DELAY
    };
    terrainPatchByCell[cell.index] = patch;
    terrainPatches.push(patch);
  } else {
    patch.height = roundedHeight;
    patch.blocksNavigation = blocksNavigation;
    patch.autoRestoreAt =
      state.worldTime + BOSS_TERRAIN_AUTO_RESTORE_DELAY;
  }
  delete patch.restoreStartHeight;
  delete patch.restoreElapsed;
  updateBossTerrainRenderCell(cell.index, roundedHeight);
  return true;
}

function clearBossTerrainMotion(){
  if (bossTerrainMotion && bossTerrainMotion.marker){
    const marker = bossTerrainMotion.marker;
    if (marker.parent) marker.parent.remove(marker);
    marker.traverse(child => {
      if (child.geometry) child.geometry.dispose();
      const materials = Array.isArray(child.material)
        ? child.material : child.material ? [child.material] : [];
      for (const material of materials) material.dispose();
    });
  }
  bossTerrainMotion = null;
}

function clearBossTerrain(){
  const playerWasOnRaisedGround =
    terrainHeightAt(state.pos.x, state.pos.z) > 0;
  clearBossTerrainMotion();
  terrainPatches.length = 0;
  terrainPatchByCell.fill(null);
  terrainCellHeights.fill(0);
  if (bossTerrainRenderMesh){
    for (let index = 0; index < terrainCellHeights.length; index++){
      updateBossTerrainRenderCell(index, 0, false);
    }
    markBossTerrainRendererForUpdate();
  }
  bossTerrainRestoreAll = false;
  if (playerWasOnRaisedGround) resetPlayerVerticalPosition();
  bossTerrainSlamCount = 0;
  bossTerrainIn = Infinity;
}

function beginBossTerrainRestore(){
  clearBossTerrainMotion();
  bossTerrainIn = Infinity;
  bossTerrainRestoreAll = true;
  for (const patch of terrainPatches){
    patch.restoreStartHeight = patch.height;
    patch.restoreElapsed = 0;
  }
}

function updateBossTerrainRestore(dt){
  if (dt <= 0) return;
  const playerWasOnRaisedGround = onGround && playerGroundHeight > 0.001;
  let terrainRendererChanged = false;
  for (let index = terrainPatches.length - 1; index >= 0; index--){
    const patch = terrainPatches[index];
    if (!Number.isFinite(patch.restoreStartHeight)){
      if (bossTerrainRestoreAll){
        patch.restoreStartHeight = patch.height;
        patch.restoreElapsed = 0;
      } else if (state.worldTime >= patch.autoRestoreAt){
        patch.restoreStartHeight = patch.height;
        patch.restoreElapsed = 0;
      } else {
        continue;
      }
    }
    patch.restoreElapsed = Math.min(
      BOSS_TERRAIN_RESTORE_DURATION, patch.restoreElapsed + dt
    );
    const progress = patch.restoreElapsed / BOSS_TERRAIN_RESTORE_DURATION;
    const eased = progress * progress * (3 - 2 * progress);
    const height = patch.restoreStartHeight * (1 - eased);
    terrainCellHeights[patch.index] = height;
    patch.height = height;
    patch.blocksNavigation = height > BOSS_TERRAIN_BLOCK_HEIGHT;
    updateBossTerrainRenderCell(patch.index, height, false);
    terrainRendererChanged = true;
    if (progress >= 1){
      terrainCellHeights[patch.index] = 0;
      terrainPatchByCell[patch.index] = null;
      terrainPatches.splice(index, 1);
      updateBossTerrainRenderCell(patch.index, 0, false);
    }
  }
  if (terrainRendererChanged) markBossTerrainRendererForUpdate();
  if (bossTerrainRestoreAll && !terrainPatches.length){
    clearBossTerrainMotion();
    bossTerrainRestoreAll = false;
    bossTerrainIn = Infinity;
    bossTerrainSlamCount = 0;
    if (playerWasOnRaisedGround) resetPlayerVerticalPosition();
  }
}

function createBossTerrainMarker(target){
  const marker = new THREE.Group();
  const makeRing = (innerRadius, outerRadius, color, opacity) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(innerRadius, outerRadius, 48),
      new THREE.MeshBasicMaterial({
        color, transparent: true, opacity,
        side: THREE.DoubleSide, depthWrite: false
      })
    );
    ring.rotation.x = -Math.PI / 2;
    return ring;
  };
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(2.26, 48),
    new THREE.MeshBasicMaterial({
      color: 0xff5b36, transparent: true, opacity: 0.1,
      side: THREE.DoubleSide, depthWrite: false
    })
  );
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.025;
  disc.userData.markerKind = 'disc';
  const outerRing = makeRing(2.28, 2.45, 0xffc04a, 0.92);
  outerRing.position.y = 0.045;
  outerRing.userData.markerKind = 'outerRing';
  const innerRing = makeRing(0.66, 0.78, 0xff7546, 0.85);
  innerRing.position.y = 0.055;
  innerRing.userData.markerKind = 'innerRing';
  const column = new THREE.Mesh(
    new THREE.CylinderGeometry(2.28, 2.28, 2.8, 40, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xff713d, transparent: true, opacity: 0.09,
      side: THREE.DoubleSide, depthWrite: false
    })
  );
  column.position.y = 1.4;
  column.userData.markerKind = 'column';
  marker.add(disc, outerRing, innerRing, column);
  marker.position.set(
    target.x, terrainHeightAt(target.x, target.z) + 0.02, target.z
  );
  return marker;
}

function beginBossTerrainSlam(){
  const target = chooseBossTerrainTarget();
  if (!target) return false;
  const marker = createBossTerrainMarker(target);
  scene.add(marker);
  bossTerrainMotion = {
    phase: 'warning',
    time: BOSS_TERRAIN_WARNING,
    elapsed: 0,
    target,
    marker
  };
  toast('最终守卫正准备跃起砸地！避开金色标记区域。', 2600);
  audio.beep(190, 0.3, 0.06, 'sawtooth');
  return true;
}

function applyBossTerrainSlam(target){
  const raising = bossTerrainSlamCount % 2 === 0;
  let changedCells = 0;
  for (let rowOffset = -BOSS_TERRAIN_EFFECT_RADIUS;
       rowOffset <= BOSS_TERRAIN_EFFECT_RADIUS; rowOffset++){
    for (let columnOffset = -BOSS_TERRAIN_EFFECT_RADIUS;
         columnOffset <= BOSS_TERRAIN_EFFECT_RADIUS; columnOffset++){
      const column = target.column + columnOffset;
      const row = target.row + rowOffset;
      if (bossTerrainCellIsProtected(column, row)) continue;

      const radius = Math.max(Math.abs(columnOffset), Math.abs(rowOffset));
      const index = row * TERRAIN_GRID_COLUMNS + column;
      const currentHeight = terrainCellHeights[index];
      let direction = raising ? 1 : -1;
      if (radius > 0 && Math.random() < 0.35) direction *= -1;
      if (direction > 0 && currentHeight >= BOSS_TERRAIN_MAX_HEIGHT) direction = -1;
      if (direction < 0 && currentHeight <= 0) direction = 1;
      const steps = radius === 0 ? 3 : Math.random() < 0.28 ? 2 : 1;
      const nextHeight = currentHeight +
        direction * steps * BOSS_TERRAIN_HEIGHT_STEP;
      if (!setBossTerrainCellHeight(column, row, nextHeight)) continue;
      changedCells++;
    }
  }
  if (!changedCells) return 0;
  bossTerrainSlamCount++;
  toast('砸地冲击改变了附近地形，注意脚下！', 2800);
  audio.punch();
  return changedCells;
}

function updateBossTerrainSlam(dt, cooldownDt, playerDetected){
  if (bossPhase < 2) return;
  if (!bossTerrainSkillEnabled){
    if (bossTerrainMotion) clearBossTerrainMotion();
    return;
  }
  if (!bossTerrainMotion){
    if (!playerDetected || bossDeskMotion) return;
    bossTerrainIn -= cooldownDt;
    if (bossTerrainIn <= 0){
      if (!beginBossTerrainSlam()) bossTerrainIn = 5;
    }
    return;
  }

  const motion = bossTerrainMotion;
  motion.elapsed += dt;
  motion.marker.position.y =
    terrainHeightAt(motion.target.x, motion.target.z) + 0.02;
  const pulse = 0.5 + 0.5 * Math.sin(motion.elapsed * 10);
  for (const child of motion.marker.children){
    const kind = child.userData.markerKind;
    if (kind === 'outerRing'){
      child.rotation.z += dt * 0.85;
      child.material.opacity = 0.58 + pulse * 0.38;
    } else if (kind === 'innerRing'){
      child.rotation.z -= dt * 1.6;
      child.material.opacity = 0.42 + pulse * 0.5;
      child.scale.setScalar(0.88 + pulse * 0.12);
    } else if (kind === 'disc'){
      child.material.opacity = 0.04 + pulse * 0.1;
    } else if (kind === 'column'){
      child.material.opacity = 0.025 + pulse * 0.11;
    }
  }
  if (motion.phase === 'warning'){
    motion.time -= dt;
    const progress = 1 - clamp(motion.time / BOSS_TERRAIN_WARNING, 0, 1);
    finalBoss.position.y = terrainHeightAt(finalBoss.position.x, finalBoss.position.z) +
      Math.sin(progress * Math.PI) * 0.12;
    if (motion.time <= 0){
      motion.phase = 'jump';
      motion.time = BOSS_TERRAIN_JUMP_DURATION;
      motion.elapsed = 0;
      motion.jumpStartHeight = terrainHeightAt(
        finalBoss.position.x, finalBoss.position.z
      );
      toast('最终守卫跃起了！准备承受砸地冲击。', 1600);
    }
    return;
  }

  motion.time -= dt;
  const progress = clamp(motion.elapsed / BOSS_TERRAIN_JUMP_DURATION, 0, 1);
  const riseFraction = 0.38;
  let jumpHeight;
  if (progress < riseFraction){
    const riseProgress = progress / riseFraction;
    const easedRise = riseProgress * riseProgress * (3 - 2 * riseProgress);
    jumpHeight = BOSS_TERRAIN_JUMP_HEIGHT * easedRise;
  } else {
    const fallProgress = (progress - riseFraction) / (1 - riseFraction);
    const easedFall = fallProgress * fallProgress * (3 - 2 * fallProgress);
    jumpHeight = BOSS_TERRAIN_JUMP_HEIGHT * (1 - easedFall);
  }
  finalBoss.position.y = motion.jumpStartHeight + jumpHeight;
  if (motion.time <= 0){
    finalBoss.position.y = terrainHeightAt(finalBoss.position.x, finalBoss.position.z);
    const target = motion.target;
    clearBossTerrainMotion();
    if (!applyBossTerrainSlam(target)){
      toast('砸地受到阻碍，附近地形没有变化。', 1800);
    }
    bossTerrainIn = getBossPhaseConfig().terrainEvery;
  }
}

function createBossMetroRouteCandidate(){
  const wall = Math.floor(Math.random() * 4);
  let endWall = Math.floor(Math.random() * 3);
  if (endWall >= wall) endWall++;
  const wallPoint = index => {
    if (index === 0){
      return new THREE.Vector3(
        -ROOM_W / 2, 0, (Math.random() - 0.5) * (ROOM_D - 2)
      );
    }
    if (index === 1){
      return new THREE.Vector3(
        ROOM_W / 2, 0, (Math.random() - 0.5) * (ROOM_D - 2)
      );
    }
    if (index === 2){
      return new THREE.Vector3(
        (Math.random() - 0.5) * (ROOM_W - 2), 0, -ROOM_D / 2
      );
    }
    return new THREE.Vector3(
      (Math.random() - 0.5) * (ROOM_W - 2), 0, ROOM_D / 2
    );
  };
  const start = wallPoint(wall);
  const end = wallPoint(endWall);
  const delta = end.clone().sub(start);
  const directDistance = Math.hypot(delta.x, delta.z);
  const normal = new THREE.Vector3(
    -delta.z / directDistance, 0, delta.x / directDistance
  );
  const bend = (2.8 + Math.random() * 2.6) *
    (Math.random() < 0.5 ? -1 : 1);
  const createControlPoint = (progress, offset) => {
    const point = start.clone().lerp(end, progress)
      .addScaledVector(normal, offset);
    point.x = clamp(point.x, -ROOM_W / 2 + 0.4, ROOM_W / 2 - 0.4);
    point.z = clamp(point.z, -ROOM_D / 2 + 0.4, ROOM_D / 2 - 0.4);
    return point;
  };
  const secondBend = bend * (
    Math.random() < 0.25 ? -0.55 : 0.8 + Math.random() * 0.4
  );
  const curve = new THREE.CubicBezierCurve3(
    start,
    createControlPoint(0.32, bend),
    createControlPoint(0.68, secondBend),
    end
  );
  return {
    curve,
    length: curve.getLength(),
    samples: curve.getSpacedPoints(64),
    startWall: wall,
    endWall
  };
}

function scoreBossMetroRoute(route, previousRoutes){
  let score = 0;
  const samples = route.samples;
  const distanceToRoute = (x, z) => {
    let nearest = Infinity;
    for (let index = 0; index < samples.length; index += 2){
      nearest = Math.min(nearest, Math.hypot(
        samples[index].x - x, samples[index].z - z
      ));
    }
    return nearest;
  };
  for (const guard of securityGuards){
    if (!guard.userData.alive) continue;
    const distance = distanceToRoute(
      guard.group.position.x, guard.group.position.z
    );
    if (distance < 1.2){
      score += guard.userData.bossElite || guard.userData.pharmacist ? 5 : 3;
    } else score += Math.max(0, 0.9 - distance * 0.08);
  }
  const playerDistance = distanceToRoute(state.pos.x, state.pos.z);
  if (playerDistance < 1.4) score += 2.5;
  else score += Math.max(0, 0.8 - playerDistance * 0.1);

  for (let index = 3; index < samples.length - 3; index += 2){
    if (collides(samples[index].x, samples[index].z, 0.28)) score -= 0.08;
  }
  const directDistance = route.curve.v0.distanceTo(route.curve.v3);
  score -= Math.max(0, route.length - directDistance) * 0.025;

  for (const previous of previousRoutes){
    let closest = Infinity;
    for (let index = 0; index < samples.length; index += 3){
      for (let previousIndex = 0;
           previousIndex < previous.samples.length; previousIndex += 3){
        closest = Math.min(closest, Math.hypot(
          samples[index].x - previous.samples[previousIndex].x,
          samples[index].z - previous.samples[previousIndex].z
        ));
      }
    }
    if (closest < 0.5) score += 1.2;
  }
  return score;
}

function chooseBossMetroRoutes(){
  const requestedCount = 1 + Math.floor(Math.random() * BOSS_METRO_TRACK_COUNT_MAX);
  const routes = [];
  for (let index = 0; index < requestedCount; index++){
    let best = null;
    for (let attempt = 0; attempt < 18; attempt++){
      const candidate = createBossMetroRouteCandidate();
      const score = scoreBossMetroRoute(candidate, routes);
      if (!best || score > best.score) best = { ...candidate, score };
    }
    routes.push({
      curve: best.curve,
      length: best.length,
      samples: best.samples,
      startWall: best.startWall,
      endWall: best.endWall,
      train: null,
      trainDistance: 0,
      done: false,
      rails: [],
      sleepers: []
    });
  }
  return routes;
}

function createBossMetroTrain(){
  const train = new THREE.Group();
  train.userData.carriages = [];
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0xd93645, emissive: 0x491018, emissiveIntensity: 0.28,
    metalness: 0.42, roughness: 0.32
  });
  const roofMaterial = new THREE.MeshStandardMaterial({
    color: 0x273b58, metalness: 0.45, roughness: 0.3
  });
  const windowMaterial = new THREE.MeshBasicMaterial({ color: 0x79eaff });
  const lampMaterial = new THREE.MeshBasicMaterial({
    color: 0xfff0a0, toneMapped: false
  });
  const addBox = (parent, geometry, material, position) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(position);
    parent.add(mesh);
    return mesh;
  };
  for (let car = 0; car < BOSS_METRO_TRAIN_CAR_COUNT; car++){
    const carCenter = (car - (BOSS_METRO_TRAIN_CAR_COUNT - 1) / 2) *
      BOSS_METRO_CAR_LENGTH;
    const carriage = new THREE.Group();
    carriage.position.x = carCenter;
    carriage.userData.routeOffset = carCenter;
    train.add(carriage);
    train.userData.carriages.push(carriage);
    addBox(
      carriage,
      new THREE.BoxGeometry(
        BOSS_METRO_CAR_LENGTH - 0.08, 0.48, BOSS_METRO_TRAIN_WIDTH
      ),
      bodyMaterial, new THREE.Vector3(0, 0.43, 0)
    );
    addBox(
      carriage,
      new THREE.BoxGeometry(0.82, 0.3, 0.62),
      roofMaterial, new THREE.Vector3(-0.02, 0.81, 0)
    );
    for (const side of [-1, 1]){
      for (const windowOffset of [-0.38, 0.02, 0.42]){
        addBox(
          carriage,
          new THREE.BoxGeometry(0.2, 0.18, 0.025),
          windowMaterial,
          new THREE.Vector3(
            windowOffset, 0.53,
            side * (BOSS_METRO_TRAIN_WIDTH / 2 + 0.014)
          )
        );
      }
    }
  }
  for (const end of [-1, 1]){
    const carriage = train.userData.carriages[
      end > 0 ? BOSS_METRO_TRAIN_CAR_COUNT - 1 : 0
    ];
    for (const z of [-0.22, 0.22]){
      addBox(
        carriage,
        new THREE.BoxGeometry(0.16, 0.1, 0.03),
        lampMaterial,
        new THREE.Vector3(
          end * (BOSS_METRO_CAR_LENGTH / 2 + 0.016), 0.42, z
        )
      );
    }
  }
  return train;
}

function createBossMetroMotion(){
  const group = new THREE.Group();
  const railMaterial = new THREE.MeshStandardMaterial({
    color: 0x9ca8b5, metalness: 0.85, roughness: 0.24
  });
  const sleeperMaterial = new THREE.MeshStandardMaterial({
    color: 0x493a32, roughness: 0.9
  });
  const routes = chooseBossMetroRoutes();
  for (const route of routes){
    for (const side of [-1, 1]){
      const points = [];
      for (let index = 0; index <= 120; index++){
        const progress = index / 120;
        const point = route.curve.getPointAt(progress);
        const tangent = route.curve.getTangentAt(progress).normalize();
        const lateral = new THREE.Vector3(
          tangent.z, 0, -tangent.x
        ).multiplyScalar(side * 0.24);
        point.add(lateral);
        if (index === 0 && route.startWall < 2){
          point.x = route.curve.v0.x;
        } else if (index === 0){
          point.z = route.curve.v0.z;
        } else if (index === 120 && route.endWall < 2){
          point.x = route.curve.v3.x;
        } else if (index === 120){
          point.z = route.curve.v3.z;
        }
        point.y = terrainHeightAt(point.x, point.z) + 0.105;
        points.push(point);
      }
      const rail = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(points), 120, 0.038, 6, false
        ),
        railMaterial
      );
      rail.geometry.setDrawRange(0, 0);
      rail.frustumCulled = false;
      group.add(rail);
      route.rails.push(rail);
    }
    const sleeperCount = Math.ceil(route.length / 0.55);
    for (let index = 0; index <= sleeperCount; index++){
      const progress = index / sleeperCount;
      const point = route.curve.getPointAt(progress);
      const tangent = route.curve.getTangentAt(progress).normalize();
      const sleeper = new THREE.Mesh(
        new THREE.BoxGeometry(0.82, 0.055, 0.16), sleeperMaterial
      );
      sleeper.position.copy(point).setY(
        terrainHeightAt(point.x, point.z) + 0.055
      );
      sleeper.rotation.y = Math.atan2(tangent.x, tangent.z);
      sleeper.visible = false;
      group.add(sleeper);
      route.sleepers.push(sleeper);
    }
  }
  scene.add(group);
  addBossReplayActor(group, 'visual');
  bossMetroMotion = {
    group,
    routes,
    phase: 'laying',
    elapsed: 0,
    routeIndex: 0,
    waitBeforeNext: 0
  };
  toast(
    `最终守卫正在铺设 ${routes.length} 条贯通两侧墙壁的地铁轨道！`,
    2800
  );
  audio.beep(165, 0.45, 0.055, 'sawtooth');
}

function disposeBossMetroMotion(){
  const motion = bossMetroMotion;
  if (!motion) return;
  const { group } = motion;
  if (group.parent) group.parent.remove(group);
  const rewindRecord = typeof persistentSegmentTreeSnapshot !== 'undefined' &&
    persistentSegmentTreeSnapshot &&
    persistentSegmentTreeSnapshot.metroMotion;
  const retainedForRewind = rewindRecord &&
    rewindRecord.item === motion;
  if (!retainedForRewind){
    const geometries = new Set();
    const materials = new Set();
    group.traverse(object => {
      if (object.geometry) geometries.add(object.geometry);
      if (Array.isArray(object.material)){
        for (const material of object.material) materials.add(material);
      } else if (object.material){
        materials.add(object.material);
      }
    });
    for (const geometry of geometries) geometry.dispose();
    for (const material of materials) material.dispose();
  }
  bossMetroMotion = null;
}

function beginBossMetro(){
  if (bossMetroMotion || bossPhase < 2) return false;
  bossMetroCooldown = BOSS_METRO_COOLDOWN;
  createBossMetroMotion();
  return true;
}

function setBossMetroRailProgress(route, progress){
  for (const rail of route.rails){
    const elementCount = rail.geometry.index
      ? rail.geometry.index.count : rail.geometry.attributes.position.count;
    rail.geometry.setDrawRange(
      0, Math.floor(elementCount * progress / 3) * 3
    );
  }
  route.sleepers.forEach((sleeper, index) => {
    sleeper.visible = index / (route.sleepers.length - 1) <= progress;
  });
}

function syncBossMetroTrackVisuals(motion){
  motion.routes.forEach((route, index) => {
    const progress = motion.phase === 'laying'
      ? clamp(
        (motion.elapsed - index * 0.16) / BOSS_METRO_TRACK_LAY_DURATION,
        0, 1
      )
      : 1;
    setBossMetroRailProgress(route, progress);
  });
}

function getBossMetroPointAtDistance(route, distance){
  if (distance < 0){
    return route.curve.getPointAt(0).addScaledVector(
      route.curve.getTangentAt(0).normalize(), distance
    );
  }
  if (distance > route.length){
    return route.curve.getPointAt(1).addScaledVector(
      route.curve.getTangentAt(1).normalize(), distance - route.length
    );
  }
  return route.curve.getPointAt(distance / route.length);
}

function bossMetroRouteHitsActor(route, startDistance, endDistance,
                                 actorX, actorZ, radius,
                                 actorFeetHeight = null){
  const reach = BOSS_METRO_TRAIN_WIDTH / 2 + radius + 0.12;
  for (let distance = startDistance;
       distance < endDistance; distance += 0.22){
    const point = getBossMetroPointAtDistance(route, distance);
    if (Math.hypot(actorX - point.x, actorZ - point.z) > reach) continue;
    if (actorFeetHeight !== null &&
        Math.abs(actorFeetHeight - terrainHeightAt(point.x, point.z)) > 1){
      continue;
    }
    return true;
  }
  const endPoint = getBossMetroPointAtDistance(route, endDistance);
  return Math.hypot(actorX - endPoint.x, actorZ - endPoint.z) <= reach &&
    (actorFeetHeight === null ||
      Math.abs(actorFeetHeight -
        terrainHeightAt(endPoint.x, endPoint.z)) <= 1);
}

function updateBossMetroTrainHits(route, previousDistance, currentDistance){
  const sweepStart = previousDistance - BOSS_METRO_TRAIN_LENGTH;
  const train = route.train;
  for (const guard of securityGuards.slice()){
    if (!guard.userData.alive ||
        !bossMetroRouteHitsActor(
          route, sweepStart, currentDistance,
          guard.group.position.x, guard.group.position.z, 0.32
        )) continue;
    if (!killGuard(
      guard, 1, null, true, !guard.userData.pharmacist
    )) return false;
  }
  if (!train.userData.hitPlayer &&
      bossMetroRouteHitsActor(
        route, sweepStart, currentDistance, state.pos.x, state.pos.z, 0.25,
        playerFeetHeight()
      )){
    train.userData.hitPlayer = true;
    const totalHealth = Math.max(0, state.hp + state.shields);
    const damage = Math.floor(totalHealth / 5);
    if (damage > 0){
      if (!state.hpVisible) revealHp();
      if (playerDashInvulnerable()) return true;
      state.lastDamageAt = state.worldTime;
      if (!damagePlayer(
        null, state.worldTime, '地铁撞击了你！', damage,
        { ignoreWeakness: true }
      )){
        endByGuards();
        return false;
      }
    }
  }
  return true;
}

function updateBossMetro(dt, cooldownDt, playerDetected){
  if (bossMetroMotion){
    bossMetroCooldown = Math.max(0, bossMetroCooldown - cooldownDt);
    const motion = bossMetroMotion;
    motion.elapsed += dt;
    if (motion.phase === 'laying'){
      let allLaid = true;
      motion.routes.forEach((route, index) => {
        const progress = clamp(
          (motion.elapsed - index * 0.16) / BOSS_METRO_TRACK_LAY_DURATION,
          0, 1
        );
        if (progress < 1) allLaid = false;
        setBossMetroRailProgress(route, progress);
      });
      if (allLaid){
        motion.phase = 'departing';
        motion.elapsed = 0;
        motion.routeIndex = 0;
        motion.waitBeforeNext = 0;
        toast('地铁轨道铺设完成！列车即将驶入考场。', 1800);
      }
      return;
    }

    if (motion.waitBeforeNext > 0){
      motion.waitBeforeNext = Math.max(0, motion.waitBeforeNext - dt);
      return;
    }
    if (motion.routeIndex >= motion.routes.length){
      disposeBossMetroMotion();
      return;
    }
    const route = motion.routes[motion.routeIndex];
    if (!route.train){
      route.train = createBossMetroTrain();
      motion.group.add(route.train);
      route.trainDistance = 0;
      if (motion.routeIndex === 0){
        toast('地铁列车驶入考场！注意避让。', 1800);
      }
    }
    const previousDistance = route.trainDistance;
    route.trainDistance = Math.min(
      route.length + BOSS_METRO_TRAIN_LENGTH,
      route.trainDistance + dt * BOSS_METRO_SPEED
    );
    const centerDistance =
      route.trainDistance - BOSS_METRO_TRAIN_LENGTH / 2;
    const position = getBossMetroPointAtDistance(route, centerDistance);
    const tangent = route.curve.getTangentAt(
      clamp(centerDistance / route.length, 0, 1)
    ).normalize();
    route.train.rotation.y = Math.atan2(-tangent.z, tangent.x);
    const trainGroundHeight = terrainHeightAt(position.x, position.z);
    route.train.position.copy(position).setY(trainGroundHeight + 0.02);
    for (const carriage of route.train.userData.carriages){
      const carriagePosition = getBossMetroPointAtDistance(
        route, centerDistance + carriage.userData.routeOffset
      );
      carriage.position.y = terrainHeightAt(
        carriagePosition.x, carriagePosition.z
      ) - trainGroundHeight;
    }
    if (!updateBossMetroTrainHits(
      route, previousDistance, route.trainDistance
    )) return;
    if (route.trainDistance >= route.length + BOSS_METRO_TRAIN_LENGTH){
      route.done = true;
      route.train.visible = false;
      motion.routeIndex++;
      motion.waitBeforeNext = motion.routeIndex < motion.routes.length
        ? BOSS_METRO_DEPARTURE_STAGGER : 0;
    }
    return;
  }

  if (bossPhase < 2 || bossLastStandPhase !== 'inactive' ||
      !playerDetected) return;
  bossMetroCooldown = Math.max(0, bossMetroCooldown - cooldownDt);
  if (bossMetroCooldown <= 0) beginBossMetro();
}

function createBossTerrainFollowingRectGeometry(
  centerX, centerZ, width, depth, surfaceOffset
){
  const positions = [];
  const indices = [];
  const left = centerX - width / 2;
  const right = centerX + width / 2;
  const top = centerZ - depth / 2;
  const bottom = centerZ + depth / 2;
  for (let row = 0; row < TERRAIN_GRID_ROWS; row++){
    for (let column = 0; column < TERRAIN_GRID_COLUMNS; column++){
      const cell = terrainCellCenter(column, row);
      const minX = Math.max(left, cell.x - TERRAIN_CELL_SIZE / 2);
      const maxX = Math.min(right, cell.x + TERRAIN_CELL_SIZE / 2);
      const minZ = Math.max(top, cell.z - TERRAIN_CELL_SIZE / 2);
      const maxZ = Math.min(bottom, cell.z + TERRAIN_CELL_SIZE / 2);
      if (minX >= maxX || minZ >= maxZ) continue;

      const height = terrainHeightAt(cell.x, cell.z) + surfaceOffset;
      const base = positions.length / 3;
      positions.push(
        minX - centerX, height, minZ - centerZ,
        maxX - centerX, height, minZ - centerZ,
        maxX - centerX, height, maxZ - centerZ,
        minX - centerX, height, maxZ - centerZ
      );
      indices.push(
        base, base + 2, base + 1,
        base, base + 3, base + 2
      );
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    'position', new THREE.Float32BufferAttribute(positions, 3)
  );
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createBossTerrainFollowingRectOutline(
  centerX, centerZ, width, depth, height
){
  const positions = [];
  const addEdge = (startX, startZ, endX, endZ, offset) => {
    const steps = Math.max(1, Math.ceil(
      Math.hypot(endX - startX, endZ - startZ) / 0.25
    ));
    for (let step = 0; step < steps; step++){
      const startT = step / steps;
      const endT = (step + 1) / steps;
      const x1 = startX + (endX - startX) * startT;
      const z1 = startZ + (endZ - startZ) * startT;
      const x2 = startX + (endX - startX) * endT;
      const z2 = startZ + (endZ - startZ) * endT;
      const y1 = terrainHeightAt(centerX + x1, centerZ + z1) + offset;
      const y2 = terrainHeightAt(centerX + x2, centerZ + z2) + offset;
      positions.push(x1, y1, z1, x2, y2, z2);
    }
  };
  const left = -width / 2, right = width / 2;
  const top = -depth / 2, bottom = depth / 2;
  for (const offset of [0.035, height]){
    addEdge(left, top, right, top, offset);
    addEdge(right, top, right, bottom, offset);
    addEdge(right, bottom, left, bottom, offset);
    addEdge(left, bottom, left, top, offset);
  }
  for (const [x, z] of [
    [left, top], [right, top], [right, bottom], [left, bottom]
  ]){
    const ground = terrainHeightAt(centerX + x, centerZ + z) + 0.035;
    positions.push(x, ground, z, x, ground + height - 0.035, z);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    'position', new THREE.Float32BufferAttribute(positions, 3)
  );
  return geometry;
}

function createBossZone(){
  const config = getBossPhaseConfig();
  const width = config.zoneSize + Math.random() * 0.8;
  const depth = config.zoneSize * 0.72 + Math.random() * 0.6;
  let position = null;
  for (let i = 0; i < 40; i++){
    const x = -6 + Math.random() * 12;
    const z = -5 + Math.random() * 10;
    const overlapsPlayer = Math.abs(x - state.pos.x) < width / 2 + 1.2 &&
                           Math.abs(z - state.pos.z) < depth / 2 + 1.2;
    const overlapsZone = bossZones.some(zone =>
      Math.abs(x - zone.x) < width / 2 + zone.hw + 0.7 &&
      Math.abs(z - zone.z) < depth / 2 + zone.hd + 0.7);
    if (!overlapsPlayer && !overlapsZone && !collides(x, z, 0.2)){
      position = { x, z };
      break;
    }
  }
  if (!position) return false;

  const group = new THREE.Group();
  const floor = new THREE.Mesh(
    createBossTerrainFollowingRectGeometry(
      position.x, position.z, width, depth, 0.025
    ),
    new THREE.MeshBasicMaterial({
      color: 0xff8e24, transparent: true, opacity: 0.34,
      depthWrite: false, side: THREE.DoubleSide
    })
  );
  group.add(floor);
  const outline = new THREE.LineSegments(
    createBossTerrainFollowingRectOutline(
      position.x, position.z, width, depth, 0.72
    ),
    new THREE.LineBasicMaterial({ color: 0xffc04a, transparent: true, opacity: 1 })
  );
  group.add(outline);
  const beacons = [];
  for (const sx of [-1, 1]){
    for (const sz of [-1, 1]){
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 1.7, 8),
        new THREE.MeshBasicMaterial({
          color: 0xff8e24, transparent: true, opacity: 0.78,
          depthWrite: false
        })
      );
      const groundHeight = terrainHeightAt(
        position.x + sx * width / 2, position.z + sz * depth / 2
      );
      pole.position.set(
        sx * width / 2, groundHeight + 0.85, sz * depth / 2
      );
      group.add(pole);
      const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 10, 8),
        new THREE.MeshBasicMaterial({
          color: 0xffc04a, transparent: true, opacity: 0.95,
          depthWrite: false
        })
      );
      beacon.position.set(
        sx * width / 2, groundHeight + 1.78, sz * depth / 2
      );
      group.add(beacon);
      beacons.push({ pole, beacon });
    }
  }
  group.position.set(position.x, 0, position.z);
  scene.add(group);
  bossZones.push({
    x: position.x, z: position.z, hw: width / 2, hd: depth / 2,
    phase: 'warning', time: 1.6,
    group, floor, outline, beacons
  });
  return true;
}

function createBossZoneWave(){
  const desiredCount = Math.min(5,
    bossPhase + Math.floor(Math.max(0, bossBattleTime) / 60));
  let created = 0;
  for (let i = 0; i < desiredCount; i++){
    if (createBossZone()) created++;
  }
  if (created){
    toast(`${created} 个橙红色矩形禁区和四角信标亮起：封锁即将启动！`, 2400);
  } else {
    toast('最终守卫试图布置禁区，但没有找到合适位置。', 1800);
  }
}

function clearBossZone(){
  for (const zone of bossZones) scene.remove(zone.group);
  bossZones = [];
  bossZoneDamageIn = BOSS_ZONE_DAMAGE_GRACE;
}

function removeBossZone(zone){
  scene.remove(zone.group);
  bossZones = bossZones.filter(activeZone => activeZone !== zone);
}

function isPlayerInsideBossZone(){
  return bossZones.some(zone => zone.phase === 'active' &&
    Math.abs(state.pos.x - zone.x) < zone.hw &&
    Math.abs(state.pos.z - zone.z) < zone.hd);
}

function bossZonePlayerSpeedMultiplier(){
  return isBossSkillModeActive() && isPlayerInsideBossZone()
    ? BOSS_ZONE_PLAYER_SPEED_MULTIPLIER : 1;
}

function updateBossZoneDamage(dt){
  if (!isPlayerInsideBossZone()){
    bossZoneDamageIn = BOSS_ZONE_DAMAGE_GRACE;
    return;
  }

  bossZoneDamageIn -= dt;
  if (bossZoneDamageIn > 0) return;
  bossZoneDamageIn = BOSS_ZONE_DAMAGE_INTERVAL;
  if (!state.hpVisible) revealHp();
  if (playerInvulnerable(state.worldTime)) return;

  state.lastDamageAt = state.worldTime;
  if (!damagePlayer(null, state.worldTime, '封锁区造成了 1 格伤害！')) endByGuards();
}

function animateBossZone(t){
  const pulse = 0.5 + 0.5 * Math.sin(t * 8);
  for (const zone of bossZones){
    const warning = zone.phase === 'warning';
    zone.floor.material.color.setHex(warning ? 0xff8e24 : 0xff172e);
    zone.floor.material.opacity = warning ? 0.24 + pulse * 0.16 : 0.32 + pulse * 0.12;
    zone.outline.material.color.setHex(warning ? 0xffff85 : 0xff465b);
    zone.outline.material.opacity = 0.72 + pulse * 0.28;
    for (const { pole, beacon } of zone.beacons){
      pole.material.color.setHex(warning ? 0xff8e24 : 0xff172e);
      pole.material.opacity = 0.55 + pulse * 0.4;
      beacon.material.color.setHex(warning ? 0xffff85 : 0xff465b);
      beacon.material.opacity = 0.65 + pulse * 0.35;
      beacon.scale.setScalar(0.85 + pulse * 0.35);
    }
  }
}

function updateFinalBoss(dt, t, realDt = dt){
  if (!state.bossActive || !finalBoss || state.ended || state.frozen ||
      state.view !== 'world') return;
  if (isBossDeathAnimationActive()){
    updateBossDeathAnimation(realDt);
    return;
  }
  if (updateBossIntro(dt)) return;
  if (state.worldTime < bossSpeedBoostUntil) dt *= PHARMACIST_SPEED_MULTIPLIER;
  const cooldownDt = dt * enemySlowMultiplier(finalBoss.userData);
  bossBattleTime += dt;
  updateBossEliteSummon(cooldownDt);
  updateBossClones(dt, t);
  if (!state.bossActive || !finalBoss || state.ended) return;
  updateBossCloneSpawning(dt);
  if (!state.bossActive || !finalBoss || state.ended) return;
  updateBossMetro(dt, cooldownDt, bossCanDetectPlayer());
  if (state.ended) return;
  updateBossBluebird(dt, t, bossCanDetectPlayer());
  if (state.ended) return;
  if (updateBossLastStand(dt)){
    renderBossHud();
    return;
  }

  const playerDetected = bossCanDetectPlayer();
  const combatTarget = getHostileFactionTarget(
    finalBoss, bossPlayerCanDetect(finalBoss)
  );
  const targetPosition = factionTargetPosition(combatTarget);
  const dx = targetPosition
    ? targetPosition.x - finalBoss.position.x : 0;
  const dz = targetPosition
    ? targetPosition.z - finalBoss.position.z : 0;
  if (playerDetected) bossWanderTarget = null;
  else if (!bossChargeMotion && !bossDeskMotion && !bossTerrainMotion){
    updateBossWander(dt);
  }
  if (bossTerrainMotion){
    finalBoss.rotation.y = Math.atan2(dx, dz);
  } else if (bossChargeMotion){
    finalBoss.rotation.y = Math.atan2(bossChargeMotion.dx, bossChargeMotion.dz);
  } else if (playerDetected && !bossTerrainMotion){
    finalBoss.rotation.y = Math.atan2(dx, dz);
  }
  if (!bossTerrainMotion){
    updateBossGroundHeight(
      finalBoss, dt, Math.sin(t * 2.1) * 0.025
    );
  }
  finalBoss.userData.eye.color.setHex(Math.sin(t * 5) > 0 ? 0xff243d : 0xff9b35);

  let zonesActivated = 0;
  for (let i = bossZones.length - 1; i >= 0; i--){
    const zone = bossZones[i];
    zone.time -= dt;
    if (zone.phase === 'warning' && zone.time <= 0){
      zone.phase = 'active';
      zone.time = getBossPhaseConfig().zoneDuration;
      zonesActivated++;
    } else if (zone.phase === 'active' && zone.time <= 0){
      removeBossZone(zone);
    }
  }
  if (zonesActivated){
    bossZoneDamageIn = BOSS_ZONE_DAMAGE_GRACE;
    toast('危险区域已开启，停留其中会持续受伤，尽快离开！', 2600);
  }
  if (bossPhase >= 2 && playerDetected && !bossZones.length){
    bossZoneIn -= cooldownDt;
    if (bossZoneIn <= 0){
      createBossZoneWave();
      bossZoneIn = getBossPhaseConfig().zoneEvery;
    }
  }
  const phaseConfig = getBossPhaseConfig();
  if ((playerDetected && !bossTerrainMotion) || bossDeskMotion){
    updateBossDesk(dt, t, cooldownDt);
  }
  updateBossTerrainSlam(dt, cooldownDt, playerDetected);
  updateBossZoneDamage(dt);
  updateBossBlind(dt, cooldownDt);
  bossSummonIn -= cooldownDt;
  if (bossSummonIn <= 0){
    summonBossGuards();
    bossSummonIn = phaseConfig.summonEvery;
  }
  if (playerDetected || bossChargeMotion) updateBossCharge(dt, t, cooldownDt);
  if (!bossTerrainMotion) updateBossMelee(dt, t, cooldownDt);
  if (state.ended) return;
  animateBossZone(t);
  renderBossHud();
}

function startPvpAmbientBossSkillCycle(){
  if (!isPvpGameActive()) return;

  pvpAmbientBossSkillCycleActive = true;
  clearBossCharge();
  clearBossBlind();
  clearBossBluebirds();
  clearBossTerrainMotion();
  clearBossDeskMotion();
  clearBossZone();
  clearBossCloneAttacks();
  disposeBossMetroMotion();

  bossPhase = 3;
  bossBattleTime = 0;
  bossLastStandPhase = 'inactive';
  bossTerrainSlamCount = 0;
  finalBossHp = bossTotalHp();
  finalBoss = new THREE.Group();
  finalBoss.position.set(5.9, 0, 0);
  finalBoss.userData = {
    alive: false,
    factionTarget: null,
    factionTargetUnitsOnly: false
  };

  bossBlindTime = 0;
  bossBlindFadeOutTime = 0;
  bossBlindRefreshIn = 0;
  bossBluebirdFlockSize = BOSS_BLUEBIRD_INITIAL_FLOCK_SIZE;
  bossBluebirdSpawnIn = Infinity;
  bossChargeIn = Infinity;
  bossDeskIn = 12;
  bossTerrainIn = 12;
  bossMetroCooldown = 10;
  bossZoneIn = 9;
  bossZoneDamageIn = BOSS_ZONE_DAMAGE_GRACE;
  pvpAmbientCloneSkillAt = state.worldTime + 4;
  pvpAmbientCloneSkillIndex = 0;

  startBossBlind();
  startBossBluebird();
  toast('考场环境威胁已开始，留意周围变化。', 4200);
}

function updatePvpAmbientBossSkillCycle(dt, t){
  if (!pvpAmbientBossSkillCycleActive || !isPvpGameActive() ||
      state.frozen || state.view !== 'world' || dt <= 0) return;

  bossBattleTime += dt;
  updateBossBlind(dt, dt);
  updateBossBluebird(dt, t, true);
  updateBossDesk(dt, t, dt);
  updateBossTerrainSlam(dt, dt, true);
  updateBossMetro(dt, dt, true);
  updateBossCloneArtillery(dt);
  updateBossClonePotionProjectiles(dt);

  const phaseConfig = getBossPhaseConfig();
  let zonesActivated = 0;
  for (let i = bossZones.length - 1; i >= 0; i--){
    const zone = bossZones[i];
    zone.time -= dt;
    if (zone.phase === 'warning' && zone.time <= 0){
      zone.phase = 'active';
      zone.time = phaseConfig.zoneDuration;
      zonesActivated++;
    } else if (zone.phase === 'active' && zone.time <= 0){
      removeBossZone(zone);
    }
  }
  if (zonesActivated){
    bossZoneDamageIn = BOSS_ZONE_DAMAGE_GRACE;
    toast('危险区域已开启，停留其中会持续受伤，尽快离开！', 2600);
  }
  bossZoneIn -= dt;
  if (bossZoneIn <= 0){
    createBossZoneWave();
    bossZoneIn = phaseConfig.zoneEvery;
  }
  updateBossZoneDamage(dt);
  animateBossZone(t);

  if (state.worldTime >= pvpAmbientCloneSkillAt){
    const roles = ['flag', 'cannon', 'potion'];
    const role = roles[pvpAmbientCloneSkillIndex % roles.length];
    pvpAmbientCloneSkillIndex++;
    if (role === 'flag'){
      if (pvpSession.role === 'host') summonBossGuards();
    } else if (role === 'cannon'){
      launchBossCloneArtillery(null);
    } else {
      const source = {
        x: clamp(state.pos.x + (Math.random() - 0.5) * 8, -6.8, 6.8),
        z: clamp(state.pos.z + (Math.random() - 0.5) * 7, -5.8, 5.8)
      };
      const effects = ['speed', 'heal', 'slow', 'weakness'];
      const effect = effects[Math.floor(Math.random() * effects.length)];
      applyBossClonePotionEffect(effect, source);
    }
    pvpAmbientCloneSkillAt =
      state.worldTime + bossCloneAbilityInterval(role);
  }
}
