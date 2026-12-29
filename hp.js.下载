'use strict';
/* =========================================================
   hp —— 玩家血条（打倒监考后才显示）
   ---------------------------------------------------------
   - 默认隐藏；监考倒台一刻显示，并提醒"你现在有血条了"；
   - 被保安抓住扣 1 格，窗口闪红 + 左下角提示"你被命中了！"；
   - 扣到 0 走"被保安抓走"结局；
   - 玩家侧 1 秒受击无敌（PLAYER_HURT_INVULN）：任何保安都能动手，
     但玩家 1 秒内只会真的掉一格。
   ========================================================= */

const HP_MIN = 1, HP_MAX = 10, HP_DEFAULT = 3;
let initialHp = HP_DEFAULT;
const PLAYER_HURT_INVULN = 1000;   /* 玩家受击无敌：1 秒内无论几个保安都只掉一格 */

/* 纯函数：本次被抓是扣血还是致命 */
function guardHitResult(hpVisible, hp){
  if (!hpVisible || hp <= 0) return 'fatal';
  if (hp - 1 <= 0) return 'fatal';
  return 'damage';
}

function playerFlaggerInvulnerable(now = state.worldTime){
  return now < (state.flaggerInvulnerableUntil || 0);
}

/* 纯函数：此刻是否处于任意玩家无敌期（时间基准为世界时钟，单位秒） */
function playerInvulnerable(now){
  return playerDashInvulnerable() || playerFlaggerInvulnerable(now) ||
    now - (state.lastDamageAt || 0) < PLAYER_HURT_INVULN / 1000;
}

function advancePlayerInvulnerabilityDuringTimeStop(dt){
  if (dt <= 0) return;
  const flaggerInvulnerableUntil = state.flaggerInvulnerableUntil || 0;
  if (flaggerInvulnerableUntil > state.worldTime){
    state.flaggerInvulnerableUntil = Math.max(
      state.worldTime, flaggerInvulnerableUntil - dt
    );
  }
  if (Number.isFinite(state.lastDamageAt) && state.lastDamageAt > -900){
    state.lastDamageAt -= dt;
  }
}

function initHp(){
  state.hpMax = initialHp;
  state.hp = state.hpMax;
  state.hpVisible = false;
  state.shields = 0;
  state.flaggerInvulnerableUntil = 0;
  renderHp();
}

function setInitialHp(value){
  initialHp = Math.round(clamp(value, HP_MIN, HP_MAX));
  state.shields = Math.min(state.shields || 0, initialHp);
  if (!state.started){
    state.hpMax = initialHp;
    state.hp = initialHp;
    state.hpVisible = false;
  } else {
    state.hpMax = initialHp;
    state.hp = Math.min(state.hp, state.hpMax);
  }
  renderHp();
}

/* 监考倒台：亮出血条 */
function revealHp(){
  if (state.hpVisible) return;
  state.hpVisible = true;
  state.hp = state.hpMax;
  renderHp();
  toast('你现在有血条了', 2600);
}

function renderHp(){
  const bar = $('hpBar');
  if (!bar) return;
  bar.classList.toggle('hidden', !!state.dreamWorldActive);
  bar.classList.toggle('show', !!state.hpVisible && !state.dreamWorldActive);
  bar.classList.toggle('poisoned', playerPoisonRemaining > 0);
  updatePlayerInvulnerabilityIndicator();
  let cells = Array.from(bar.querySelectorAll(':scope > i'));
  while (cells.length < state.hpMax){
    const cell = document.createElement('i');
    bar.appendChild(cell);
    cells.push(cell);
  }
  while (cells.length > state.hpMax){
    cells.pop().remove();
  }
  for (let i = 0; i < cells.length; i++){
    cells[i].classList.remove('shield');
    cells[i].classList.toggle('on', i < state.hp);
  }

  updatePersistentSegmentTreePlayerMaximums();
  const shieldOverlay = $('hpShieldOverlay');
  if (!shieldOverlay) return;
  while (shieldOverlay.children.length < state.shields){
    const shield = document.createElement('i');
    shield.className = 'shield';
    shieldOverlay.appendChild(shield);
  }
  while (shieldOverlay.children.length > state.shields){
    shieldOverlay.lastElementChild.remove();
  }
  updatePersistentSegmentTreePlayerMaximums();
}

function updatePlayerInvulnerabilityIndicator(){
  const bar = $('hpBar');
  if (bar) bar.classList.toggle('invulnerable', playerFlaggerInvulnerable());
  const timer = $('hpInvulnerabilityTimer');
  if (!timer) return;
  const remaining = Math.max(
    0, (state.flaggerInvulnerableUntil || 0) - state.worldTime
  );
  timer.classList.toggle('show', remaining > 0);
  if (remaining > 0) timer.textContent = `无敌 ${remaining.toFixed(1)}s`;
}

function flashPlayerHpBar(){
  const bar = $('hpBar');
  if (!bar || !state.hpVisible) return;
  bar.classList.remove('mystery-greedy-flash');
  void bar.offsetWidth;
  bar.classList.add('mystery-greedy-flash');
}

/* 受到攻击时扣血；普通攻击默认 1 点，爆炸可传入更高伤害。返回是否还活着 */
function damagePlayer(g, now, message = '你被命中了！', amount = 1,
                      { bypassShields = false, ignoreWeakness = false } = {}){
  if (playerDashInvulnerable() || playerFlaggerInvulnerable(now)) return true;
  if (selectedPassiveSkill === 'mysteryGreedy' && Math.random() < 0.1){
    flashPlayerHpBar();
    toast('神秘贪心触发：闪避了此次伤害！', 1400);
    return true;
  }
  const weaknessMultiplier = !ignoreWeakness &&
    state.worldTime < (playerWeaknessUntil || 0) ? 1.5 : 1;
  const damage = Math.max(1, Math.floor(amount * weaknessMultiplier));
  /* 命中反馈：窗口闪红 + 左下角提示（与出拳闪白是两回事） */
  if (redFlash && !lowFpsHitEffectsDisabled){
    redFlash.style.opacity = '0.55';
    setTimeout(() => { redFlash.style.opacity = '0'; }, 200);
  }
  audio.beep(160, 0.22, 0.07, 'sawtooth');
  const blocked = bypassShields ? 0 : Math.min(state.shields, damage);
  if (blocked > 0){
    state.shields -= blocked;
    renderHp();
    if (blocked === damage){
      toast(`银盾抵挡了 ${blocked} 点伤害！`, 1300);
      return true;
    }
    toast(`银盾抵挡了 ${blocked} 点伤害！`, 1300);
  }
  const hpDamage = damage - blocked;
  if (state.hpVisible && state.hp > hpDamage){
    state.hp -= hpDamage;
    renderHp();
    toast(hpDamage > 1 ? `${message}（${hpDamage} 点伤害）` : message, 1500);
    /* 把动手的保安推开一点，给玩家喘息空间 */
    if (g){
      const dx = g.group.position.x - state.pos.x;
      const dz = g.group.position.z - state.pos.z;
      const len = Math.hypot(dx, dz) || 1;
      g.group.position.x = state.pos.x + dx / len * 1.6;
      g.group.position.z = state.pos.z + dz / len * 1.6;
    }
    return true;
  }
  return false;   /* 血量耗尽 → 由调用方走结局 */
}
