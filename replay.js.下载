'use strict';

let bossReplay = null;
let bossReplayPlaying = false;
let bossReplayPlaybackTime = 0;
let bossReplayResumeView = null;
let bossReplaySavedState = null;
let bossReplayCameraMode = 'overview';
let bossReplayPlayerActor = null;
let bossReplayTerrainMesh = null;
const bossReplayTerrainTransform = new THREE.Object3D();
const bossReplayTerrainColor = new THREE.Color();
const BOSS_REPLAY_MAX_FRAMES = 12000;
const BOSS_REPLAY_FRAME_INTERVAL = 1 / 15;

function startBossReplayRecording(boss){
  disposeBossReplayVisualClones();
  if (bossReplayPlayerActor){
    if (bossReplayPlayerActor.parent) bossReplayPlayerActor.parent.remove(bossReplayPlayerActor);
    bossReplayPlayerActor.traverse(child => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) child.material.dispose();
    });
    bossReplayPlayerActor = null;
  }
  bossReplay = {
    frames: [],
    actors: [],
    actorIds: new Map(),
    elapsed: 0,
    captureAccumulator: 0,
    recording: true,
    truncated: false
  };
  addBossReplayActor(boss, 'boss');
}

function disposeBossReplayVisualClones(){
  if (bossReplay){
    for (const record of bossReplay.actors){
      if (record.replayObject.parent) record.replayObject.parent.remove(record.replayObject);
      if (record.cooldownReplayDisplay){
        record.cooldownReplayDisplay.texture.dispose();
      }
      record.replayObject.traverse(child => {
        if (child.geometry) child.geometry.dispose();
        if (Array.isArray(child.material)){
          for (const material of child.material) material.dispose();
        } else if (child.material){
          child.material.dispose();
        }
      });
    }
  }
  if (bossReplayTerrainMesh && bossReplayTerrainMesh.parent){
    bossReplayTerrainMesh.parent.remove(bossReplayTerrainMesh);
  }
  bossReplayTerrainMesh = null;
}

function updateBossReplayTerrain(heights){
  if (!bossReplayTerrainMesh){
    bossReplayTerrainMesh = new THREE.InstancedMesh(
      getBoxGeo(TERRAIN_CELL_SIZE - 0.02, 1, TERRAIN_CELL_SIZE - 0.02),
      mat(0xffffff, { roughness: 0.96 }),
      TERRAIN_GRID_COLUMNS * TERRAIN_GRID_ROWS
    );
    bossReplayTerrainMesh.frustumCulled = false;
  }
  if (bossReplayTerrainMesh.parent !== scene){
    scene.add(bossReplayTerrainMesh);
  }

  for (let index = 0;
       index < TERRAIN_GRID_COLUMNS * TERRAIN_GRID_ROWS;
       index++){
    const height = heights[index] || 0;
    const column = index % TERRAIN_GRID_COLUMNS;
    const row = Math.floor(index / TERRAIN_GRID_COLUMNS);
    const center = terrainCellCenter(column, row);
    if (height <= BOSS_TERRAIN_RENDER_EPSILON){
      bossReplayTerrainTransform.position.set(center.x, -1000, center.z);
      bossReplayTerrainTransform.scale.set(1, 1, 1);
    } else {
      bossReplayTerrainTransform.position.set(center.x, height / 2, center.z);
      bossReplayTerrainTransform.scale.set(1, height, 1);
    }
    bossReplayTerrainTransform.updateMatrix();
    bossReplayTerrainMesh.setMatrixAt(
      index, bossReplayTerrainTransform.matrix
    );
    bossReplayTerrainMesh.setColorAt(
      index, bossReplayTerrainColor.setHex(bossTerrainCellColor(height))
    );
  }
  bossReplayTerrainMesh.instanceMatrix.needsUpdate = true;
  if (bossReplayTerrainMesh.instanceColor){
    bossReplayTerrainMesh.instanceColor.needsUpdate = true;
  }
}

function addBossReplayActor(actor, type){
  if (!bossReplay || !actor) return -1;
  const existing = bossReplay.actorIds.get(actor);
  if (existing !== undefined) return existing;
  const id = bossReplay.actors.length;
  bossReplay.actorIds.set(actor, id);
  const object = type === 'guard' ? actor.group : actor;
  const replayNodeBySourceId = new Map();
  const replayObject = cloneBossReplayVisual(object, replayNodeBySourceId);
  const record = {
    actor,
    type,
    replayObject,
    replayNodeBySourceId,
    firstSeenAt: bossReplay.elapsed,
    lastVisualTree: captureBossReplayVisualTree(object),
    deathAt: null
  };
  if (type === 'guard' && actor.cooldownDisplay){
    const sourceDisplay = actor.cooldownDisplay;
    const sprite = replayNodeBySourceId.get(sourceDisplay.sprite.uuid);
    if (sprite && sprite.material && sprite.material.map){
      const canvas = document.createElement('canvas');
      canvas.width = sourceDisplay.canvas.width;
      canvas.height = sourceDisplay.canvas.height;
      const context = canvas.getContext('2d');
      context.drawImage(sourceDisplay.canvas, 0, 0);
      const texture = sprite.material.map.clone();
      texture.image = canvas;
      texture.needsUpdate = true;
      sprite.material.map = texture;
      sprite.material.needsUpdate = true;
      record.cooldownReplayDisplay = {
        canvas,
        context,
        texture,
        sprite,
        lastProgress: -1,
        lastSeconds: '',
        lastBarsEnabled: null,
        lastCountdownEnabled: null
      };
    }
  }
  bossReplay.actors.push(record);
  return id;
}

function cloneBossReplayVisual(object, replayNodeBySourceId = null){
  const clone = object.clone(true);
  const sourceNodes = [];
  const cloneNodes = [];
  object.traverse(child => sourceNodes.push(child));
  clone.traverse(child => cloneNodes.push(child));
  clone.traverse(child => {
    if (child.geometry && !cachedGeometries.has(child.geometry)){
      child.geometry = child.geometry.clone();
    }
    if (Array.isArray(child.material)){
      child.material = child.material.map(material => material.clone());
    } else if (child.material){
      child.material = child.material.clone();
    }
  });
  if (replayNodeBySourceId){
    for (let i = 0; i < sourceNodes.length; i++){
      replayNodeBySourceId.set(sourceNodes[i].uuid, cloneNodes[i]);
    }
  }
  clone.visible = false;
  return clone;
}

function syncBossReplayVisualStructure(source, clone, replayNodeBySourceId){
  replayNodeBySourceId.set(source.uuid, clone);
  for (const sourceChild of source.children){
    let cloneChild = replayNodeBySourceId.get(sourceChild.uuid);
    if (!cloneChild){
      cloneChild = cloneBossReplayVisual(sourceChild, replayNodeBySourceId);
    }
    if (cloneChild.parent !== clone) clone.add(cloneChild);
    syncBossReplayVisualStructure(sourceChild, cloneChild, replayNodeBySourceId);
  }
}

function captureBossReplayVisualTree(object){
  const tree = [];
  object.traverse(child => {
    const materials = Array.isArray(child.material)
      ? child.material : child.material ? [child.material] : [];
    tree.push({
      id: child.uuid,
      parentId: child.parent ? child.parent.uuid : null,
      position: [child.position.x, child.position.y, child.position.z],
      rotation: [child.rotation.x, child.rotation.y, child.rotation.z],
      scale: [child.scale.x, child.scale.y, child.scale.z],
      visible: child.visible,
      drawRange: child.geometry
        ? [child.geometry.drawRange.start, child.geometry.drawRange.count]
        : null,
      materials: materials.map(material => ({
        color: material.color ? material.color.getHex() : null,
        opacity: material.opacity,
        transparent: material.transparent
      }))
    });
  });
  return tree;
}

function applyBossReplayVisualTree(record, tree){
  const replayNodeBySourceId = record.replayNodeBySourceId;
  const includedIds = new Set(tree.map(snapshot => snapshot.id));
  for (const [sourceId, child] of replayNodeBySourceId){
    if (!includedIds.has(sourceId)) child.visible = false;
  }
  for (const snapshot of tree){
    const child = replayNodeBySourceId.get(snapshot.id);
    if (!child) continue;
    const parent = replayNodeBySourceId.get(snapshot.parentId);
    if (parent && child.parent !== parent) parent.add(child);
    child.position.set(...snapshot.position);
    child.rotation.set(...snapshot.rotation);
    child.scale.set(...snapshot.scale);
    child.visible = snapshot.visible;
    if (child.geometry && snapshot.drawRange){
      child.geometry.setDrawRange(...snapshot.drawRange);
    }
    const materials = Array.isArray(child.material)
      ? child.material : child.material ? [child.material] : [];
    for (let materialIndex = 0; materialIndex < materials.length; materialIndex++){
      const material = materials[materialIndex];
      const materialSnapshot = snapshot.materials[materialIndex];
      if (!materialSnapshot) continue;
      if (materialSnapshot.color !== null && material.color){
        material.color.setHex(materialSnapshot.color);
      }
      material.opacity = materialSnapshot.opacity;
      material.transparent = materialSnapshot.transparent;
    }
  }
}

function bossReplayObject(record){
  return record.replayObject;
}

function captureBossReplayFrame(dt, force = false){
  if (!bossReplay || !bossReplay.recording || (!state.bossActive && !state.doorOpen)) return;
  let frameDt = dt;
  if (force){
    bossReplay.captureAccumulator = 0;
  } else {
    bossReplay.captureAccumulator += dt;
    if (bossReplay.captureAccumulator < BOSS_REPLAY_FRAME_INTERVAL) return;
    frameDt = bossReplay.captureAccumulator;
    bossReplay.captureAccumulator = 0;
  }
  bossReplay.elapsed += frameDt;

  for (const guard of securityGuards) addBossReplayActor(guard, 'guard');
  for (const clone of bossClones) addBossReplayActor(clone, 'boss');
  for (const flight of playerPaperAirplaneFlights){
    addBossReplayActor(flight.group, 'visual');
  }
  for (const zone of bossZones) addBossReplayActor(zone.group, 'visual');
  for (const zone of bossBlindZones) addBossReplayActor(zone.group, 'visual');
  for (const target of bossCloneArtilleryTargets){
    addBossReplayActor(target.group, 'visual');
  }
  for (const shell of bossCloneArtilleryShells){
    addBossReplayActor(shell.object, 'visual');
  }
  for (const bird of bossBluebirds){
    addBossReplayActor(bird.group, 'visual');
  }
  if (playerBlackHole) addBossReplayActor(playerBlackHole.group, 'visual');
  if (bossChargeMotion && bossChargeMotion.line){
    addBossReplayActor(bossChargeMotion.line, 'visual');
  }
  if (bossTerrainMotion && bossTerrainMotion.marker){
    addBossReplayActor(bossTerrainMotion.marker, 'visual');
  }
  if (bossDeskMotion){
    for (const job of bossDeskMotion.jobs){
      if (job.marker) addBossReplayActor(job.marker, 'visual');
    }
  }
  const actors = bossReplay.actors.map(record => {
    const combatActor = record.type === 'guard' || record.type === 'boss';
    const object = record.type === 'visual'
      ? record.actor
      : record.type === 'guard' ? record.actor.group : record.actor;
    if (record.type === 'visual' && object.parent !== scene &&
        record.deathAt === null){
      record.deathAt = bossReplay.elapsed;
    }
    /* Keep the terminal frame, then stop duplicating retired actors. */
    if (record.deathAt !== null &&
        bossReplay.elapsed > record.deathAt){
      return null;
    }
    const alive = record.type === 'guard'
      ? record.actor.userData.alive !== false
      : record.type === 'boss' ? object.userData.alive !== false : true;
    if (combatActor && !alive && record.deathAt === null){
      record.deathAt = bossReplay.elapsed;
    }
    if (record.type === 'visual' || alive){
      syncBossReplayVisualStructure(
        object, record.replayObject, record.replayNodeBySourceId
      );
      record.lastVisualTree = captureBossReplayVisualTree(object);
    }
    return {
      transform: [
        object.position.x, object.position.y, object.position.z,
        object.rotation.x, object.rotation.y, object.rotation.z,
        object.scale.x, object.scale.y, object.scale.z
      ],
      visible: object.visible && (record.type !== 'visual' || object.parent === scene),
      invisible: record.type === 'guard' &&
        state.worldTime < (record.actor.userData.invisibleUntil || 0),
      alive,
      cooldown: record.type === 'guard' && record.actor.cooldownDisplay &&
        !isPlayerFriendlyGuard(record.actor)
        ? captureBossReplayEliteCooldown(record.actor)
        : null,
      visualTree: record.type === 'visual'
        ? captureBossReplayVisualTree(object) : record.lastVisualTree
    };
  });
  const cameraPosition = camera.position;
  const playerPosition = state.pos;
  const frame = {
    t: bossReplay.elapsed,
    player: [playerPosition.x, playerPosition.y, playerPosition.z,
      cameraPosition.x, cameraPosition.y, cameraPosition.z,
      camera.rotation.x, camera.rotation.y, camera.rotation.z],
    terrainHeights: Float32Array.from(terrainCellHeights),
    actors,
    desks: bossMovableDesks.map(desk => [desk.position.x, desk.position.y, desk.position.z]),
    hp: state.hp,
    hpMax: state.hpMax,
    shields: state.shields,
    hpVisible: !!state.hpVisible,
    flaggerInvulnerabilityRemaining: Math.max(
      0, (state.flaggerInvulnerableUntil || 0) - state.worldTime
    ),
    ammo: playerCannonAmmo,
    paperAirplanes: playerPaperAirplanes,
    cannonCooldown: playerCannonCooldownRemaining(state.worldTime),
    healingPotions: playerHealingPotions,
    speedPotions: playerSpeedPotions,
    slowPotions: playerSlowPotions,
    weaknessPotions: playerWeaknessPotions,
    invisibilityPotions: playerInvisibilityPotions,
    poisonRemaining: playerPoisonRemaining,
    poisonTickIn: playerPoisonTickIn,
    energyCrystalTickIn: playerEnergyCrystalTickIn,
    speedBuffRemaining: Math.max(0, playerSpeedBuffUntil - state.worldTime),
    invisibilityRemaining: Math.max(0, playerInvisibilityUntil - state.worldTime),
    slowRemaining: Math.max(0, playerSlowUntil - state.worldTime),
    weaknessRemaining: Math.max(0, playerWeaknessUntil - state.worldTime),
    activeSkillCooldownRemaining: Math.max(
      0, playerActiveSkillCooldownUntil - state.worldTime
    ),
    activeSkillCooldownDuration: playerActiveSkillCooldownDuration,
    selectedActiveSkill,
    researchBaseEnabled,
    researchBaseCooldownRemaining:
      playerResearchBaseCooldownRemaining(state.worldTime),
    timeStopRemaining: playerTimeStopRemaining,
    randRemaining: playerRandRemaining,
    blackHoleRemaining: playerBlackHoleRemaining,
    o3Remaining: playerO3Remaining,
    map: captureLiveMinimapState(),
    bossActive: !!state.bossActive,
    blindTime: bossBlindTime,
    blindFadeOutTime: bossBlindFadeOutTime,
    blindOverlayOpacity: getBossBlindOverlayOpacity(),
    bossHp: finalBossHp,
    bossPhase,
    bossInvulnerableUntil,
    stamina: bossStamina,
    hazardText: $('bossHazardText').textContent,
    skillHint: getBossSkillHint(),
    hazardClasses: ['boss-invulnerable', 'boss-charge-warning',
      'boss-melee-warning', 'boss-zone-danger']
      .filter(className => $('bossHazardText').classList.contains(className)),
    toasts: Array.from(activeToasts, ([text, record]) => ({
      text,
      count: record.count,
      side: record.side
    })),
    door: captureBossReplayDoorState()
  };
  if (force && frameDt === 0 && bossReplay.frames.length){
    bossReplay.frames[bossReplay.frames.length - 1] = frame;
  } else {
    bossReplay.frames.push(frame);
  }
  if (bossReplay.frames.length >= BOSS_REPLAY_MAX_FRAMES){
    bossReplay.recording = false;
    bossReplay.truncated = true;
  }
}

function captureBossReplayEliteCooldown(guard){
  const data = guard.userData;
  const isCannon = !!data.bossCannon;
  return {
    isCannon,
    remaining: Math.max(
      0, data[isCannon ? 'cannonCooldown' : 'pharmacistCooldown'] || 0
    ),
    duration: Math.max(
      0, data[isCannon ? 'cannonCooldownDuration' : 'pharmacistCooldownDuration'] || 0
    )
  };
}

function captureBossReplayDoorState(){
  const materials = object => {
    if (!object) return [];
    const result = [];
    object.traverse(child => {
      const list = Array.isArray(child.material)
        ? child.material : child.material ? [child.material] : [];
      for (const material of list){
        result.push({
          opacity: material.opacity,
          visible: material.visible
        });
      }
    });
    return result;
  };
  return {
    open: !!state.doorOpen,
    progress: doorOpenT,
    groupRotation: doorGroup ? doorGroup.rotation.y : 0,
    lightVisible: !!(doorLightMesh && doorLightMesh.visible),
    glowVisible: !!(doorGlowMesh && doorGlowMesh.visible),
    floorVisible: !!(doorFloorMesh && doorFloorMesh.visible),
    lightMaterials: materials(doorLightMesh),
    glowMaterials: materials(doorGlowMesh),
    floorMaterials: materials(doorFloorMesh),
    pointLightIntensity: doorPointLight ? doorPointLight.intensity : 0
  };
}

function applyBossReplayDoorState(snapshot){
  if (!snapshot) return;
  state.doorOpen = snapshot.open;
  doorOpenT = snapshot.progress;
  if (doorGroup) doorGroup.rotation.y = snapshot.groupRotation;
  const applyMaterials = (object, savedMaterials) => {
    if (!object) return;
    let index = 0;
    object.traverse(child => {
      const list = Array.isArray(child.material)
        ? child.material : child.material ? [child.material] : [];
      for (const material of list){
        const saved = savedMaterials[index++];
        if (!saved) continue;
        material.opacity = saved.opacity;
        material.visible = saved.visible;
      }
    });
  };
  if (doorLightMesh) doorLightMesh.visible = snapshot.lightVisible;
  if (doorGlowMesh) doorGlowMesh.visible = snapshot.glowVisible;
  if (doorFloorMesh) doorFloorMesh.visible = snapshot.floorVisible;
  applyMaterials(doorLightMesh, snapshot.lightMaterials);
  applyMaterials(doorGlowMesh, snapshot.glowMaterials);
  applyMaterials(doorFloorMesh, snapshot.floorMaterials);
  if (doorPointLight) doorPointLight.intensity = snapshot.pointLightIntensity;
}

function finishBossReplayRecording(){
  if (bossReplay) bossReplay.recording = false;
}

function interpolateBossReplayFrame(time){
  const frames = bossReplay.frames;
  let low = 0, high = frames.length - 1;
  while (low < high){
    const mid = Math.floor((low + high) / 2);
    if (frames[mid].t < time) low = mid + 1;
    else high = mid;
  }
  const nextIndex = low;
  const previousIndex = Math.max(0, nextIndex - 1);
  const previous = frames[previousIndex];
  const next = frames[nextIndex];
  const span = next.t - previous.t;
  const alpha = span > 0 ? clamp((time - previous.t) / span, 0, 1) : 0;
  return { previous, next, alpha };
}

function applyBossReplayFrame(time){
  if (!bossReplay || !bossReplay.frames.length) return;
  const { previous, next, alpha } = interpolateBossReplayFrame(time);
  const mix = (a, b) => a + (b - a) * alpha;
  const player = previous.player.map((value, index) => mix(value, next.player[index]));
  state.pos.set(player[0], player[1], player[2]);
  const playbackFrame = alpha < 0.5 ? previous : next;
  const playerInvisible = (playbackFrame.invisibilityRemaining || 0) > 0;
  if (typeof playbackFrame.selectedActiveSkill === 'string'){
    selectedActiveSkill = playbackFrame.selectedActiveSkill;
  }
  if (typeof playbackFrame.researchBaseEnabled === 'boolean'){
    researchBaseEnabled = playbackFrame.researchBaseEnabled;
  }
  researchBaseCooldownUntil = state.worldTime +
    (playbackFrame.researchBaseCooldownRemaining || 0);
  updateBossReplayTerrain(
    playbackFrame.terrainHeights ||
      new Float32Array(TERRAIN_GRID_COLUMNS * TERRAIN_GRID_ROWS)
  );
  renderPlayerCannonAmmo(
    playbackFrame.ammo,
    mix(previous.cannonCooldown, next.cannonCooldown, alpha)
  );
  renderPlayerPaperAirplanes(playbackFrame.paperAirplanes || 0);
  playerHealingPotions = playbackFrame.healingPotions;
  playerSpeedPotions = playbackFrame.speedPotions;
  playerSlowPotions = playbackFrame.slowPotions;
  playerWeaknessPotions = playbackFrame.weaknessPotions;
  playerInvisibilityPotions = playbackFrame.invisibilityPotions || 0;
  playerPoisonRemaining = playbackFrame.poisonRemaining;
  playerPoisonTickIn = playbackFrame.poisonTickIn;
  playerEnergyCrystalTickIn =
    typeof playbackFrame.energyCrystalTickIn === 'number'
      ? playbackFrame.energyCrystalTickIn : PLAYER_ENERGY_CRYSTAL_INTERVAL;
  playerSpeedBuffUntil = state.worldTime + playbackFrame.speedBuffRemaining;
  playerInvisibilityUntil = state.worldTime + (playbackFrame.invisibilityRemaining || 0);
  playerSlowUntil = state.worldTime + (playbackFrame.slowRemaining || 0);
  playerWeaknessUntil = state.worldTime + (playbackFrame.weaknessRemaining || 0);
  playerActiveSkillCooldownUntil = state.worldTime +
    playbackFrame.activeSkillCooldownRemaining;
  playerActiveSkillCooldownDuration = playbackFrame.activeSkillCooldownDuration ||
    playerActiveSkillCooldown(selectedActiveSkill);
  playerTimeStopRemaining = playbackFrame.timeStopRemaining;
  playerRandRemaining = playbackFrame.randRemaining || 0;
  playerBlackHoleRemaining = playbackFrame.blackHoleRemaining || 0;
  playerO3Remaining = playbackFrame.o3Remaining || 0;
  renderPlayerPotions();
  renderPlayerPassiveSkill();
  drawMinimap(playbackFrame.map);

  for (let i = 0; i < bossReplay.actors.length; i++){
    const record = bossReplay.actors[i];
    const group = bossReplayObject(record);
    const before = previous.actors[i];
    const after = next.actors[i];
    if (!before && !after){
      group.visible = false;
      continue;
    }
    const from = before || after;
    const to = after || before;
    const actorExists = time >= record.firstSeenAt;
    if (record.type === 'visual'){
      if (group.parent !== scene) scene.add(group);
      const visualState = alpha < 0.5 ? from : to;
      applyBossReplayVisualTree(record, visualState.visualTree);
      group.visible = actorExists && visualState.visible;
      continue;
    }
    if (group.parent !== scene) scene.add(group);
    const actorState = alpha < 0.5 ? from : to;
    if (record.type === 'guard'){
      record.actor.userData.alive = actorState.alive;
    }
    const transform = from.transform.map((value, index) =>
      before && after ? mix(value, to.transform[index]) : value
    );
    group.position.set(
      transform[0], transform[1], transform[2]
    );
    group.rotation.set(
      transform[3], transform[4], transform[5]
    );
    group.scale.set(transform[6], transform[7], transform[8]);
    applyBossReplayVisualTree(record, actorState.visualTree);
    if (record.type === 'guard' && from.cooldown && to.cooldown){
      const cooldown = {
        isCannon: actorState.cooldown
          ? actorState.cooldown.isCannon : from.cooldown.isCannon,
        remaining: before && after
          ? mix(from.cooldown.remaining, to.cooldown.remaining)
          : actorState.cooldown.remaining,
        duration: before && after
          ? mix(from.cooldown.duration, to.cooldown.duration)
          : actorState.cooldown.duration
      };
      drawEliteCooldownDisplay(
        record.cooldownReplayDisplay,
        cooldown.isCannon,
        actorState.alive,
        cooldown.remaining,
        cooldown.duration,
        false
      );
    }
    const deadAtTime = (record.type === 'guard' || record.type === 'boss') &&
      record.deathAt !== null && time >= record.deathAt;
    if (record.type === 'guard' && actorState.invisible){
      setBossReplayOpacity(record.replayObject, 0.38, true);
    }
    group.visible = actorExists &&
      (actorState.visible || (record.type === 'guard' && actorState.invisible)) &&
      !deadAtTime && actorState.alive;
  }
  for (let i = 0; i < bossMovableDesks.length; i++){
    const before = previous.desks[i];
    const after = next.desks[i];
    if (!before || !after) continue;
    bossMovableDesks[i].position.set(
      mix(before[0], after[0]),
      mix(before[1], after[1]),
      mix(before[2], after[2])
    );
  }

  if (bossReplayCameraMode === 'overview'){
    updateBossReplayPlayer(player);
    setBossReplayOpacity(bossReplayPlayerActor, playerInvisible ? 0.38 : 1);
    frameBossReplayCamera();
  } else if (bossReplayCameraMode === 'firstPerson'){
    if (bossReplayPlayerActor) bossReplayPlayerActor.visible = false;
    camera.position.set(player[3], player[4], player[5]);
    camera.rotation.set(player[6], player[7], player[8]);
  } else {
    updateBossReplayPlayer(player);
    setBossReplayOpacity(bossReplayPlayerActor, playerInvisible ? 0.38 : 1);
    frameBossReplaySecondPerson(player);
  }

  const frame = alpha < 0.5 ? previous : next;
  state.hp = frame.hp;
  state.hpMax = frame.hpMax;
  state.shields = frame.shields;
  state.hpVisible = frame.hpVisible;
  state.flaggerInvulnerableUntil =
    state.worldTime + (frame.flaggerInvulnerabilityRemaining || 0);
  state.bossActive = frame.bossActive;
  state.ended = false;
  bossBlindTime = frame.blindTime || 0;
  bossBlindFadeOutTime = frame.blindFadeOutTime || 0;
  finalBossHp = frame.bossHp;
  bossPhase = frame.bossPhase;
  bossInvulnerableUntil = frame.bossInvulnerableUntil || 0;
  bossStamina = frame.stamina;
  applyBossReplayDoorState(frame.door);
  renderBossBlind(0, 0, 0);
  renderHp();
  renderBossHud();
  renderBossStamina();
  const hazard = $('bossHazardText');
  hazard.textContent = frame.skillHint || frame.hazardText;
  for (const className of ['boss-invulnerable', 'boss-charge-warning',
    'boss-melee-warning', 'boss-zone-danger']){
    hazard.classList.toggle(className, frame.hazardClasses.includes(className));
  }
  renderBossReplayToasts(frame.toasts);
  updateBossReplayControls(time);
}

function frameBossReplayCamera(){
  const positions = [];
  for (let i = 0; i < bossReplay.actors.length; i++){
    const record = bossReplay.actors[i];
    if (record.type === 'visual') continue;
    const group = bossReplayObject(record);
    if (group.visible) positions.push(group.position);
  }
  for (const record of bossReplay.actors){
    if (record.type !== 'visual') continue;
    const group = bossReplayObject(record);
    if (group.visible) positions.push(group.position);
  }
  if (state.doorOpen && doorGroup) positions.push(doorGroup.position);
  if (bossReplayPlayerActor && bossReplayPlayerActor.visible){
    positions.push(bossReplayPlayerActor.position);
  }
  if (!positions.length) return;

  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const position of positions){
    minX = Math.min(minX, position.x);
    maxX = Math.max(maxX, position.x);
    minZ = Math.min(minZ, position.z);
    maxZ = Math.max(maxZ, position.z);
  }
  for (const record of bossReplay.actors){
    if (record.type !== 'visual') continue;
    const object = bossReplayObject(record);
    if (!object.visible) continue;
    const bounds = new THREE.Box3().setFromObject(object);
    if (bounds.isEmpty()) continue;
    minX = Math.min(minX, bounds.min.x);
    maxX = Math.max(maxX, bounds.max.x);
    minZ = Math.min(minZ, bounds.min.z);
    maxZ = Math.max(maxZ, bounds.max.z);
  }
  const centerX = (minX + maxX) * 0.5;
  const centerZ = (minZ + maxZ) * 0.5;
  const span = Math.max(maxX - minX, maxZ - minZ, 3);
  const height = 4.5 + span * 0.28;
  const distance = 5 + span * 0.62;
  camera.position.set(centerX + span * 0.22, height, centerZ + distance);
  camera.lookAt(centerX, 1, centerZ);
}

function setBossReplayCameraMode(mode){
  bossReplayCameraMode = mode;
  const labels = {
    overview: '战场总览',
    firstPerson: '第一人称',
    secondPerson: '第二人称'
  };
  const order = ['overview', 'firstPerson', 'secondPerson'];
  const nextMode = order[(order.indexOf(mode) + 1) % order.length];
  $('bossReplayView').textContent = labels[nextMode];
  applyBossReplayFrame(bossReplayPlaybackTime);
}

function frameBossReplaySecondPerson(player){
  const yaw = player[7];
  const distance = 3.8;
  camera.position.set(
    player[0] - Math.sin(yaw) * distance,
    Math.max(2.3, player[1] + 1.05),
    player[2] + Math.cos(yaw) * distance
  );
  camera.lookAt(player[0], 1.1, player[2]);
}

function createBossReplayPlayer(){
  const player = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.30, 0.92, 8),
    new THREE.MeshStandardMaterial({ color: 0x6488d8, roughness: 0.8 })
  );
  body.position.y = 1.02;
  player.add(body);
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xd5a77e, roughness: 0.82 })
  );
  head.position.y = 1.67;
  player.add(head);
  const legs = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.58, 0.25),
    new THREE.MeshStandardMaterial({ color: 0x26334d, roughness: 0.9 })
  );
  legs.position.y = 0.31;
  player.add(legs);
  const marker = new THREE.Mesh(
    new THREE.ConeGeometry(0.10, 0.25, 8),
    new THREE.MeshBasicMaterial({ color: 0x9fc6ff })
  );
  marker.position.set(0, 1.95, 0.24);
  marker.rotation.x = Math.PI / 2;
  player.add(marker);
  player.visible = false;
  return player;
}

function updateBossReplayPlayer(player){
  if (!bossReplayPlayerActor) bossReplayPlayerActor = createBossReplayPlayer();
  if (bossReplayPlayerActor.parent !== scene) scene.add(bossReplayPlayerActor);
  bossReplayPlayerActor.position.set(player[0], player[1] - 1.65, player[2]);
  bossReplayPlayerActor.rotation.y = player[7];
  bossReplayPlayerActor.visible = true;
}

function setBossReplayOpacity(object, opacity, multiply = false){
  if (!object) return;
  object.traverse(child => {
    const materials = Array.isArray(child.material)
      ? child.material : child.material ? [child.material] : [];
    for (const material of materials){
      material.opacity = multiply ? material.opacity * opacity : opacity;
      const transparent = multiply
        ? opacity < 1 || material.transparent
        : opacity < 1;
      if (material.transparent !== transparent){
        material.transparent = transparent;
        material.needsUpdate = true;
      }
    }
  });
}

function renderBossReplayToasts(toasts){
  for (const [containerId, side] of [
    ['bossReplayToasts', 'left'],
    ['bossReplaySpawnToasts', 'right']
  ]){
    const container = $(containerId);
    const items = toasts.filter(item => (item.side || 'left') === side);
    const key = JSON.stringify(items);
    if (container.dataset.snapshot === key) continue;
    container.dataset.snapshot = key;
    container.replaceChildren();
    for (const item of items){
      const toastEl = document.createElement('div');
      toastEl.className = 'toast';
      const body = document.createElement('span');
      body.textContent = item.text;
      toastEl.appendChild(body);
      if (item.count > 1){
        const count = document.createElement('i');
        count.className = 'n';
        count.textContent = `x${item.count}`;
        toastEl.appendChild(count);
      }
      container.appendChild(toastEl);
    }
  }
}

function saveBossReplayState(){
  const actorStates = bossReplay.actors.map(record => {
    const group = record.type === 'visual'
      ? record.actor
      : record.type === 'guard' ? record.actor.group : record.actor;
    return {
      position: group.position.clone(),
      rotation: group.rotation.clone(),
      visible: group.visible,
      parent: group.parent,
      alive: record.type === 'guard' ? record.actor.userData.alive : undefined
    };
  });
  return {
    actorStates,
    terrainMeshVisible: bossTerrainRenderMesh
      ? bossTerrainRenderMesh.visible : null,
    deskPositions: bossMovableDesks.map(desk => desk.position.clone()),
    position: state.pos.clone(),
    cameraPosition: camera.position.clone(),
    cameraRotation: camera.rotation.clone(),
    hp: state.hp,
    hpMax: state.hpMax,
    shields: state.shields,
    hpVisible: state.hpVisible,
    flaggerInvulnerableUntil: state.flaggerInvulnerableUntil || 0,
    paperAirplanes: playerPaperAirplanes,
    healingPotions: playerHealingPotions,
    speedPotions: playerSpeedPotions,
    slowPotions: playerSlowPotions,
    weaknessPotions: playerWeaknessPotions,
    invisibilityPotions: playerInvisibilityPotions,
    poisonRemaining: playerPoisonRemaining,
    poisonTickIn: playerPoisonTickIn,
    energyCrystalTickIn: playerEnergyCrystalTickIn,
    speedBuffUntil: playerSpeedBuffUntil,
    invisibilityUntil: playerInvisibilityUntil,
    slowUntil: playerSlowUntil,
    weaknessUntil: playerWeaknessUntil,
    activeSkillCooldownUntil: playerActiveSkillCooldownUntil,
    activeSkillCooldownDuration: playerActiveSkillCooldownDuration,
    selectedActiveSkill,
    researchBaseEnabled,
    researchBaseCooldownUntil,
    timeStopRemaining: playerTimeStopRemaining,
    randRemaining: playerRandRemaining,
    blackHoleRemaining: playerBlackHoleRemaining,
    o3Remaining: playerO3Remaining,
    bossHp: finalBossHp,
    bossPhase,
    bossInvulnerableUntil,
    bossRecentHits: bossRecentHits.map(hit => ({ ...hit })),
    bossStamina,
    bossActive: state.bossActive,
    blindTime: bossBlindTime,
    blindFadeOutTime: bossBlindFadeOutTime,
    ended: state.ended,
    view: state.view,
    hudHidden: $('hud').classList.contains('hidden'),
    bossHudHidden: $('bossHud').classList.contains('hidden'),
    staminaHidden: $('bossStaminaBar').classList.contains('hidden'),
    toastStackHidden: $('toastStack').classList.contains('hidden'),
    spawnToastStackHidden: $('spawnToastStack').classList.contains('hidden'),
    door: captureBossReplayDoorState()
  };
}

function openBossReplay(){
  if (!bossReplay || bossReplay.frames.length < 2) return;
  showDreamWorldOriginalSceneForReplay();
  bossReplaySavedState = saveBossReplayState();
  for (const record of bossReplay.actors){
    const source = record.type === 'visual'
      ? record.actor
      : record.type === 'guard' ? record.actor.group : record.actor;
    source.visible = false;
  }
  if (bossTerrainRenderMesh) bossTerrainRenderMesh.visible = false;
  bossReplayResumeView = state.view;
  state.view = 'ending';
  bossReplayPlaybackTime = 0;
  bossReplayCameraMode = 'overview';
  bossReplayPlaying = true;
  bossReplayPaused = false;
  document.body.classList.add('boss-replaying');
  $('ending').classList.add('hidden');
  $('bossReplayPanel').classList.remove('hidden');
  $('bossReplayToasts').classList.remove('hidden');
  $('bossReplaySpawnToasts').classList.remove('hidden');
  $('toastStack').classList.add('hidden');
  $('spawnToastStack').classList.add('hidden');
  $('hud').classList.remove('hidden');
  $('bossHud').classList.remove('hidden');
  $('bossReplayToggle').textContent = '暂停';
  $('bossReplayView').textContent = '第一人称';
  $('bossReplaySeek').max = bossReplay.frames[bossReplay.frames.length - 1].t.toFixed(2);
  applyBossReplayFrame(0);
}

function closeBossReplay(){
  if (!bossReplaySavedState) return;
  bossReplayPlaying = false;
  bossReplayPaused = true;
  const saved = bossReplaySavedState;
  for (let i = 0; i < bossReplay.actors.length; i++){
    const record = bossReplay.actors[i];
    const group = bossReplayObject(record);
    const original = saved.actorStates[i];
    if (group.parent) group.parent.remove(group);
    const source = record.type === 'visual'
      ? record.actor
      : record.type === 'guard' ? record.actor.group : record.actor;
    source.visible = original.visible;
    if (record.type === 'guard'){
      record.actor.userData.alive = original.alive;
    }
  }
  if (bossReplayTerrainMesh && bossReplayTerrainMesh.parent){
    bossReplayTerrainMesh.parent.remove(bossReplayTerrainMesh);
  }
  if (bossTerrainRenderMesh && saved.terrainMeshVisible !== null){
    bossTerrainRenderMesh.visible = saved.terrainMeshVisible;
  }
  if (bossReplayPlayerActor){
    if (bossReplayPlayerActor.parent) bossReplayPlayerActor.parent.remove(bossReplayPlayerActor);
    bossReplayPlayerActor.visible = false;
  }
  for (let i = 0; i < bossMovableDesks.length; i++){
    bossMovableDesks[i].position.copy(saved.deskPositions[i]);
  }
  state.pos.copy(saved.position);
  camera.position.copy(saved.cameraPosition);
  camera.rotation.copy(saved.cameraRotation);
  state.hp = saved.hp;
  state.hpMax = saved.hpMax;
  state.shields = saved.shields;
  state.hpVisible = saved.hpVisible;
  state.flaggerInvulnerableUntil = saved.flaggerInvulnerableUntil || 0;
  playerPaperAirplanes = saved.paperAirplanes || 0;
  playerHealingPotions = saved.healingPotions;
  playerSpeedPotions = saved.speedPotions;
  playerSlowPotions = saved.slowPotions;
  playerWeaknessPotions = saved.weaknessPotions;
  playerInvisibilityPotions = saved.invisibilityPotions || 0;
  playerPoisonRemaining = saved.poisonRemaining;
  playerPoisonTickIn = saved.poisonTickIn;
  playerEnergyCrystalTickIn =
    typeof saved.energyCrystalTickIn === 'number'
      ? saved.energyCrystalTickIn : PLAYER_ENERGY_CRYSTAL_INTERVAL;
  playerSpeedBuffUntil = saved.speedBuffUntil;
  playerInvisibilityUntil = saved.invisibilityUntil || 0;
  playerSlowUntil = saved.slowUntil || 0;
  playerWeaknessUntil = saved.weaknessUntil || 0;
  playerActiveSkillCooldownUntil = saved.activeSkillCooldownUntil;
  selectedActiveSkill = saved.selectedActiveSkill;
  researchBaseEnabled = saved.researchBaseEnabled;
  researchBaseCooldownUntil = saved.researchBaseCooldownUntil;
  playerActiveSkillCooldownDuration = saved.activeSkillCooldownDuration ||
    playerActiveSkillCooldown(selectedActiveSkill);
  playerTimeStopRemaining = saved.timeStopRemaining;
  playerRandRemaining = saved.randRemaining || 0;
  playerBlackHoleRemaining = saved.blackHoleRemaining || 0;
  playerO3Remaining = saved.o3Remaining || 0;
  finalBossHp = saved.bossHp;
  bossPhase = saved.bossPhase;
  bossInvulnerableUntil = saved.bossInvulnerableUntil || 0;
  bossRecentHits = saved.bossRecentHits || [];
  bossStamina = saved.bossStamina;
  state.bossActive = saved.bossActive;
  bossBlindTime = saved.blindTime;
  bossBlindFadeOutTime = saved.blindFadeOutTime;
  state.ended = saved.ended;
  state.view = bossReplayResumeView || saved.view;
  document.body.classList.remove('boss-replaying');
  applyBossReplayDoorState(saved.door);
  renderBossBlind();
  renderHp();
  renderBossHud();
  renderBossStamina();
  renderPlayerCannonAmmo();
  renderPlayerPaperAirplanes();
  renderPlayerPotions();
  renderPlayerPassiveSkill();
  drawMinimap(captureLiveMinimapState());
  $('hud').classList.toggle('hidden', saved.hudHidden);
  $('bossHud').classList.toggle('hidden', saved.bossHudHidden);
  $('bossStaminaBar').classList.toggle('hidden', saved.staminaHidden);
  $('bossReplayPanel').classList.add('hidden');
  $('bossReplayToasts').classList.add('hidden');
  $('bossReplayToasts').replaceChildren();
  delete $('bossReplayToasts').dataset.snapshot;
  $('bossReplaySpawnToasts').classList.add('hidden');
  $('bossReplaySpawnToasts').replaceChildren();
  delete $('bossReplaySpawnToasts').dataset.snapshot;
  $('toastStack').classList.toggle('hidden', saved.toastStackHidden);
  $('spawnToastStack').classList.toggle('hidden', saved.spawnToastStackHidden);
  restoreDreamWorldAfterReplay();
  $('ending').classList.remove('hidden');
  bossReplaySavedState = null;
}

function updateBossReplay(dt){
  if (!bossReplay || !bossReplayPlaying) return;
  const lastFrame = bossReplay.frames[bossReplay.frames.length - 1];
  if (!bossReplayPaused){
    bossReplayPlaybackTime = Math.min(lastFrame.t, bossReplayPlaybackTime + dt);
    if (bossReplayPlaybackTime >= lastFrame.t) bossReplayPaused = true;
  }
  applyBossReplayFrame(bossReplayPlaybackTime);
  $('bossReplayToggle').textContent = bossReplayPaused ? '播放' : '暂停';
}

let bossReplayPaused = false;

function updateBossReplayControls(time){
  const slider = $('bossReplaySeek');
  const stamp = $('bossReplayTime');
  if (!slider || !stamp) return;
  slider.value = time;
  const total = bossReplay.frames[bossReplay.frames.length - 1].t;
  const format = value => {
    const seconds = Math.floor(value);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  };
  stamp.textContent = `${format(time)} / ${format(total)}${bossReplay.truncated ? '（已达录制上限）' : ''}`;
}

function initBossReplayControls(){
  $('btnBossReplay').addEventListener('click', openBossReplay);
  $('bossReplayToggle').addEventListener('click', () => {
    bossReplayPaused = !bossReplayPaused;
  });
  $('bossReplaySeek').addEventListener('input', event => {
    bossReplayPlaybackTime = Number(event.target.value);
    applyBossReplayFrame(bossReplayPlaybackTime);
  });
  $('bossReplayExit').addEventListener('click', closeBossReplay);
  $('bossReplayView').addEventListener('click', () => {
    const order = ['overview', 'firstPerson', 'secondPerson'];
    setBossReplayCameraMode(order[(order.indexOf(bossReplayCameraMode) + 1) % order.length]);
  });
}
