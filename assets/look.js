'use strict';
/* =========================================================
   look —— FPS 视角 / 指针锁定 / 玩家移动 / 小地图
   （自 index.html 内联脚本拆出）
   ========================================================= */
/* =========================================================
   视角 / 玩家
   ========================================================= */
function applyLook(dt){
  /* 出拳回弹衰减：命中时 kickView 注入的视觉偏移平滑归零 */
  const kr = 1 - Math.exp(-dt * 11);
  recoilPitch += (0 - recoilPitch) * kr;
  recoilYaw   += (0 - recoilYaw)   * kr;

  /* 旋转输入由 mousemove（指针锁定）写入 yawTarget / pitchTarget，
     这里只负责平滑插值与俯仰限位 */
  pitchTarget = clamp(pitchTarget, -1.35, 1.35);

  if (smoothAmount < 0.01){
    state.yaw = yawTarget;
    state.pitch = pitchTarget;
  } else {
    const tau = smoothAmount * 0.16;
    const k = 1 - Math.exp(-dt / Math.max(tau, 0.001));
    state.yaw   += (yawTarget   - state.yaw)   * k;
    state.pitch += (pitchTarget - state.pitch) * k;
  }
}

/* =========================================================
   指针锁定：FPS 式鼠标捕获
   ========================================================= */
const LOOK_VIEWS = new Set(['world']);   // 仅世界视图捕获鼠标（走廊/IDE/面板一律释放）
const MAX_MOUSE_STEP = 80;               // 单次位移钳制（px），防异常跳变
let pointerLocked = false;
let lastLockAt = 0;

function lockElement(){
  return renderer ? renderer.domElement : document.body;
}
function canLockView(){
  return LOOK_VIEWS.has(state.view) && state.started && !state.ended;
}
function requestLock(){
  if (pointerLocked || !renderer || !canLockView()) return;
  const el = lockElement();
  if (!el.requestPointerLock) return;
  try {
    /* 新版 Chrome 返回 Promise；Esc 后短时间内申请会被拒绝，静默即可 */
    const r = el.requestPointerLock();
    if (r && typeof r.catch === 'function') r.catch(() => {});
  } catch(e){}
}
function releaseLock(){
  if (!pointerLocked) return;
  try { document.exitPointerLock(); } catch(e){}
}

const KEYMAP = {
  KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd',
  ShiftLeft: 'shift', ShiftRight: 'shift',
};

/* 复用的临时向量，避免每帧 new Vector3 触发 GC */
const _fwd = new THREE.Vector3();
const _right = new THREE.Vector3();
const _move = new THREE.Vector3();
const _dashDirection = new THREE.Vector3();
const PLAYER_DASH_DISTANCE = 2.0;
const PLAYER_O2_DASH_DISTANCE = 2.5;
const PLAYER_O3_DASH_DISTANCE = 2.8;
const PLAYER_DASH_DURATION = 0.15;
let playerDashTimeRemaining = 0;
let playerDashDirection = new THREE.Vector3(0, 0, -1);

function playerDashDistance(){
  if (playerO3OptimizationActive()) return PLAYER_O3_DASH_DISTANCE;
  return selectedPassiveSkill === 'o2Optimization'
    ? PLAYER_O2_DASH_DISTANCE : PLAYER_DASH_DISTANCE;
}

function playerDashInvulnerable(){
  return selectedPassiveSkill === 'mysteryGreedy' &&
    playerDashTimeRemaining > 0;
}

function renderBossStamina(){
  const bar = $('bossStaminaBar');
  if (!bar) return;
  bar.classList.toggle(
    'hidden', !state.started || state.ended || state.dreamWorldActive
  );
  bar.classList.toggle('low', bossStamina <= bossStaminaMax * 0.25);
  const fill = $('bossStaminaFill');
  if (fill){
    fill.style.width = `${clamp(bossStamina / bossStaminaMax, 0, 1) * 100}%`;
  }
  const text = $('bossStaminaText');
  if (text) text.textContent = `${bossStamina.toFixed(1)} / ${bossStaminaMax}`;
}

function resetBossStamina(){
  bossStamina = bossStaminaMax;
  bossStaminaRegenDelay = 0;
  bossStaminaExhausted = false;
  renderBossStamina();
}

function updateBossStamina(dt, sprintRequested){
  const staminaActive = state.bossActive || isPvpGameActive();
  if (playerO3OptimizationActive()){
    bossStamina = bossStaminaMax;
    bossStaminaRegenDelay = 0;
    bossStaminaExhausted = false;
    renderBossStamina();
    return staminaActive && sprintRequested;
  }
  const recovery = playerStaminaRecoveryProfile();
  if (!sprintRequested && (!bossStaminaExhausted || bossStamina >= 1)){
    bossStaminaExhausted = false;
  }

  const sprinting = staminaActive && sprintRequested &&
    !bossStaminaExhausted && bossStamina > 0;
  if (sprinting){
    bossStamina = Math.max(0, bossStamina - dt);
    bossStaminaRegenDelay = recovery.delay;
    if (bossStamina === 0){
      bossStaminaExhausted = true;
      bossStaminaRegenDelay = recovery.exhaustedDelay;
      toast(`体力耗尽！疾跑已停止，${recovery.exhaustedDelay} 秒后开始恢复。`, 2400);
    }
  } else {
    bossStaminaRegenDelay = Math.max(0, bossStaminaRegenDelay - dt);
    if (bossStaminaRegenDelay === 0){
      bossStamina = Math.min(
        bossStaminaMax, bossStamina + recovery.rate * dt
      );
    }
  }
  renderBossStamina();
  return sprinting;
}

function performPlayerDash(){
  if (state.view !== 'world' || !state.started || state.ended ||
      state.frozen || hasDialog() || isBossCinematicActive()) return;
  const o3Active = playerO3OptimizationActive();
  if (!o3Active && bossStamina < 1.5){
    toast('体力不足，无法突刺。', 1400);
    return;
  }
  if (!o3Active){
    const recovery = playerStaminaRecoveryProfile();
    bossStamina = Math.max(0, bossStamina - 1.5);
    bossStaminaRegenDelay = recovery.delay;
    if (bossStamina === 0){
      bossStaminaExhausted = true;
      bossStaminaRegenDelay = recovery.exhaustedDelay;
    }
  } else {
    bossStamina = bossStaminaMax;
    bossStaminaRegenDelay = 0;
    bossStaminaExhausted = false;
  }
  getPlayerMovementDirection(_dashDirection);
  if (_dashDirection.lengthSq() === 0){
    _dashDirection.set(-Math.sin(state.yaw), 0, -Math.cos(state.yaw));
  } else {
    _dashDirection.normalize();
  }
  playerDashDirection.copy(_dashDirection);
  playerDashTimeRemaining = PLAYER_DASH_DURATION;
  renderBossStamina();
}

function getPlayerMovementDirection(target){
  _fwd.set(-Math.sin(state.yaw), 0, -Math.cos(state.yaw));
  _right.set(Math.cos(state.yaw), 0, -Math.sin(state.yaw));
  target.set(0, 0, 0);
  if (state.keys['w']) target.add(_fwd);
  if (state.keys['s']) target.sub(_fwd);
  if (state.keys['d']) target.add(_right);
  if (state.keys['a']) target.sub(_right);
  return target;
}

function updatePlayer(dt){
  if (onGround) recoverPlayerFromObstacleOverlap();
  const startX = state.pos.x;
  const startZ = state.pos.z;
  updateJump(dt);
  getPlayerMovementDirection(_move);

  const moving = _move.lengthSq() > 0;
  const sprintHeld = !!state.keys.shift && isShiftSprintActive();
  let sprinting = sprintHeld;
  if (state.bossActive || isPvpGameActive()){
    sprinting = updateBossStamina(dt, sprintHeld && moving);
  }
  else updateBossStamina(dt, false);
  const dashing = playerDashTimeRemaining > 0;
  const dashDistance = playerDashDistance();
  const speed = (sprinting ? 5.0 : 3.1) * playerSpeedMultiplier();
  lastMoveSpeed = dashing
    ? dashDistance / PLAYER_DASH_DURATION * bossZonePlayerSpeedMultiplier()
    : moving ? speed : 0;
  if (moving && !dashing){
    _move.normalize().multiplyScalar(speed * dt);
    const nx = clamp(state.pos.x + _move.x, -7.5, 7.5);
    const nz = clamp(state.pos.z + _move.z, -6.5, 6.5);
    if (onGround && !dashing &&
        (shouldAutoJumpOntoTerrain(nx, state.pos.z) ||
         shouldAutoJumpOntoTerrain(state.pos.x, nz))){
      tryJump();
    }
    if (!playerCollidesAt(nx, state.pos.z) &&
        canPlayerEnterTerrain(nx, state.pos.z)){
      state.pos.x = nx;
    }
    if (!playerCollidesAt(state.pos.x, nz) &&
        canPlayerEnterTerrain(state.pos.x, nz)){
      state.pos.z = nz;
    }

    state.bob += dt * (sprinting ? 15 : 11);   // 疾走时脚步更急促
    if (Math.sin(state.bob) > 0.96 && Math.random() < 0.4) audio.step();
  } else {
    state.bob += dt * (dashing ? 11 : 1.2);
  }
  if (dashing){
    const dashDt = Math.min(dt, playerDashTimeRemaining);
    const travel = dashDistance * dashDt / PLAYER_DASH_DURATION;
    const steps = Math.max(1, Math.ceil(travel / 0.18));
    const stepDistance = travel / steps;
    for (let i = 0; i < steps; i++){
      const stepSpeedMultiplier = bossZonePlayerSpeedMultiplier();
      const stepX = playerDashDirection.x * stepDistance * stepSpeedMultiplier;
      const stepZ = playerDashDirection.z * stepDistance * stepSpeedMultiplier;
      const nx = clamp(state.pos.x + stepX, -7.5, 7.5);
      const nz = clamp(state.pos.z + stepZ, -6.5, 6.5);
      if (!playerCollidesAt(nx, state.pos.z) &&
          canPlayerEnterTerrain(nx, state.pos.z)) state.pos.x = nx;
      if (!playerCollidesAt(state.pos.x, nz) &&
          canPlayerEnterTerrain(state.pos.x, nz)) state.pos.z = nz;
    }
    playerDashTimeRemaining = Math.max(0, playerDashTimeRemaining - dt);
  }
  if (onGround){
    const groundHeight = terrainHeightAt(state.pos.x, state.pos.z);
    if (groundHeight < playerGroundHeight){
      jumpStartHeight = playerGroundHeight;
      jumpY = 0;
      velY = 0;
      onGround = false;
    } else {
      playerGroundHeight = groundHeight;
      jumpStartHeight = groundHeight;
    }
  }
  const bobY = moving || dashing
    ? Math.sin(state.bob) * 0.022 : Math.sin(state.bob) * 0.004;
  state.pos.y = 1.65 + playerFeetHeight();
  camera.position.set(state.pos.x, state.pos.y + bobY, state.pos.z);
  camera.rotation.set(state.pitch, state.yaw, 0, 'YXZ');
  /* 回弹是纯视觉叠加，不写回 state.yaw/pitch，不影响真实朝向 */
  camera.rotation.x += recoilPitch;
  camera.rotation.y += recoilYaw;
  /* 紧张态镜头抖动（同样只做视觉叠加） */
  applyShake(dt);
  actualPlayerMoveSpeed = dt > 0
    ? Math.hypot(state.pos.x - startX, state.pos.z - startZ) / dt
    : 0;
}

/* ---------- 跳跃 ----------
   空格起跳；重力积分 + 落地回零。dt 用世界步长，所以通报慢放期间
   跳跃也会一起变慢，与移动速度保持一致。 */
const JUMP_GRAVITY = 16;                // 重力（m/s²），让空中移动更连贯
const JUMP_VELOCITY = 1.2 * Math.sqrt(2 * JUMP_GRAVITY); // 起跳速度对应 1 米跳高
const PLAYER_COLLISION_RADIUS = 0.28;
const PLAYER_MAX_STEP_HEIGHT = 0.16;
const PLAYER_MAX_JUMP_HEIGHT =
  JUMP_VELOCITY * JUMP_VELOCITY / (2 * JUMP_GRAVITY);
let jumpY = 0, velY = 0, onGround = true;
let playerGroundHeight = 0, jumpStartHeight = 0;
const _jumpSafe = new THREE.Vector3(0, 0, -2.08);

function playerFeetHeight(){
  return onGround ? playerGroundHeight : jumpStartHeight + jumpY;
}

function playerCollidesAt(x, z){
  return collides(x, z, PLAYER_COLLISION_RADIUS, playerFeetHeight());
}

function canPlayerEnterTerrain(x, z){
  const targetHeight = terrainHeightAt(x, z);
  return onGround
    ? targetHeight <= playerGroundHeight + PLAYER_MAX_STEP_HEIGHT
    : targetHeight <= jumpStartHeight + jumpY + 0.04;
}

function shouldAutoJumpOntoTerrain(x, z){
  if (!autoJumpEnabled || !onGround) return false;
  if (obstacles.some(obstacle =>
    Math.abs(x - obstacle.x) < obstacle.hw + PLAYER_COLLISION_RADIUS &&
    Math.abs(z - obstacle.z) < obstacle.hd + PLAYER_COLLISION_RADIUS
  )) return false;
  const stepHeight = terrainHeightAt(x, z) - playerGroundHeight;
  return stepHeight > PLAYER_MAX_STEP_HEIGHT &&
    stepHeight <= PLAYER_MAX_JUMP_HEIGHT;
}

function resetPlayerVerticalPosition(){
  playerGroundHeight = terrainHeightAt(state.pos.x, state.pos.z);
  jumpStartHeight = playerGroundHeight;
  jumpY = 0;
  velY = 0;
  onGround = true;
  state.pos.y = 1.65 + playerGroundHeight;
  _jumpSafe.set(state.pos.x, playerGroundHeight, state.pos.z);
}

function recoverPlayerFromObstacleOverlap(){
  if (!playerCollidesAt(state.pos.x, state.pos.z)) return false;

  const minX = -7.5 + PLAYER_COLLISION_RADIUS;
  const maxX = 7.5 - PLAYER_COLLISION_RADIUS;
  const minZ = -6.5 + PLAYER_COLLISION_RADIUS;
  const maxZ = 6.5 - PLAYER_COLLISION_RADIUS;
  let best = null;
  let bestDistance = Infinity;
  const consider = (x, z) => {
    x = clamp(x, minX, maxX);
    z = clamp(z, minZ, maxZ);
    if (playerCollidesAt(x, z)) return;
    const distance = Math.hypot(x - state.pos.x, z - state.pos.z);
    if (distance < bestDistance){
      best = { x, z };
      bestDistance = distance;
    }
  };

  for (const obstacle of obstacles){
    if (Math.abs(state.pos.x - obstacle.x) >=
          obstacle.hw + PLAYER_COLLISION_RADIUS ||
        Math.abs(state.pos.z - obstacle.z) >=
          obstacle.hd + PLAYER_COLLISION_RADIUS) continue;
    const gap = PLAYER_COLLISION_RADIUS + 0.02;
    consider(obstacle.x - obstacle.hw - gap, state.pos.z);
    consider(obstacle.x + obstacle.hw + gap, state.pos.z);
    consider(state.pos.x, obstacle.z - obstacle.hd - gap);
    consider(state.pos.x, obstacle.z + obstacle.hd + gap);
  }

  for (let distance = 0.1; !best && distance <= 4; distance += 0.1){
    for (let direction = 0; direction < 16; direction++){
      const angle = direction * Math.PI / 8;
      consider(
        state.pos.x + Math.cos(angle) * distance,
        state.pos.z + Math.sin(angle) * distance
      );
    }
  }
  if (!best) return false;

  state.pos.x = best.x;
  state.pos.z = best.z;
  playerGroundHeight = terrainHeightAt(best.x, best.z);
  jumpStartHeight = playerGroundHeight;
  jumpY = 0;
  velY = 0;
  onGround = true;
  _jumpSafe.set(best.x, playerGroundHeight, best.z);
  return true;
}

function tryJump(){
  if (!onGround || state.view !== 'world' || state.ended ||
      isBossCinematicActive()) return;
  recoverPlayerFromObstacleOverlap();
  jumpStartHeight = playerGroundHeight;
  velY = JUMP_VELOCITY;
  onGround = false;
  _jumpSafe.set(state.pos.x, playerGroundHeight, state.pos.z);
  audio.beep(420, 0.05, 0.03, 'triangle');
}

function updateJump(dt){
  if (onGround) return;
  let remaining = dt;
  let landed = false;
  while (remaining > 0 && !onGround){
    const step = Math.min(remaining, 1 / 120);
    velY -= JUMP_GRAVITY * step;
    jumpY += velY * step;
    remaining -= step;
    const groundHeight = terrainHeightAt(state.pos.x, state.pos.z);
    if (velY <= 0 && jumpStartHeight + jumpY <= groundHeight){
      landed = true;
      playerGroundHeight = groundHeight;
      jumpStartHeight = groundHeight;
      jumpY = 0;
      velY = 0;
      onGround = true;
    }
  }
  if (landed){
    audio.step();
    if (playerCollidesAt(state.pos.x, state.pos.z)){
      if (!recoverPlayerFromObstacleOverlap() &&
          !playerCollidesAt(_jumpSafe.x, _jumpSafe.z)){
        state.pos.x = _jumpSafe.x;
        state.pos.z = _jumpSafe.z;
        playerGroundHeight = terrainHeightAt(state.pos.x, state.pos.z);
        jumpStartHeight = playerGroundHeight;
        jumpY = 0;
        velY = 0;
        state.pos.y = 1.65 + playerGroundHeight;
      }
    }
  }
}

/* ---------- 紧张态镜头抖动 ----------
   多频率正弦叠加：高频细颤 + 低频摇摆，幅度 ∝ 紧张值 × 移动强度。
   抖动是"吓到手抖"，不是晕动症模拟器，上限刻意压得很小。 */
const SHAKE_MAX = 0.011;          // 最大角偏移（弧度，约 0.63°）
let lastMoveSpeed = 0;
let actualPlayerMoveSpeed = 0;
let shakeT = 0;

function applyShake(dt){
  const t = getTension();
  if (t < 0.02 || !shakeEnabled){ lastMoveSpeed = 0; return; }
  shakeT += dt;
  const move = clamp(lastMoveSpeed / 5, 0, 1);
  const amp = SHAKE_MAX * t * (0.30 + 0.70 * move);
  const n1 = Math.sin(shakeT * 37.3) * Math.sin(shakeT * 11.7);
  const n2 = Math.sin(shakeT * 23.1 + 1.3) * Math.sin(shakeT * 7.9 + 0.6);
  camera.rotation.x += (n2 * 0.6 - n1 * 0.4) * amp;
  camera.rotation.y += (n1 * 0.7 + n2 * 0.5) * amp;
}

/* ---------- 出拳视角回弹 ---------- */
let recoilPitch = 0, recoilYaw = 0;
function kickView(pitchAmt, yawAmt){
  recoilPitch = clamp(recoilPitch + pitchAmt, -0.10, 0.10);
  recoilYaw   = clamp(recoilYaw   + yawAmt,   -0.10, 0.10);
}

/* =========================================================
   小地图
   ========================================================= */
let mmFrameSkip = 0;
function drawMinimap(replayMap = null){
  if (!replayMap && ++mmFrameSkip % 4 !== 0) return;
  const c = minimap, ctx = mmCtx;
  const W = c.width, H = c.height;
  ctx.fillStyle = 'rgba(10,13,20,.85)';
  ctx.fillRect(0, 0, W, H);

  /* 世界：x∈[-8,8], z∈[-7,7] */
  const sx = W / 16, sy = H / 14;
  const tx = x => (x + 8) * sx;
  const ty = z => (z + 7) * sy;
  const mapState = replayMap || captureLiveMinimapState();

  /* 障碍 */
  ctx.fillStyle = '#2a3242';
  for (const o of obstacles){
    ctx.fillRect(
      tx(o.x - o.hw), ty(o.z - o.hd),
      o.hw * 2 * sx, o.hd * 2 * sy
    );
  }
  for (const patch of mapState.terrain || []){
    const height = patch.height || 0;
    const alpha = Math.min(0.35, Math.abs(height) * 0.14);
    ctx.fillStyle = height >= 0
      ? `rgba(255,174,64,${alpha})`
      : `rgba(91,140,255,${alpha})`;
    ctx.fillRect(tx(patch.x - 0.5), ty(patch.z - 0.5), sx, sy);
  }

  /* NPC */
  for (const n of npcs){
    const ud = n.userData;
    if (!ud) continue;
    ctx.fillStyle = ud.state === 'seated' ? '#6a7a9a' : '#c08050';
    ctx.beginPath();
    ctx.arc(tx(n.group.position.x), ty(n.group.position.z), 2.2, 0, 7);
    ctx.fill();
  }

  /* 老师 */
  if (teacher){
    ctx.fillStyle = '#ffcc57';
    ctx.beginPath();
    ctx.arc(tx(teacher.group.position.x), ty(teacher.group.position.z), 2.8, 0, 7);
    ctx.fill();
  }

  for (const skill of mapState.skills){
    ctx.save();
    ctx.strokeStyle = skill.kind === 'blind'
      ? skill.phase === 'warning' ? '#e84dff' : '#a778b2'
      : skill.kind === 'terrain' ? '#ffd05a'
        : skill.kind === 'melee' ? '#ff8156'
          : skill.kind === 'clonePotion' ? '#8df0a0'
            : skill.kind === 'metroTrack'
              ? skill.phase === 'laying' ? '#c29aff' : '#ff7167'
              : skill.kind === 'metroTrain' ? '#ff5368'
                : skill.kind === 'bird' ? '#a7eaff'
                  : skill.phase === 'warning' ? '#ffbe3d' : '#ff5268';
    ctx.fillStyle = skill.kind === 'blind'
      ? skill.phase === 'warning' ? 'rgba(232,77,255,.16)' : 'rgba(167,120,178,.09)'
      : skill.kind === 'terrain' ? 'rgba(255,208,90,.16)'
        : skill.kind === 'melee' ? 'rgba(255,129,86,.12)'
          : skill.kind === 'clonePotion' ? 'rgba(141,240,160,.12)'
            : skill.kind === 'artillery' ? 'rgba(255,82,104,.16)'
              : skill.phase === 'warning' ? 'rgba(255,190,61,.12)'
                : 'rgba(255,82,104,.14)';
    ctx.lineWidth = 1.6;
    if (skill.kind === 'blind'){
      ctx.beginPath();
      ctx.arc(tx(skill.x), ty(skill.z),
        Math.max(3, (skill.radius || BOSS_BLIND_ZONE_RADIUS) * sx),
        0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (skill.kind === 'charge'){
      ctx.beginPath();
      ctx.moveTo(tx(skill.x), ty(skill.z));
      ctx.lineTo(tx(skill.endX), ty(skill.endZ));
      ctx.stroke();
    } else if (skill.kind === 'zone'){
      ctx.fillRect(tx(skill.x - skill.hw), ty(skill.z - skill.hd),
        skill.hw * 2 * sx, skill.hd * 2 * sy);
      ctx.strokeRect(tx(skill.x - skill.hw), ty(skill.z - skill.hd),
        skill.hw * 2 * sx, skill.hd * 2 * sy);
    } else if (skill.kind === 'terrain' || skill.kind === 'melee' ||
               skill.kind === 'artillery' || skill.kind === 'clonePotion'){
      if (skill.kind === 'clonePotion' &&
          Number.isFinite(skill.targetX) && Number.isFinite(skill.targetZ)){
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.moveTo(tx(skill.x), ty(skill.z));
        ctx.lineTo(tx(skill.targetX), ty(skill.targetZ));
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.beginPath();
      ctx.arc(tx(skill.x), ty(skill.z),
        Math.max(3, (skill.radius || 0.5) * sx), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (skill.kind === 'desk'){
      ctx.strokeStyle = skill.phase === 'warning' ? '#ffbe3d' : '#ff7167';
      ctx.strokeRect(tx(skill.x) - 3.5, ty(skill.z) - 3.5, 7, 7);
    } else if (skill.kind === 'metroTrack'){
      if (!skill.points || skill.points.length < 2){
        ctx.restore();
        continue;
      }
      ctx.lineWidth = 1.3;
      ctx.setLineDash(skill.phase === 'laying' ? [3, 2] : []);
      ctx.beginPath();
      ctx.moveTo(tx(skill.points[0].x), ty(skill.points[0].z));
      for (let index = 1; index < skill.points.length; index++){
        ctx.lineTo(tx(skill.points[index].x), ty(skill.points[index].z));
      }
      ctx.stroke();
    } else if (skill.kind === 'metroTrain'){
      ctx.fillStyle = '#ff5368';
      ctx.fillRect(tx(skill.x) - 3, ty(skill.z) - 2, 6, 4);
      ctx.strokeRect(tx(skill.x) - 3, ty(skill.z) - 2, 6, 4);
    } else if (skill.kind === 'bird'){
      if (Number.isFinite(skill.endX) && Number.isFinite(skill.endZ)){
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.moveTo(tx(skill.x), ty(skill.z));
        ctx.lineTo(tx(skill.endX), ty(skill.endZ));
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(tx(skill.x), ty(skill.z), 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  const pulse = 0.7 + 0.3 * Math.sin(performance.now() * 0.01);
  for (const guard of mapState.guards){
    const x = tx(guard.x), y = ty(guard.z);
    const elite = guard.kind === 'flagger' || guard.kind === 'cannon' ||
      guard.kind === 'pharmacist';
    const color = guard.kind === 'flagger' ? `rgba(255,195,0,${pulse})`
      : guard.kind === 'cannon' ? `rgba(0,235,255,${pulse})`
        : guard.kind === 'pharmacist' ? `rgba(255,55,225,${pulse})`
        : `rgba(255,68,68,${pulse})`;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, elite ? 4.5 : 3.2, 0, Math.PI * 2);
    ctx.fill();
    if (elite){
      ctx.strokeStyle = guard.kind === 'flagger' ? '#fff2a1'
        : guard.kind === 'pharmacist' ? '#ffd0f5' : '#c9fbff';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  for (const clone of mapState.clones || []){
    const x = tx(clone.x), y = ty(clone.z);
    ctx.fillStyle = '#c347ff';
    ctx.strokeStyle = '#f1d8ff';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(x, y - 5);
    ctx.lineTo(x + 5, y);
    ctx.lineTo(x, y + 5);
    ctx.lineTo(x - 5, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  if (mapState.boss){
    const x = tx(mapState.boss.x), y = ty(mapState.boss.z);
    ctx.fillStyle = '#ff2d55';
    ctx.beginPath();
    ctx.moveTo(x, y - 6);
    ctx.lineTo(x + 6, y);
    ctx.lineTo(x, y + 6);
    ctx.lineTo(x - 6, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffe0e6';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  /* 玩家 + 朝向 */
  const px = tx(mapState.player.x), py = ty(mapState.player.z);
  ctx.fillStyle = '#5b8cff';
  ctx.beginPath();
  ctx.arc(px, py, 3.4, 0, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(91,140,255,.85)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px - Math.sin(mapState.player.yaw) * 9, py - Math.cos(mapState.player.yaw) * 9);
  ctx.stroke();
}

function captureLiveMinimapState(){
  const guards = securityGuards
    .filter(guard => guard.userData.alive)
    .map(guard => ({
      x: guard.group.position.x,
      z: guard.group.position.z,
      kind: guard.userData.bossFlagger ? 'flagger'
        : guard.userData.bossCannon ? 'cannon'
          : guard.userData.pharmacist ? 'pharmacist' : 'guard'
    }));
  const clones = bossClones
    .filter(clone => clone.userData.alive)
    .map(clone => ({
      x: clone.position.x,
      z: clone.position.z,
      role: clone.userData.cloneRole
    }));
  const terrain = terrainPatches
    .filter(patch => Math.abs(patch.height) > 0.001)
    .map(patch => {
      const column = patch.index % TERRAIN_GRID_COLUMNS;
      const row = Math.floor(patch.index / TERRAIN_GRID_COLUMNS);
      const center = terrainCellCenter(column, row);
      return { x: center.x, z: center.z, height: patch.height };
    });
  const skills = [];
  for (const zone of bossZones){
    skills.push({
      kind: 'zone', x: zone.x, z: zone.z, hw: zone.hw, hd: zone.hd, phase: zone.phase
    });
  }
  for (const zone of bossBlindZones){
    if (zone.group.parent === scene){
      skills.push({
          kind: 'blind',
          x: zone.x,
          z: zone.z,
          radius: BOSS_BLIND_ZONE_RADIUS,
          phase: bossBlindHighlightIn > 0 ? 'warning' : 'active'
      });
    }
  }
  if (bossChargeMotion){
    const charge = bossChargeMotion;
    const remaining = Math.max(0, charge.distance - (charge.traveled || 0));
    const x = charge.phase === 'dash'
      ? charge.start.x + charge.dx * (charge.traveled || 0) : charge.start.x;
    const z = charge.phase === 'dash'
      ? charge.start.z + charge.dz * (charge.traveled || 0) : charge.start.z;
    skills.push({
      kind: 'charge', x, z,
      endX: x + charge.dx * remaining,
      endZ: z + charge.dz * remaining
    });
  }
  if (bossTerrainMotion && bossTerrainMotion.target){
    skills.push({
      kind: 'terrain',
      x: bossTerrainMotion.target.x,
      z: bossTerrainMotion.target.z,
      radius: BOSS_TERRAIN_EFFECT_RADIUS,
      phase: bossTerrainMotion.phase
    });
  }
  if (finalBoss && finalBoss.userData.alive && bossMelee){
    skills.push({
      kind: 'melee',
      x: finalBoss.position.x,
      z: finalBoss.position.z,
      radius: BOSS_MELEE_RANGE,
      phase: 'warning'
    });
  }
  for (const clone of bossClones){
    const melee = clone.userData.melee;
    if (clone.userData.alive && melee){
      skills.push({
        kind: 'melee',
        x: clone.position.x,
        z: clone.position.z,
        radius: BOSS_MELEE_RANGE,
        phase: 'warning'
      });
    }
  }
  for (const bird of bossBluebirds){
    if (!bird.alive || bird.phase === 'death') continue;
    const skill = {
      kind: 'bird',
      x: bird.group.position.x,
      z: bird.group.position.z,
      phase: bird.phase
    };
    if ((bird.phase === 'warning' || bird.phase === 'dive') && bird.target){
      skill.endX = bird.target.x;
      skill.endZ = bird.target.z;
    }
    skills.push(skill);
  }
  for (const target of bossCloneArtilleryTargets){
    skills.push({
      kind: 'artillery',
      x: target.x,
      z: target.z,
      radius: BOSS_CLONE_ARTILLERY_RADIUS,
      phase: 'warning'
    });
  }
  for (const shell of bossCloneArtilleryShells){
    if (shell.phase === 'falling' || shell.phase === 'impact'){
      skills.push({
        kind: 'artillery',
        x: shell.x,
        z: shell.z,
        radius: BOSS_CLONE_ARTILLERY_RADIUS,
        phase: shell.phase
      });
    }
  }
  for (const spray of pharmacistSprays){
    if (spray.minimapSkill){
      skills.push(Object.assign({ phase: 'active' }, spray.minimapSkill));
    }
  }
  if (bossMetroMotion){
    for (const route of bossMetroMotion.routes){
      const points = [];
      for (let index = 0; index <= 24; index++){
        const point = route.curve.getPointAt(index / 24);
        points.push({ x: point.x, z: point.z });
      }
      skills.push({
        kind: 'metroTrack',
        points,
        phase: bossMetroMotion.phase
      });
      if (route.train && route.train.visible){
        const position = route.train.getWorldPosition(new THREE.Vector3());
        skills.push({
          kind: 'metroTrain',
          x: position.x,
          z: position.z,
          phase: 'active'
        });
      }
    }
  }
  if (bossDeskMotion){
    for (const job of bossDeskMotion.jobs){
      if (job.marker && job.marker.parent === scene){
        skills.push({
          kind: 'desk', x: job.marker.position.x, z: job.marker.position.z,
          phase: 'warning'
        });
      } else if (job.desk && !job.done &&
                 (bossDeskMotion.phase === 'slide' ||
                  bossDeskMotion.phase === 'return')){
        skills.push({
          kind: 'desk', x: job.desk.position.x, z: job.desk.position.z,
          phase: 'active'
        });
      }
    }
  }
  return {
    player: { x: state.pos.x, z: state.pos.z, yaw: state.yaw },
    boss: state.bossActive && finalBoss && finalBoss.userData.alive
      ? { x: finalBoss.position.x, z: finalBoss.position.z } : null,
    guards,
    clones,
    terrain,
    skills
  };
}
