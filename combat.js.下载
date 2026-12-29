'use strict';
/* =========================================================
   combat —— 殴打老师 / 保安 AI / 全员收尾
   （自 index.html 内联脚本拆出）
   ========================================================= */
/* =========================================================
   打老师 / 打保安
   ========================================================= */
const BOSS_CANNON_FIRE_INTERVAL = 5;
const BOSS_CANNON_FIRST_SHOT_DELAY_MIN = 2.5;
const BOSS_CANNON_FIRST_SHOT_DELAY_MAX = 4.5;
const BOSS_CANNON_PROJECTILE_SPEED = 4.5;
const BOSS_CANNON_RETREAT_DISTANCE = 4.6;
const BOSS_CANNON_APPROACH_DISTANCE = 6.4;
const BOSS_CANNON_STRAFE_DISTANCE = 2.4;
const BOSS_CANNON_STRAFE_DURATION_MIN = 1.1;
const BOSS_CANNON_STRAFE_DURATION_MAX = 1.7;
const BOSS_CANNON_STRAFE_PAUSE_MIN = 1.2;
const BOSS_CANNON_STRAFE_PAUSE_MAX = 2.3;
const BOSS_CANNON_EXPLOSION_RADIUS = 3.5;
const PVP_OPPONENT_GUARD_TARGET = 'pvp-opponent';
const PLAYER_CANNON_FIRE_INTERVAL = 1.5;
const PLAYER_O2_CANNON_FIRE_INTERVAL = 0;
const PLAYER_STAMINA_RECOVERY = Object.freeze({
  delay: 2,
  exhaustedDelay: 5,
  rate: 0.5
});
const PLAYER_O2_STAMINA_RECOVERY = Object.freeze({
  delay: 1.5,
  exhaustedDelay: 4,
  rate: 0.6
});
const PLAYER_RESEARCH_BASE_COOLDOWN = 90;
const PLAYER_RESEARCH_BASE_SKILL_COOLDOWN_MULTIPLIER = 1.125;
const PLAYER_O3_COOLDOWN_MINIMUM_ELAPSED = 5;
const PLAYER_O3_HEALTH_COST_INTERVAL = 15;
const PLAYER_O3_HEALTH_COST_MAX = 3;
const PLAYER_O3_HIT_INTERVAL = 0.15;
const bossCannonProjectiles = [];
const bossCannonExplosions = [];
const replicatedGuardProjectiles = [];
const BOSS_CLONE_POTION_FLIGHT_DURATION = 0.76;
const BOSS_CLONE_POTION_SCATTER_RADIUS = 3.8;
const BOSS_CLONE_POTION_SPLASH_RADIUS = 0.92;
const bossClonePotionProjectiles = [];
let playerCannonAmmo = 0;
let playerCannonLastShotAt = -Infinity;
const PLAYER_PAPER_AIRPLANE_RESPAWN_TIME = 30;
const PLAYER_PAPER_AIRPLANE_ASCENT_DURATION = 0.8;
const PLAYER_PAPER_AIRPLANE_DIVE_START = 2.4;
const PLAYER_PAPER_AIRPLANE_DIVE_DURATION = 0.9;
const playerPaperAirplaneFlights = [];
const playerPaperAirplaneForward = new THREE.Vector3(0, 0, -1);
let playerPaperAirplanes = 0;
let playerPaperAirplaneGeometry = null;
let playerPaperAirplaneMaterial = null;
const pharmacistBottles = [];
const pharmacistPotions = [];
const pharmacistSprays = [];
const playerDebuffBottles = [];
const PLAYER_ENERGY_CRYSTAL_INTERVAL = 30;
let playerHealingPotions = 0;
let playerSpeedPotions = 0;
let playerSlowPotions = 0;
let playerWeaknessPotions = 0;
let playerInvisibilityPotions = 0;
let selectedPlayerInventorySlot = 0;
let selectedActiveSkill = 'none';
let researchBaseEnabled = false;
let researchBaseCooldownUntil = 0;
let selectedPassiveSkill = 'none';
let playerEnergyCrystalTickIn = PLAYER_ENERGY_CRYSTAL_INTERVAL;
let playerActiveSkillCooldownUntil = 0;
let playerActiveSkillCooldownDuration = 0;
let playerTimeStopRemaining = 0;
let playerRandRemaining = 0;
let playerBlackHoleRemaining = 0;
let playerO3Remaining = 0;
let playerBlackHole = null;
let playerActiveSkillHudStatus = '';
let playerPoisonRemaining = 0;
let playerPoisonTickIn = 3;
let playerSpeedBuffUntil = 0;
let playerInvisibilityUntil = 0;
let playerSlowUntil = 0;
let playerWeaknessUntil = 0;
function getRealTimeSeconds(){
  return performance.now() / 1000;
}
const PLAYER_SPEED_POTION_DURATION = 10;
const PLAYER_ACTIVE_SKILL_COOLDOWN = {
  while1: 60,
  rand: 30,
  blackHole: 45,
  persistentSegmentTree: 75,
  o3Optimization: 75,
  eightToneChord: 80
};
const PLAYER_ACTIVE_SKILL_DURATION = {
  while1: 6,
  rand: 15,
  blackHole: 3,
  persistentSegmentTree: 0,
  o3Optimization: 7.5,
  eightToneChord: 0
};
const PLAYER_BLACK_HOLE_PULL_RADIUS = 8.5;
const PLAYER_BLACK_HOLE_PLACEMENT_DISTANCE = 3;
const PLAYER_DEBUFF_POTION_DURATION = 10;
const PLAYER_EIGHT_TONE_CHORD_RADIUS = 2.9;

function playerActiveSkillLabel(skill){
  if (skill === 'while1') return 'while(1)';
  if (skill === 'rand') return 'rand()';
  if (skill === 'blackHole') return '负环黑洞';
  if (skill === 'persistentSegmentTree') return '可持久化线段树';
  if (skill === 'o3Optimization') return 'O3优化';
  if (skill === 'eightToneChord') return '八音和弦';
  return '主动技能';
}

function playerActiveSkillCooldown(skill){
  const cooldown = PLAYER_ACTIVE_SKILL_COOLDOWN[skill] || 0;
  return cooldown * (researchBaseEnabled
    ? PLAYER_RESEARCH_BASE_SKILL_COOLDOWN_MULTIPLIER : 1);
}

function playerResearchBaseCooldownRemaining(worldTime = state.worldTime){
  return Math.max(0, researchBaseCooldownUntil - worldTime);
}

function playerO3OptimizationActive(){
  return selectedActiveSkill === 'o3Optimization' && playerO3Remaining > 0;
}

function playerBossHitInterval(baseInterval){
  return playerO3OptimizationActive()
    ? Math.min(baseInterval, PLAYER_O3_HIT_INTERVAL) : baseInterval;
}

function playerBossHitIntervalForRole(baseInterval, role = 'host'){
  if (role === 'guest'){
    return pvpSession.remote && pvpSession.remote.o3Remaining > 0
      ? Math.min(baseInterval, PLAYER_O3_HIT_INTERVAL)
      : baseInterval;
  }
  return playerBossHitInterval(baseInterval);
}

function playerRandActiveForRole(role = 'host'){
  return role === 'guest'
    ? !!(pvpSession.remote && pvpSession.remote.randRemaining > 0)
    : playerRandRemaining > 0;
}

function passiveSkillCooldownMultiplier(){
  if (selectedPassiveSkill !== 'simulationAnger') return 1;
  const maxHp = Math.max(1, state.hpMax);
  const healthRatio = clamp(state.hp, 0, maxHp) / maxHp;
  if (healthRatio < 0.3) return 1.5;
  if (healthRatio > 0.3 && healthRatio <= 0.6) return 1.2;
  return 1;
}

function playerStaminaRecoveryProfile(){
  return selectedPassiveSkill === 'o2Optimization'
    ? PLAYER_O2_STAMINA_RECOVERY : PLAYER_STAMINA_RECOVERY;
}

function playerCannonFireInterval(){
  return selectedPassiveSkill === 'o2Optimization'
    ? PLAYER_O2_CANNON_FIRE_INTERVAL : PLAYER_CANNON_FIRE_INTERVAL;
}

function updatePassiveSkillCooldown(worldDt){
  if (state.dreamWorldActive) return;
  if (selectedPassiveSkill === 'simulationAnger' && worldDt > 0 &&
      playerActiveSkillCooldownUntil > state.worldTime){
    const remaining = playerActiveSkillCooldownUntil - state.worldTime;
    playerActiveSkillCooldownUntil -=
      Math.min(remaining, worldDt) * (passiveSkillCooldownMultiplier() - 1);
  }
  if (selectedPassiveSkill === 'energyCrystal' && state.started &&
      !state.ended && worldDt > 0){
    playerEnergyCrystalTickIn -= worldDt;
    let restored = false;
    while (playerEnergyCrystalTickIn <= 0){
      const shieldLimit = Math.min(BOSS_SHIELD_MAX, state.hpMax);
      const hpBefore = state.hp;
      const shieldsBefore = state.shields;
      state.hp = Math.min(state.hpMax, state.hp + 1);
      state.shields = Math.min(shieldLimit, state.shields + 1);
      restored = restored || state.hp !== hpBefore ||
        state.shields !== shieldsBefore;
      playerEnergyCrystalTickIn += PLAYER_ENERGY_CRYSTAL_INTERVAL;
    }
    if (restored) renderHp();
  }
}
const PLAYER_INVISIBILITY_DURATION = 15;
const PLAYER_INVISIBILITY_DETECTION_RANGE = 3;
const SLOW_EFFECT_MULTIPLIER = 0.5;
const ELITE_DAMAGE_INTERVAL = 0.1;
const PHARMACIST_AURA_RADIUS = 2.1;
const PHARMACIST_SPEED_DURATION = 7;
const PHARMACIST_SPEED_BONUS = 0.35;
const PHARMACIST_SPEED_MULTIPLIER = 2;
const PHARMACIST_FLEE_DURATION = 3;
const PHARMACIST_HEAL_COOLDOWN = 6;
const PHARMACIST_BOTTLE_RANGE = 3.2;
const PHARMACIST_BOTTLE_SPLASH_RADIUS = 2.1;
const PLAYER_DEBUFF_BOTTLE_RANGE = 5.2;
const PLAYER_DEBUFF_BOTTLE_AIM_COS = 0.65;
const PHARMACIST_INVISIBILITY_SPLASH_RADIUS = 1.6;
const PHARMACIST_INVISIBILITY_COOLDOWN = 8;
const PHARMACIST_INVISIBILITY_CHANCE = 0.65;
const PHARMACIST_INVISIBILITY_DROP_CHANCE = 0.3;
const PHARMACIST_POISON_DURATION = 30;
const PHARMACIST_POISON_TICK_INTERVAL = 3;
const BOSS_FLAGGER_INVULNERABILITY_CHANCE = 1;
const BOSS_FLAGGER_INVULNERABILITY_DURATION = 3;
const PHARMACIST_FIRST_ATTACK_COOLDOWN = 0.6;
const PHARMACIST_FIRST_ATTACK_WINDUP_MIN = 0.15;
const PHARMACIST_FIRST_ATTACK_WINDUP_MAX = 0.3;
const PHARMACIST_BOTTLE_GRAVITY = 9.8;
const PHARMACIST_BOTTLE_FLIGHT_TIME = 0.82;
const PHARMACIST_ATTACK_WINDUP_MIN = 0.5;
const PHARMACIST_ATTACK_WINDUP_MAX = 1;
const PHARMACIST_PLAYER_SPEED_LIMIT = 8;
const PHARMACIST_POTION_COLORS = {
  healing: 0xff2020,
  speed: 0x258cff,
  slow: 0xadd8e6,
  weakness: 0x666666,
  poison: 0x6b8e6b,
  invisibility: 0xffffff,
  damage: 0x800000
};

const PLAYER_POTION_ITEMS = [
  { type: 'healing', label: '回血药水', key: '1', getCount: () => playerHealingPotions },
  { type: 'speed', label: '速度药水', key: '2', getCount: () => playerSpeedPotions },
  { type: 'slow', label: '缓慢药水', key: '3', getCount: () => playerSlowPotions },
  { type: 'weakness', label: '虚弱药水', key: '4', getCount: () => playerWeaknessPotions },
  { type: 'invisibility', label: '隐身药水', key: '5', getCount: () => playerInvisibilityPotions },
  {
    type: 'activeSkill',
    label: () => selectedActiveSkill === 'none'
      ? '主动技能（未携带）'
      : playerActiveSkillLabel(selectedActiveSkill),
    key: '6',
    getCount: () => {
      if (selectedActiveSkill === 'none') return '—';
      if (selectedActiveSkill === 'persistentSegmentTree'){
        return persistentSegmentTreeStatus();
      }
      const activeRemaining = selectedActiveSkill === 'while1'
        ? playerTimeStopRemaining
        : selectedActiveSkill === 'rand' ? playerRandRemaining
          : selectedActiveSkill === 'o3Optimization' ? playerO3Remaining
            : playerBlackHoleRemaining;
      if (activeRemaining > 0){
        return `${Math.ceil(activeRemaining)}s`;
      }
      const cooldown = Math.ceil(Math.max(
        0, playerActiveSkillCooldownUntil - state.worldTime
      ));
      return cooldown > 0 ? `${cooldown}s` : '就绪';
    }
  }
];

function renderPlayerPotions(){
  const display = $('playerPotions');
  if (!display) return;
  const slots = display.querySelectorAll('.inventory-slot');
  PLAYER_POTION_ITEMS.forEach((item, index) => {
    const slot = slots[index];
    if (!slot) return;
    slot.classList.toggle('selected', index === selectedPlayerInventorySlot);
    slot.setAttribute('aria-selected', String(index === selectedPlayerInventorySlot));
    const countValue = item.getCount();
    const label = typeof item.label === 'function' ? item.label() : item.label;
    slot.setAttribute('aria-label', `${label} ${countValue}，快捷键 ${item.key}`);
    const name = slot.querySelector('span');
    if (name) name.textContent = label;
    const count = slot.querySelector('.inventory-count');
    if (count) count.textContent = String(countValue);
    if (item.type === 'invisibility'){
      const timer = slot.querySelector('.inventory-timer');
      if (timer){
        const remaining = Math.max(0, playerInvisibilityUntil - state.worldTime);
        timer.textContent = remaining > 0 ? `${remaining.toFixed(1)}s` : '';
      }
    }
  });
  const researchBaseSlot = slots[PLAYER_POTION_ITEMS.length];
  if (researchBaseSlot){
    researchBaseSlot.classList.toggle('hidden', !researchBaseEnabled);
    researchBaseSlot.classList.remove('selected');
    researchBaseSlot.setAttribute('aria-selected', 'false');
    if (researchBaseEnabled){
      const remaining = playerResearchBaseCooldownRemaining();
      const countValue = remaining > 0 ? `${Math.ceil(remaining)}s` : '就绪';
      researchBaseSlot.setAttribute(
        'aria-label', `研发基地 ${countValue}，快捷键 X`
      );
      const name = researchBaseSlot.querySelector('span');
      if (name) name.textContent = '研发基地';
      const count = researchBaseSlot.querySelector('.inventory-count');
      if (count) count.textContent = countValue;
    }
  }
  updatePersistentSegmentTreePlayerMaximums();
}

function renderPlayerPassiveSkill(){
  const display = $('playerPassiveSkill');
  if (!display) return;
  let text;
  if (selectedPassiveSkill === 'mysteryGreedy'){
    text = '被动技能：神秘贪心｜受击时有 10% 概率闪避伤害，冲刺期间无敌';
  } else if (selectedPassiveSkill === 'simulationAnger'){
    text =
      `被动技能：模拟上火｜生命值低于 30% 时冷却速度 1.5×；高于 30% 且不超过 60% 时 1.2×；其余 1.0×（当前 ${passiveSkillCooldownMultiplier().toFixed(1)}×）`;
  } else if (selectedPassiveSkill === 'energyCrystal'){
    text = `被动技能：能量水晶｜${playerEnergyCrystalTickIn.toFixed(1)}秒后回复1血、1盾`;
  } else if (selectedPassiveSkill === 'o2Optimization'){
    const recovery = playerStaminaRecoveryProfile();
    text = `被动技能：O2优化｜冲刺距离 2.5 米；体力消耗后等待 ${recovery.delay} 秒、耗尽后等待 ${recovery.exhaustedDelay} 秒；恢复 ${recovery.rate} 点/秒，炮弹冷却 0 秒`;
  } else {
    text = '被动技能：不携带';
  }
  if (display.textContent !== text) display.textContent = text;
}

function cyclePlayerInventorySlot(){
  selectedPlayerInventorySlot =
    (selectedPlayerInventorySlot + 1) % PLAYER_POTION_ITEMS.length;
  renderPlayerPotions();
}

function useSelectedPlayerInventoryItem(){
  usePlayerPotion(PLAYER_POTION_ITEMS[selectedPlayerInventorySlot].type);
}

function renderPlayerConsumables(){
  renderPlayerCannonAmmo();
  renderPlayerPotions();
  renderPlayerPassiveSkill();
}

function updatePlayerActiveSkillHud(){
  if (state.dreamWorldActive) return;
  const activeSkill = PLAYER_POTION_ITEMS.find(item => item.type === 'activeSkill');
  const status = `${activeSkill ? activeSkill.getCount() : ''}|${
    researchBaseEnabled
      ? Math.ceil(playerResearchBaseCooldownRemaining()) : ''
  }`;
  if (status === playerActiveSkillHudStatus) return;
  playerActiveSkillHudStatus = status;
  renderPlayerPotions();
}

function addPlayerPotion(type){
  if (type === 'healing') playerHealingPotions++;
  else if (type === 'speed') playerSpeedPotions++;
  else if (type === 'slow') playerSlowPotions++;
  else if (type === 'weakness') playerWeaknessPotions++;
  else if (type === 'invisibility') playerInvisibilityPotions++;
  else return;
  renderPlayerPotions();
  const item = PLAYER_POTION_ITEMS.find(potion => potion.type === type);
  toast(`获得${item.label}！${type === 'slow'
    ? '按 F 选择后按 Q 使用。'
    : `按 ${item.key} 使用。`}`, 1800);
}

function usePlayerPotion(type){
  if (state.view !== 'world' || !state.started || state.ended ||
      state.frozen || state.dreamWorldActive || hasDialog() ||
      isBossCinematicActive()) return;
  if (type === 'researchBase'){
    openResearchBaseDialog();
    return;
  }
  if (type === 'activeSkill'){
    if (selectedActiveSkill === 'none'){
      toast('尚未携带主动技能。', 1400);
      return;
    }
    if (selectedActiveSkill === 'persistentSegmentTree'){
      const cooldownRemaining =
        playerActiveSkillCooldownUntil - state.worldTime;
      if (cooldownRemaining > 0){
        toast(`技能冷却中，还需 ${Math.ceil(cooldownRemaining)} 秒。`, 1400);
      } else if (persistentSegmentTreeSnapshot){
        beginPersistentSegmentTreeRewind();
      } else {
        persistentSegmentTreeSnapshot = capturePersistentSegmentTreeState();
        toast('战场状态已记录；再次使用可回溯至此时，物品、生命与护盾保留期间达到的最高值。', 3200);
      }
      updatePlayerActiveSkillHud();
      renderPlayerPotions();
      return;
    }
    if (playerTimeStopRemaining > 0 || playerRandRemaining > 0 ||
        playerBlackHoleRemaining > 0 || playerO3Remaining > 0){
      const remaining = Math.max(
        playerTimeStopRemaining, playerRandRemaining,
        playerBlackHoleRemaining, playerO3Remaining
      );
      toast(`主动技能生效中，还剩 ${Math.ceil(remaining)} 秒。`, 1400);
      return;
    }
    if (selectedActiveSkill === 'o3Optimization'){
      const cooldownRemaining = Math.max(
        0, playerActiveSkillCooldownUntil - state.worldTime
      );
      let duration = PLAYER_ACTIVE_SKILL_DURATION.o3Optimization;
      let healthCost = 0;
      if (cooldownRemaining > 0){
        const cooldownDuration = Math.max(
          playerActiveSkillCooldownDuration,
          playerActiveSkillCooldown(selectedActiveSkill)
        );
        const elapsed = clamp(
          cooldownDuration - cooldownRemaining, 0, cooldownDuration
        );
        if (elapsed < PLAYER_O3_COOLDOWN_MINIMUM_ELAPSED){
          toast(
            `O3优化冷却中，至少经过 ${PLAYER_O3_COOLDOWN_MINIMUM_ELAPSED} 秒后才能透支发动。`,
            1800
          );
          return;
        }
        healthCost = Math.min(
          PLAYER_O3_HEALTH_COST_MAX,
          Math.ceil(cooldownRemaining / PLAYER_O3_HEALTH_COST_INTERVAL)
        );
        if (state.hp <= healthCost){
          toast(`生命不足，透支发动 O3优化需要 ${healthCost} 点生命。`, 1800);
          return;
        }
        duration *= elapsed / cooldownDuration;
        state.hp -= healthCost;
        if (!state.hpVisible) revealHp();
        else renderHp();
      }
      playerActiveSkillCooldownDuration =
        playerActiveSkillCooldown(selectedActiveSkill);
      playerO3Remaining = duration;
      bossStamina = bossStaminaMax;
      bossStaminaRegenDelay = 0;
      bossStaminaExhausted = false;
      renderBossStamina();
      toast(
        `O3优化发动：持续 ${duration.toFixed(1)} 秒，冲刺 2.8 米，体力无限；Boss与分身受击间隔 0.15 秒，精英保持原有更短间隔` +
        (healthCost > 0 ? `，消耗 ${healthCost} 点生命。` : '。'),
        2600
      );
      updatePlayerActiveSkillHud();
      renderPlayerPotions();
      return;
    }
    const cooldownRemaining = playerActiveSkillCooldownUntil - state.worldTime;
    if (cooldownRemaining > 0){
      toast(`主动技能冷却中，还需 ${Math.ceil(cooldownRemaining)} 秒。`, 1400);
      return;
    }
    playerActiveSkillCooldownDuration =
      playerActiveSkillCooldown(selectedActiveSkill);
    if (selectedActiveSkill === 'eightToneChord'){
      const result = activateEightToneChord();
      if (!result.sent){
        toast('八音和弦未能同步，请确认联机连接正常。', 1800);
        return;
      }
      playerActiveSkillCooldownUntil =
        state.worldTime + playerActiveSkillCooldownDuration;
      if (result.pending){
        toast('八音和弦奏响！正在同步对手附近的保安……', 1800);
      } else {
        toast(result.converted
          ? `八音和弦奏响！${result.converted} 名范围内保安已加入己方。`
          : '八音和弦奏响，但半径 2.9 米内没有可转化的保安。',
        2200);
      }
      updatePlayerActiveSkillHud();
      renderPlayerPotions();
      return;
    } else if (selectedActiveSkill === 'while1'){
      if (isPvpGameActive()){
        if (!pvpSend({
          type: 'time-stop',
          duration: PLAYER_ACTIVE_SKILL_DURATION.while1
        })){
          toast('时停未能发送给对手，请确认联机连接正常。', 1800);
          return;
        }
        pvpSession.while1CastByMe = true;
      }
      playerTimeStopRemaining = PLAYER_ACTIVE_SKILL_DURATION.while1;
      toast(isPvpGameActive()
        ? `while(1) 发动：对手被时停 ${PLAYER_ACTIVE_SKILL_DURATION.while1} 秒，结束后冷却 ${playerActiveSkillCooldownDuration} 秒。`
        : `while(1) 发动：时停 ${PLAYER_ACTIVE_SKILL_DURATION.while1} 秒，结束后冷却 ${playerActiveSkillCooldownDuration} 秒。`,
      2200);
    } else if (selectedActiveSkill === 'rand'){
      playerRandRemaining = PLAYER_ACTIVE_SKILL_DURATION.rand;
      toast(`rand() 发动：效果持续 ${PLAYER_ACTIVE_SKILL_DURATION.rand} 秒，结束后冷却 ${playerActiveSkillCooldownDuration} 秒。`, 2200);
    } else {
      playerBlackHoleRemaining = PLAYER_ACTIVE_SKILL_DURATION.blackHole;
      createPlayerBlackHole();
      toast(`负环黑洞发动：持续 ${PLAYER_ACTIVE_SKILL_DURATION.blackHole} 秒，吸引 ${PLAYER_BLACK_HOLE_PULL_RADIUS} 米内的保安、精英怪和青鸟；结束后冷却 ${playerActiveSkillCooldownDuration} 秒。`, 2600);
    }
    renderPlayerPotions();
    return;
  }
  const item = PLAYER_POTION_ITEMS.find(potion => potion.type === type);
  if (!item) return;
  if (item.getCount() <= 0){
    toast(`没有${item.label}。`, 1200);
    return;
  }
  if (type === 'healing'){
    playerHealingPotions--;
    applyHealingPotionToPlayer();
    toast('喝下回血药水：生命恢复 2 点。', 2000);
  } else if (type === 'speed'){
    playerSpeedPotions--;
    playerSpeedBuffUntil = Math.max(playerSpeedBuffUntil, state.worldTime) +
      PLAYER_SPEED_POTION_DURATION;
    toast(`速度提升至 1.5 倍，持续 ${PLAYER_SPEED_POTION_DURATION} 秒。`, 1800);
  } else if (type === 'slow'){
    playerSlowPotions--;
    throwPlayerDebuffPotion(type);
  } else if (type === 'weakness'){
    playerWeaknessPotions--;
    throwPlayerDebuffPotion(type);
  } else if (type === 'invisibility'){
    playerInvisibilityPotions--;
    playerInvisibilityUntil = Math.max(playerInvisibilityUntil, state.worldTime) +
      PLAYER_INVISIBILITY_DURATION;
    toast(`隐身生效：敌人索敌范围缩短至 ${PLAYER_INVISIBILITY_DETECTION_RANGE} 米，持续 ${PLAYER_INVISIBILITY_DURATION} 秒。`, 2400);
  }
  renderPlayerPotions();
}

function playerIsInvisible(){
  return state.worldTime < playerInvisibilityUntil;
}

function playerIsWithinGuardDetectionRange(distance){
  if (!playerIsInvisible()) return true;
  if (actualPlayerMoveSpeed < 0.08) return false;
  return distance <= PLAYER_INVISIBILITY_DETECTION_RANGE;
}

function pvpRemotePlayerIsWithinGuardDetectionRange(position){
  const remote = pvpSession.remote;
  const remotePosition = pvpGetRemoteGuardTargetPosition();
  if (!remote || !remotePosition) return false;
  if (!remote.invisible) return true;
  if (remote.moveSpeed < 0.08) return false;
  const distance = Math.hypot(
    remotePosition.x - position.x,
    remotePosition.z - position.z,
    Math.max(0, remotePosition.y - 1.65) -
      terrainHeightAt(position.x, position.z)
  );
  return distance <= PLAYER_INVISIBILITY_DETECTION_RANGE;
}

function updateGuardWander(guard, dt, speedMultiplier = 1){
  if (dt <= 0) return;
  const data = guard.userData;
  const position = guard.group.position;
  if (data.wanderTarget && state.worldTime < data.wanderUntil &&
      Math.hypot(data.wanderTarget.x - position.x,
                 data.wanderTarget.z - position.z) > 0.35){
    const dx = data.wanderTarget.x - position.x;
    const dz = data.wanderTarget.z - position.z;
    moveWithObstacleAvoidance(
      position, data.wanderTarget.x, data.wanderTarget.z,
      (data.speed || GUARD_SPEED_BASE) * speedMultiplier * dt,
      0.3, data.wanderNavigation || (data.wanderNavigation = {})
    );
    guard.group.rotation.y = Math.atan2(dx, dz);
    return;
  }

  data.wanderTarget = null;
  data.wanderNavigation = null;
  for (let attempt = 0; attempt < 12; attempt++){
    const x = -7.2 + Math.random() * 14.4;
    const z = -6.2 + Math.random() * 12.4;
    if (Math.hypot(x - position.x, z - position.z) < 1 ||
        collides(x, z, 0.32)) continue;
    data.wanderTarget = { x, z };
    data.wanderUntil = state.worldTime + 2.5 + Math.random() * 3.5;
    break;
  }
}

function applyEnemyInvisibility(position, source){
  const expiresAt = state.worldTime + PLAYER_INVISIBILITY_DURATION;
  let affected = 0;
  for (const guard of securityGuards){
    if (!guard.userData.alive ||
        guardBelongsToPlayerFaction(guard) !==
          guardBelongsToPlayerFaction(source) ||
        Math.hypot(position.x - guard.group.position.x,
                   position.z - guard.group.position.z) > PHARMACIST_INVISIBILITY_SPLASH_RADIUS){
      continue;
    }
    guard.userData.invisibleUntil = Math.max(guard.userData.invisibleUntil || 0, expiresAt);
    affected++;
  }
  showPharmacistSpray(
    position, PHARMACIST_POTION_COLORS.invisibility,
    PHARMACIST_INVISIBILITY_SPLASH_RADIUS
  );
  if (affected){
    toast(
      `隐身药水使范围内 ${affected} 名${guardBelongsToPlayerFaction(source) ? '己方保安' : '敌人'}隐身 ${PLAYER_INVISIBILITY_DURATION} 秒。`,
      2000
    );
  }
}

function findPharmacistInvisibilityTarget(source){
  const allies = securityGuards.filter(guard =>
    guard !== source && guard.userData.alive &&
    guardBelongsToPlayerFaction(guard) ===
      guardBelongsToPlayerFaction(source)
  );
  let bestTarget = null;
  let bestCount = 0;
  let bestDistance = Infinity;
  for (const candidate of allies){
    const target = candidate.group.position;
    const distance = Math.hypot(
      target.x - source.group.position.x,
      target.z - source.group.position.z
    );
    if (distance > PHARMACIST_BOTTLE_RANGE) continue;
    const count = allies.filter(ally =>
      Math.hypot(
        ally.group.position.x - target.x,
        ally.group.position.z - target.z
      ) <= PHARMACIST_INVISIBILITY_SPLASH_RADIUS
    ).length;
    if (count > bestCount || (count === bestCount && distance < bestDistance)){
      bestTarget = target.clone();
      bestCount = count;
      bestDistance = distance;
    }
  }
  return bestTarget;
}

function applyHealingPotionToPlayer(){
  state.hp = Math.min(state.hpMax, state.hp + 2);
  renderHp();
}

function playerSpeedMultiplier(){
  const speedBonus = state.worldTime < playerSpeedBuffUntil ? 1.5 : 1;
  return speedBonus * playerSlowMultiplier() * bossZonePlayerSpeedMultiplier();
}

function playerSlowMultiplier(){
  return state.worldTime < playerSlowUntil ? SLOW_EFFECT_MULTIPLIER : 1;
}

function enemySlowMultiplier(data){
  return state.worldTime < (data.slowUntil || 0)
    ? SLOW_EFFECT_MULTIPLIER : 1;
}

function guardMovementSpeedMultiplier(guard){
  const speedBoost = state.worldTime < (guard.userData.speedBoostUntil || 0)
    ? PHARMACIST_SPEED_MULTIPLIER : 1;
  return speedBoost * enemySlowMultiplier(guard.userData);
}

const GUARD_TERRAIN_JUMP_SPEED = 6.5;
const GUARD_TERRAIN_GRAVITY = 14;
const GUARD_ATTACK_HEIGHT_TOLERANCE = 0.55;
const GUARD_TERRAIN_MAX_JUMP_HEIGHT =
  GUARD_TERRAIN_JUMP_SPEED * GUARD_TERRAIN_JUMP_SPEED /
  (2 * GUARD_TERRAIN_GRAVITY);

function updateGuardTerrainElevation(guard, dt){
  const data = guard.userData;
  const position = guard.group.position;
  const groundHeight = terrainHeightAt(position.x, position.z);
  if (data.terrainJumping){
    data.terrainJumpVelocity -= GUARD_TERRAIN_GRAVITY * dt;
    position.y += data.terrainJumpVelocity * dt;
    if (data.terrainJumpVelocity <= 0 && position.y <= groundHeight){
      position.y = groundHeight;
      data.terrainJumping = false;
      data.terrainJumpVelocity = 0;
    }
    return;
  }
  if (groundHeight > position.y + 0.12){
    if (groundHeight - position.y <= GUARD_TERRAIN_MAX_JUMP_HEIGHT){
      data.terrainJumping = true;
      data.terrainJumpVelocity = GUARD_TERRAIN_JUMP_SPEED;
    }
    return;
  }
  position.y = Math.max(groundHeight, position.y - 7 * dt);
}

function isPlayerFriendlyGuard(guard){
  return !!(guard && guard.userData.alive &&
    guard.userData.charmedByPlayer);
}

let friendlyGuardPresenceCacheTime = NaN;
let friendlyGuardPresenceCacheCount = -1;
let friendlyGuardPresenceCache = false;

function invalidateFriendlyGuardPresenceCache(){
  friendlyGuardPresenceCacheTime = NaN;
  friendlyGuardPresenceCacheCount = -1;
}

function hasPlayerFriendlyGuards(){
  if (friendlyGuardPresenceCacheTime !== state.worldTime ||
      friendlyGuardPresenceCacheCount !== securityGuards.length){
    friendlyGuardPresenceCacheTime = state.worldTime;
    friendlyGuardPresenceCacheCount = securityGuards.length;
    friendlyGuardPresenceCache = securityGuards.some(isPlayerFriendlyGuard);
  }
  return friendlyGuardPresenceCache;
}

function guardBelongsToPlayerFaction(guard){
  return !!(guard && guard.userData.charmedByPlayer);
}

function tintPlayerFriendlyGuard(guard){
  const tintedMaterials = [];
  guard.group.traverse(child => {
    if (!child.isMesh || !child.material) return;
    const tintMaterial = material => {
      const clone = material.clone();
      if (clone.color) clone.color.lerp(new THREE.Color(0x9861d1), 0.22);
      if (clone.emissive){
        clone.emissive.lerp(new THREE.Color(0x5c2c91), 0.12);
      }
      tintedMaterials.push(clone);
      return clone;
    };
    child.material = Array.isArray(child.material)
      ? child.material.map(tintMaterial)
      : tintMaterial(child.material);
  });
  guard.userData.factionTintMaterials = tintedMaterials;
}

function disposePlayerFriendlyGuardTint(guard){
  const materials = guard && guard.userData.factionTintMaterials;
  if (!materials) return;
  for (const material of materials) material.dispose();
  delete guard.userData.factionTintMaterials;
}

function activateEightToneChord(){
  if (isPvpGuest()){
    const sent = pvpSend({ type: 'eight-tone-chord' });
    if (sent) showPharmacistSpray(state.pos, 0x9c5bd1,
      PLAYER_EIGHT_TONE_CHORD_RADIUS);
    return { converted: 0, pending: sent, sent };
  }
  const converted = applyEightToneChordAt(
    state.pos,
    playerFeetHeight(),
    isPvpGameActive() ? pvpSession.role : ''
  );
  if (isPvpGameActive() && pvpSession.role === 'host'){
    pvpSendLocalState(true);
  }
  return { converted, pending: false, sent: true };
}

function applyEightToneChordAt(position, feetY, charmedByRole = ''){
  const radius = PLAYER_EIGHT_TONE_CHORD_RADIUS;
  let converted = 0;
  for (const guard of securityGuards){
    if (!guard.userData.alive || isPlayerFriendlyGuard(guard) ||
        Math.hypot(
          guard.group.position.x - position.x,
          guard.group.position.y - feetY,
          guard.group.position.z - position.z
        ) > radius) continue;
    guard.userData.charmedByPlayer = true;
    guard.userData.charmedByRole = charmedByRole;
    resetPlayerFriendlyGuardBehavior(guard);
    tintPlayerFriendlyGuard(guard);
    converted++;
  }
  if (converted) invalidateFriendlyGuardPresenceCache();
  showPharmacistSpray(position, 0x9c5bd1, radius);
  return converted;
}

function resetPlayerFriendlyGuardBehavior(guard){
  const data = guard.userData;
  data.factionTarget = null;
  data.factionTargetUnitsOnly = false;
  data.pvpHostileTarget = null;
  data.factionAttackCooldown = 0;
  data.combatNavigation = null;
  data.wanderTarget = null;
  data.wanderNavigation = null;

  if (data.bossCannon){
    data.cannonStrafeUntil = 0;
    data.cannonStrafeBlockedFor = 0;
    data.cannonStrafeTarget = null;
    data.cannonStrafeNavigation = null;
    data.cannonNextStrafeAt = state.worldTime;
  }
  if (data.pharmacist){
    data.pharmacistAttackWindupUntil = null;
    data.fleeNavigation = null;
    data.flankNavigation = null;
    data.flankUntil = 0;
    data.nextFlankAt = state.worldTime;
  }
}

function isFactionTargetAlive(target){
  if (target === 'player') return !state.ended;
  if (target === PVP_OPPONENT_GUARD_TARGET){
    const remote = pvpGetRemoteGuardTargetPosition();
    return !!remote && pvpSession.remote.hp > 0;
  }
  if (!target) return false;
  if (target.group) return !!target.userData.alive;
  return !!(target.userData && target.userData.alive);
}

function factionTargetPosition(target){
  if (target === 'player') return state.pos;
  if (target === PVP_OPPONENT_GUARD_TARGET){
    return pvpGetRemoteGuardTargetPosition();
  }
  if (!target) return null;
  return target.group ? target.group.position : target.position;
}

function factionTargetHeight(target){
  if (target === 'player') return playerFeetHeight();
  if (target === PVP_OPPONENT_GUARD_TARGET){
    const position = factionTargetPosition(target);
    return position ? Math.max(0, position.y - 1.65) : Infinity;
  }
  const position = factionTargetPosition(target);
  return position ? position.y : Infinity;
}

function factionTargetDistance(actorPosition, target){
  const targetPosition = factionTargetPosition(target);
  if (!targetPosition) return Infinity;
  const targetY = factionTargetHeight(target);
  return Math.hypot(
    actorPosition.x - targetPosition.x,
    actorPosition.y - targetY,
    actorPosition.z - targetPosition.z
  );
}

function findOpposingFlagger(actor){
  const actorPosition = actor.position || actor.group.position;
  const actorIsFriendly = isPlayerFriendlyGuard(actor);
  let flagger = null;
  let bestDistance = Infinity;
  for (const guard of securityGuards){
    if (!guard.userData.alive || !guard.userData.bossFlagger ||
        isPlayerFriendlyGuard(guard) === actorIsFriendly) continue;
    const distance = factionTargetDistance(actorPosition, guard);
    if (distance < bestDistance){
      flagger = guard;
      bestDistance = distance;
    }
  }
  return flagger;
}

function prioritizeOpposingFlagger(actor, target){
  if (!target || target === 'player' ||
      target === PVP_OPPONENT_GUARD_TARGET) return target;
  if (target.userData && target.userData.bossFlagger &&
      isFactionTargetAlive(target) &&
      isPlayerFriendlyGuard(target) !== isPlayerFriendlyGuard(actor)){
    return target;
  }
  return findOpposingFlagger(actor) || target;
}

function getHostileFactionTarget(actor, playerDetectable){
  const data = actor.userData;
  if (!hasPlayerFriendlyGuards()){
    data.factionTarget = null;
    data.factionTargetUnitsOnly = false;
    if (isPvpGameActive() && pvpSession.role === 'host'){
      const actorPosition = actor.position || actor.group.position;
      const localTarget = playerDetectable ? 'player' : null;
      const remotePosition = pvpGetRemoteGuardTargetPosition();
      const remoteTarget = remotePosition &&
        pvpRemotePlayerIsWithinGuardDetectionRange(actorPosition)
        ? PVP_OPPONENT_GUARD_TARGET : null;
      const candidates = [
        ...(localTarget ? [localTarget] : []),
        ...(remoteTarget ? [remoteTarget] : [])
      ];
      if (!candidates.length) return null;
      const nearest = candidates.reduce((best, candidate) =>
        factionTargetDistance(actorPosition, candidate) <
          factionTargetDistance(actorPosition, best) ? candidate : best
      );
      const current = data.pvpHostileTarget;
      if (candidates.includes(current) &&
          factionTargetDistance(actorPosition, current) <=
            factionTargetDistance(actorPosition, nearest) + 0.65){
        return current;
      }
      data.pvpHostileTarget = nearest;
      return nearest;
    }
    return playerDetectable ? 'player' : null;
  }
  const currentTarget = data.factionTarget;
  if (currentTarget === 'player' && isFactionTargetAlive(currentTarget)){
    return currentTarget;
  }
  if (isFactionTargetAlive(currentTarget) &&
      isPlayerFriendlyGuard(currentTarget)){
    data.factionTargetUnitsOnly = true;
    data.factionTarget = prioritizeOpposingFlagger(actor, currentTarget);
    return data.factionTarget;
  }
  const actorPosition = actor.position || actor.group.position;
  let target = !data.factionTargetUnitsOnly && playerDetectable
    ? 'player' : null;
  let bestDistance = target
    ? factionTargetDistance(actorPosition, target) : Infinity;
  for (const guard of securityGuards){
    if (!isPlayerFriendlyGuard(guard) || guard.group.visible === false) continue;
    const distance = factionTargetDistance(actorPosition, guard);
    if (distance < bestDistance){
      target = guard;
      bestDistance = distance;
    }
  }
  if (!target && data.factionTargetUnitsOnly && playerDetectable){
    target = 'player';
  }
  data.factionTargetUnitsOnly = !!target && target !== 'player';
  data.factionTarget = prioritizeOpposingFlagger(actor, target);
  return data.factionTarget;
}

function getPlayerFriendlyGuardTarget(guard){
  const data = guard.userData;
  if (isPvpGameActive() && pvpSession.role === 'host'){
    const charmedByRole = data.charmedByRole || pvpSession.role;
    const target = charmedByRole === pvpSession.role
      ? PVP_OPPONENT_GUARD_TARGET : 'player';
    return isFactionTargetAlive(target) ? target : null;
  }
  if (isFactionTargetAlive(data.factionTarget) &&
      data.factionTarget !== 'player' &&
      !isPlayerFriendlyGuard(data.factionTarget)){
    data.factionTarget = prioritizeOpposingFlagger(guard, data.factionTarget);
    return data.factionTarget;
  }
  let target = null;
  let bestDistance = Infinity;
  const considerTarget = candidate => {
    const distance = factionTargetDistance(guard.group.position, candidate);
    if (distance < bestDistance){
      target = candidate;
      bestDistance = distance;
    }
  };
  for (const candidate of securityGuards){
    if (candidate === guard || !candidate.userData.alive ||
        isPlayerFriendlyGuard(candidate)) continue;
    considerTarget(candidate);
  }
  if (isFinalBossCollisionActive()){
    considerTarget(finalBoss);
  }
  if (state.bossActive){
    for (const clone of bossClones){
      if (clone.userData.alive) considerTarget(clone);
    }
  }
  data.factionTarget = prioritizeOpposingFlagger(guard, target);
  return data.factionTarget;
}

function damageFactionTarget(target, damage = 1, sourceGuard = null){
  if (target === 'player' || target === PVP_OPPONENT_GUARD_TARGET){
    return handleGuardCatch(sourceGuard, target);
  }
  if (target && target.group) return killGuard(target, damage);
  if (target === finalBoss) return damageFinalBoss(damage);
  if (bossClones.indexOf(target) >= 0) return damageBossClone(target, damage);
  return false;
}

function updateFactionGuardCombat(guard, dt, target, attackRange = 1.15,
                                  moveToTarget = true){
  const data = guard.userData;
  const position = guard.group.position;
  const targetPosition = factionTargetPosition(target);
  if (!targetPosition) return;
  const dx = targetPosition.x - position.x;
  const dz = targetPosition.z - position.z;
  const distance = Math.hypot(dx, dz);
  const targetHeight = factionTargetHeight(target);
  const verticalDistance = Math.abs(targetHeight - position.y);
  if (moveToTarget && distance > attackRange && distance > 0.01){
    moveWithObstacleAvoidance(
      position, targetPosition.x, targetPosition.z,
      (data.speed || GUARD_SPEED_BASE) *
        guardMovementSpeedMultiplier(guard) * dt,
      0.3, data.combatNavigation || (data.combatNavigation = {})
    );
  }
  if (distance > 0.01) guard.group.rotation.y = Math.atan2(dx, dz);
  data.factionAttackCooldown = Math.max(
    0, (data.factionAttackCooldown || 0) - dt
  );
  if (distance <= attackRange &&
      verticalDistance < GUARD_ATTACK_HEIGHT_TOLERANCE &&
      data.factionAttackCooldown <= 0){
    data.factionAttackCooldown = 1.1;
    damageFactionTarget(target, 1, guard);
  }
}

function updatePlayerFriendlyGuard(guard, dt){
  const data = guard.userData;
  guard.group.visible = state.worldTime >= (data.invisibleUntil || 0);
  const target = getPlayerFriendlyGuardTarget(guard);
  if (target){
    const targetPosition = factionTargetPosition(target);
    if (data.bossCannon && targetPosition){
      const position = guard.group.position;
      const dx = targetPosition.x - position.x;
      const dz = targetPosition.z - position.z;
      updateBossCannonGuardMovement(
        guard, dt, dx, dz, Math.hypot(dx, dz), targetPosition
      );
      updateBossCannonGuard(
        guard, dt, target === 'player' ? camera.position : targetPosition,
        target
      );
    } else if (data.pharmacist && targetPosition){
      const position = guard.group.position;
      const dx = targetPosition.x - position.x;
      const dz = targetPosition.z - position.z;
      updatePharmacistGuard(
        guard, dt, dx, dz, Math.hypot(dx, dz),
        Math.abs(factionTargetHeight(target) - position.y),
        targetPosition, target, true, true
      );
    } else {
      updateFactionGuardCombat(guard, dt, target, 1.15);
    }
  } else {
    updateGuardWander(guard, dt, guardMovementSpeedMultiplier(guard));
  }
  if (data.pharmacist){
    if (state.worldTime >= (data.speedSprayReadyAt || 0)){
      applyPharmacistSpeedAura(guard);
      data.speedSprayReadyAt = state.worldTime + 18;
    }
    if (state.worldTime - (data.lastHealSprayAt || -Infinity) >=
        PHARMACIST_HEAL_COOLDOWN && findPharmacistHealTarget(guard)){
      pharmacistHealingSpray(guard);
    }
  }
}

function createEliteCooldownDisplay(guard){
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({
    map: texture, transparent: true, depthWrite: false
  });
  const sprite = new THREE.Sprite(material);
  sprite.position.set(0, 2.12, 0);
  sprite.scale.set(1.05, 0.263, 1);
  guard.group.add(sprite);
  guard.cooldownDisplay = {
    canvas,
    context: canvas.getContext('2d'),
    texture,
    material,
    sprite,
    lastProgress: -1,
    lastSeconds: '',
    lastBarsEnabled: null,
    lastCountdownEnabled: null
  };
  updateEliteCooldownDisplay(guard, true);
}

function addPharmacistGuardVisuals(guard){
  if (guard.healVial) return;
  const coat = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.72, 0.34),
    new THREE.MeshStandardMaterial({ color: 0x6d557f, roughness: 0.8 })
  );
  coat.position.set(0, 1.1, 0.19);
  guard.group.add(coat);
  const cross = new THREE.Mesh(
    new THREE.BoxGeometry(0.23, 0.08, 0.035),
    new THREE.MeshBasicMaterial({ color: PHARMACIST_POTION_COLORS.healing })
  );
  cross.position.set(0, 1.18, 0.37);
  guard.group.add(cross);
  const vial = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.09, 0.32, 8),
    new THREE.MeshStandardMaterial({
      color: PHARMACIST_POTION_COLORS.healing,
      emissive: PHARMACIST_POTION_COLORS.healing, emissiveIntensity: 0.35,
      transparent: true, opacity: 0.9
    })
  );
  vial.position.set(0.42, 1.05, 0.18);
  guard.group.add(vial);
  guard.healVial = vial;
}

function updateEliteCooldownDisplay(guard, force = false){
  const display = guard.cooldownDisplay;
  if (!display) return;
  if (isPlayerFriendlyGuard(guard)){
    display.sprite.visible = false;
    return;
  }
  const data = guard.userData;
  const isCannon = !!data.bossCannon;
  drawEliteCooldownDisplay(
    display,
    isCannon,
    data.alive,
    data[isCannon ? 'cannonCooldown' : 'pharmacistCooldown'],
    data[isCannon ? 'cannonCooldownDuration' : 'pharmacistCooldownDuration'],
    force
  );
}

function drawEliteCooldownDisplay(display, isCannon, alive, cooldown,
                                  cooldownDuration, force = false){
  if (!display) return;
  const showBar = display.showBarOverride === undefined
    ? eliteCooldownBarsEnabled : display.showBarOverride;
  const showCountdown = display.showCountdownOverride === undefined
    ? eliteCooldownCountdownEnabled : display.showCountdownOverride;
  display.sprite.visible = alive && (showBar || showCountdown);
  if (!display.sprite.visible) return;

  const remaining = Math.max(0, cooldown || 0);
  const duration = Math.max(
    remaining,
    cooldownDuration || 0,
    0.1
  );
  const progress = clamp(1 - remaining / duration, 0, 1);
  const seconds = remaining.toFixed(1);
  if (!force &&
      showBar === display.lastBarsEnabled &&
      showCountdown === display.lastCountdownEnabled &&
      seconds === display.lastSeconds &&
      Math.abs(progress - display.lastProgress) < 0.02) return;

  const context = display.context;
  context.clearRect(0, 0, display.canvas.width, display.canvas.height);
  context.fillStyle = 'rgba(5, 9, 16, 0.82)';
  context.fillRect(0, 0, display.canvas.width, display.canvas.height);
  context.font = 'bold 19px "Microsoft YaHei", sans-serif';
  context.textBaseline = 'middle';
  context.fillStyle = '#e8eef8';
  context.textAlign = 'left';
  context.fillText(display.label || (isCannon ? '炮兵' : '药剂师'), 12, 21);
  if (showCountdown){
    context.textAlign = 'right';
    context.fillText(`${seconds}s`, 244, 21);
  }
  if (showBar){
    const x = 12, y = 42, width = 232, height = 11;
    context.fillStyle = 'rgba(255,255,255,0.18)';
    context.fillRect(x, y, width, height);
    if (progress > 0){
      const gradient = context.createLinearGradient(x, y, x + width, y);
      gradient.addColorStop(0, '#56d6a0');
      gradient.addColorStop(1, '#54a0ff');
      context.fillStyle = gradient;
      context.fillRect(x, y, width * progress, height);
    }
  }
  display.texture.needsUpdate = true;
  display.lastProgress = progress;
  display.lastSeconds = seconds;
  display.lastBarsEnabled = showBar;
  display.lastCountdownEnabled = showCountdown;
}

function showHitCooldownOutline(entity){
  if (lowFpsHitEffectsDisabled || !entity || !entity.userData) return;
  let outline = entity.userData.hitCooldownOutline;
  if (!outline){
    const meshes = [];
    entity.traverse(child => {
      if (child.isMesh && child.geometry && !child.userData.noDebris){
        meshes.push(child);
      }
    });
    const material = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
      depthWrite: false
    });
    const lines = [];
    for (const mesh of meshes){
      const line = new THREE.LineSegments(
        new THREE.EdgesGeometry(mesh.geometry),
        material
      );
      line.frustumCulled = false;
      line.visible = true;
      mesh.add(line);
      lines.push(line);
    }
    outline = { lines, material };
    entity.userData.hitCooldownOutline = outline;
  }
  for (const line of outline.lines) line.visible = true;
}

function disposeHitCooldownOutline(entity){
  const outline = entity && entity.userData &&
    entity.userData.hitCooldownOutline;
  if (!outline) return;
  for (const line of outline.lines){
    if (line.parent) line.parent.remove(line);
    line.geometry.dispose();
  }
  outline.material.dispose();
  delete entity.userData.hitCooldownOutline;
}

function updateHitCooldownOutlines(){
  const worldTime = state.worldTime;
  const realTime = getRealTimeSeconds();
  for (const guard of securityGuards){
    const data = guard.userData;
    if (!data.alive || (!data.bossElite && !data.pharmacist)) continue;
    const outline = guard.group.userData.hitCooldownOutline;
    if (!outline) continue;
    const inCooldown = playerTimeStopRemaining > 0
      ? data.lastDamageRealTime !== undefined &&
        realTime - data.lastDamageRealTime <
          playerBossHitInterval(ELITE_DAMAGE_INTERVAL)
      : data.lastDamageAt !== undefined &&
        worldTime - data.lastDamageAt <
          playerBossHitInterval(ELITE_DAMAGE_INTERVAL);
    for (const line of outline.lines) line.visible = inCooldown;
  }

  if (!state.bossActive || !finalBoss || !finalBoss.userData.alive) return;
  const outline = finalBoss.userData.hitCooldownOutline;
  if (!outline) return;
  const inCooldown = playerTimeStopRemaining > 0
    ? realTime - finalBossLastPunchRealTime <
      playerBossHitInterval(BOSS_PUNCH_COOLDOWN)
    : worldTime - finalBossLastHitAt <
      playerBossHitInterval(BOSS_PUNCH_COOLDOWN);
  for (const line of outline.lines) line.visible = inCooldown;
}

function findPlayerDebuffPotionTarget(origin, forward){
  let bestTarget = null;
  let bestAlignment = PLAYER_DEBUFF_BOTTLE_AIM_COS;
  let bestDistance = Infinity;
  const considerTarget = (position, visible = true) => {
    if (!visible) return;
    const dx = position.x - origin.x;
    const dz = position.z - origin.z;
    const distance = Math.hypot(dx, dz);
    if (distance < 0.25 || distance > PLAYER_DEBUFF_BOTTLE_RANGE) return;
    const alignment = (dx * forward.x + dz * forward.z) / distance;
    if (alignment < PLAYER_DEBUFF_BOTTLE_AIM_COS) return;
    const target = new THREE.Vector3(position.x, 0.1, position.z);
    if (!pharmacistHasClearThrowPath(origin, target)) return;
    if (alignment > bestAlignment ||
        (Math.abs(alignment - bestAlignment) < 1e-4 &&
         distance < bestDistance)){
      bestTarget = target;
      bestAlignment = alignment;
      bestDistance = distance;
    }
  };

  for (const guard of securityGuards){
    if (!guard.userData.alive ||
        state.worldTime < (guard.userData.invisibleUntil || 0)) continue;
    considerTarget(guard.group.position);
  }
  if (state.bossActive && finalBoss && finalBoss.userData.alive &&
      finalBoss.visible){
    considerTarget(finalBoss.position);
  }
  if (state.bossActive){
    for (const clone of bossClones){
      if (clone.userData.alive && clone.visible){
        considerTarget(clone.position);
      }
    }
  }
  return bestTarget;
}

function throwPlayerDebuffPotion(type){
  const direction = new THREE.Vector3();
  camera.getWorldDirection(direction);
  const horizontalDirection = new THREE.Vector3(direction.x, 0, direction.z);
  if (horizontalDirection.lengthSq() < 1e-8){
    horizontalDirection.set(-Math.sin(state.yaw), 0, -Math.cos(state.yaw));
  }
  horizontalDirection.normalize();
  const origin = camera.position.clone().addScaledVector(direction, 0.42);
  const autoTarget = findPlayerDebuffPotionTarget(origin, horizontalDirection);
  const target = autoTarget ||
    origin.clone().addScaledVector(horizontalDirection, PLAYER_DEBUFF_BOTTLE_RANGE);
  target.y = 0.1;
  const flightTime = 0.95;
  const color = PHARMACIST_POTION_COLORS[type];
  const bottle = new THREE.Group();
  bottle.add(new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.11, 0.28, 8),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45 })
  ));
  bottle.add(new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 8, 8),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75 })
  ));
  bottle.position.copy(origin);
  scene.add(bottle);
  addBossReplayActor(bottle, 'visual');
  playerDebuffBottles.push({
    object: bottle,
    velocity: new THREE.Vector3(
      (target.x - origin.x) / flightTime,
      (target.y - origin.y + 0.5 * PHARMACIST_BOTTLE_GRAVITY *
        flightTime * flightTime) / flightTime,
      (target.z - origin.z) / flightTime
    ),
    elapsed: 0,
    gravity: PHARMACIST_BOTTLE_GRAVITY,
    maxFlightTime: flightTime + 0.3,
    type
  });
  const aimMessage = autoTarget
    ? '已自动瞄准前方敌人，'
    : '未锁定前方敌人，按视角方向投出；';
  toast(type === 'slow'
    ? `${aimMessage}缓慢药水命中范围内实体移速降低 50%。`
    : `${aimMessage}虚弱药水命中范围内敌人受到的伤害提高 50%。`, 2000);
}

function applyPlayerDebuffPotion(position, type){
  const expiresAt = state.worldTime + PLAYER_DEBUFF_POTION_DURATION;
  let affected = 0;
  for (const guard of securityGuards){
    if (!guard.userData.alive || isPlayerFriendlyGuard(guard) ||
        Math.hypot(position.x - guard.group.position.x,
                   position.z - guard.group.position.z) > PHARMACIST_BOTTLE_SPLASH_RADIUS){
      continue;
    }
    const key = type === 'slow' ? 'slowUntil' : 'weaknessUntil';
    guard.userData[key] = Math.max(guard.userData[key] || 0, expiresAt);
    affected++;
  }
  if (isFinalBossCollisionActive() &&
      Math.hypot(position.x - finalBoss.position.x,
                 position.z - finalBoss.position.z) <= PHARMACIST_BOTTLE_SPLASH_RADIUS){
    const key = type === 'slow' ? 'slowUntil' : 'weaknessUntil';
    finalBoss.userData[key] = Math.max(finalBoss.userData[key] || 0, expiresAt);
    affected++;
  }
  if (state.bossActive){
    for (const clone of bossClones){
      if (!clone.userData.alive ||
          Math.hypot(position.x - clone.position.x,
                     position.z - clone.position.z) > PHARMACIST_BOTTLE_SPLASH_RADIUS){
        continue;
      }
      const key = type === 'slow' ? 'slowUntil' : 'weaknessUntil';
      clone.userData[key] = Math.max(clone.userData[key] || 0, expiresAt);
      affected++;
    }
  }
  showPharmacistSpray(position, PHARMACIST_POTION_COLORS[type]);
  if (affected){
    toast(type === 'slow'
      ? `缓慢药水命中 ${affected} 个实体，移速降低 50%，效果持续 ${PLAYER_DEBUFF_POTION_DURATION} 秒。`
      : `虚弱药水命中 ${affected} 名敌人，效果持续 ${PLAYER_DEBUFF_POTION_DURATION} 秒。`,
    1800);
  }
}

function getSlowDurationInStep(data, dt){
  const stepStart = state.worldTime - dt;
  return clamp((data.slowUntil || 0) - stepStart, 0, dt);
}

function extendSlowCooldownDeadline(data, key, dt){
  const deadline = data[key];
  if (!Number.isFinite(deadline)) return;
  const stepStart = state.worldTime - dt;
  const slowedDuration = getSlowDurationInStep(data, dt);
  const cooldownDuration = clamp(deadline - stepStart, 0, dt);
  data[key] += Math.min(slowedDuration, cooldownDuration) *
    (1 - SLOW_EFFECT_MULTIPLIER);
}

function updatePlayerSlowCooldown(dt){
  if (dt <= 0 || playerActiveSkillCooldownUntil <= 0) return;
  const stepStart = state.worldTime - dt;
  const slowDuration = clamp(playerSlowUntil - stepStart, 0, dt);
  const cooldownDuration = clamp(
    playerActiveSkillCooldownUntil - stepStart, 0, dt
  );
  playerActiveSkillCooldownUntil +=
    Math.min(slowDuration, cooldownDuration) *
    (1 - SLOW_EFFECT_MULTIPLIER);
}

function updatePlayerDebuffBottles(dt){
  for (let i = playerDebuffBottles.length - 1; i >= 0; i--){
    const bottle = playerDebuffBottles[i];
    const from = bottle.object.position.clone();
    bottle.elapsed += dt;
    const next = from.clone()
      .addScaledVector(bottle.velocity, dt)
      .add(new THREE.Vector3(0, -0.5 * bottle.gravity * dt * dt, 0));
    bottle.velocity.y -= bottle.gravity * dt;
    let hitTarget = false;
    for (const guard of securityGuards){
      if (!guard.userData.alive) continue;
      const center = guard.group.position.clone();
      center.y += 0.9;
      if (segmentIntersectsSphere(from, next, center, 0.5)){
        hitTarget = true;
        break;
      }
    }
    if (!hitTarget && isFinalBossCollisionActive()){
      const center = finalBoss.position.clone();
      center.y += 1;
      hitTarget = segmentIntersectsSphere(from, next, center, 0.9);
    }
    if (!hitTarget && state.bossActive){
      for (const clone of bossClones){
        if (!clone.userData.alive) continue;
        const center = clone.position.clone();
        center.y += 1;
        if (segmentIntersectsSphere(from, next, center, 0.9)){
          hitTarget = true;
          break;
        }
      }
    }
    const hitWall = collides(next.x, next.z, 0.08) ||
      Math.abs(next.x) >= ROOM_W / 2 - 0.08 ||
      Math.abs(next.z) >= ROOM_D / 2 - 0.08;
    bottle.object.position.copy(next);
    bottle.object.rotation.x += dt * 5;
    if (hitTarget || next.y <= 0.12 || hitWall ||
        bottle.elapsed >= bottle.maxFlightTime){
      const impact = next.clone();
      impact.y = 0.04;
      disposeBossCannonObject(bottle.object);
      applyPlayerDebuffPotion(impact, bottle.type);
      playerDebuffBottles.splice(i, 1);
    }
  }
}

function setSelectedActiveSkill(skill){
  const nextSkill = Object.prototype.hasOwnProperty.call(
    PLAYER_ACTIVE_SKILL_DURATION, skill
  ) ? skill : 'none';
  if (nextSkill === 'persistentSegmentTree' &&
      typeof isPvpGameActive === 'function' && isPvpGameActive()){
    toast('多人模式暂不支持可持久化线段树。', 1800);
    return;
  }
  if (nextSkill === 'o3Optimization' &&
      selectedPassiveSkill === 'o2Optimization'){
    toast('O2优化与O3优化不能同时携带。', 1800);
    return;
  }
  if (nextSkill !== selectedActiveSkill){
    playerTimeStopRemaining = 0;
    playerRandRemaining = 0;
    playerBlackHoleRemaining = 0;
    playerO3Remaining = 0;
    clearPlayerBlackHole();
    playerActiveSkillCooldownUntil = 0;
    playerActiveSkillCooldownDuration = 0;
  }
  selectedActiveSkill = nextSkill;
  if (selectedActiveSkill === 'none'){
    playerTimeStopRemaining = 0;
    playerRandRemaining = 0;
    playerBlackHoleRemaining = 0;
    playerO3Remaining = 0;
    clearPlayerBlackHole();
    playerActiveSkillCooldownUntil = 0;
    playerActiveSkillCooldownDuration = 0;
  }
  renderPlayerPotions();
}

function setResearchBaseEnabled(enabled){
  researchBaseEnabled = !!enabled;
  playerActiveSkillHudStatus = '';
  renderPlayerPotions();
  updatePlayerActiveSkillHud();
}

function setSelectedPassiveSkill(skill){
  const nextSkill = skill === 'mysteryGreedy' ||
    skill === 'simulationAnger' || skill === 'energyCrystal' ||
    skill === 'o2Optimization' ? skill : 'none';
  if (nextSkill === 'o2Optimization' &&
      selectedActiveSkill === 'o3Optimization'){
    toast('O2优化与O3优化不能同时携带。', 1800);
    return;
  }
  if (selectedPassiveSkill !== nextSkill && nextSkill === 'energyCrystal'){
    playerEnergyCrystalTickIn = PLAYER_ENERGY_CRYSTAL_INTERVAL;
  }
  selectedPassiveSkill = nextSkill;
  renderPlayerPassiveSkill();
  renderPlayerCannonAmmo();
  renderBossStamina();
}

function replaceResearchBaseSkill(skill){
  if (!researchBaseEnabled ||
      !Object.prototype.hasOwnProperty.call(PLAYER_ACTIVE_SKILL_COOLDOWN, skill) ||
      skill === selectedActiveSkill ||
      (skill === 'o3Optimization' &&
       selectedPassiveSkill === 'o2Optimization')) return false;

  const oldSkill = selectedActiveSkill;
  const oldDuration = playerActiveSkillCooldownDuration ||
    playerActiveSkillCooldown(oldSkill);
  const oldRemaining = Math.max(
    0, playerActiveSkillCooldownUntil - state.worldTime
  );
  const cooldownProgress = oldDuration > 0
    ? clamp(oldRemaining / oldDuration, 0, 1) : 0;
  const nextDuration = playerActiveSkillCooldown(skill);

  if (oldSkill === 'persistentSegmentTree'){
    persistentSegmentTreeSnapshot = null;
    persistentSegmentTreeHistory.length = 0;
    persistentSegmentTreeHistoryAccumulator = 0;
  }
  selectedActiveSkill = skill;
  playerActiveSkillCooldownDuration = nextDuration;
  playerActiveSkillCooldownUntil =
    state.worldTime + nextDuration * cooldownProgress;
  researchBaseCooldownUntil =
    state.worldTime + PLAYER_RESEARCH_BASE_COOLDOWN;
  playerActiveSkillHudStatus = '';
  renderPlayerPotions();
  updatePlayerActiveSkillHud();
  toast(
    `研发基地完成替换：卡槽6现在是${playerActiveSkillLabel(skill)}；研发基地冷却 ${PLAYER_RESEARCH_BASE_COOLDOWN} 秒。`,
    3000
  );
  return true;
}

function openResearchBaseDialog(){
  if (!researchBaseEnabled) return;
  const remaining = playerResearchBaseCooldownRemaining();
  if (remaining > 0){
    toast(`研发基地冷却中，还需 ${Math.ceil(remaining)} 秒。`, 1400);
    return;
  }
  if (playerTimeStopRemaining > 0 || playerRandRemaining > 0 ||
      playerBlackHoleRemaining > 0 || playerO3Remaining > 0){
    toast('卡槽6技能仍在生效，请等效果结束后再使用研发基地。', 1800);
    return;
  }

  const options = [{
    label: '不更换（不消耗研发基地）',
    cb: dialog => closeDialog(dialog)
  }];
  for (const skill of Object.keys(PLAYER_ACTIVE_SKILL_COOLDOWN)){
    if (skill === 'persistentSegmentTree' &&
        typeof isPvpGameActive === 'function' && isPvpGameActive()){
      continue;
    }
    if (skill === selectedActiveSkill) continue;
    if (skill === 'o3Optimization' &&
        selectedPassiveSkill === 'o2Optimization') continue;
    options.push({
      label: `替换为${playerActiveSkillLabel(skill)}`,
      cb: dialog => {
        closeDialog(dialog);
        replaceResearchBaseSkill(skill);
      }
    });
  }
  beginSlowMo();
  slowMoDlg = openDialog({
    title: '研发基地',
    text: '选择要替换到卡槽6的主动技能。选择“不更换”不会使用研发基地。',
    aboveBlindness: true,
    options
  });
}

function createPlayerBlackHole(){
  clearPlayerBlackHole();
  const direction = new THREE.Vector3();
  camera.getWorldDirection(direction);
  direction.y = 0;
  if (direction.lengthSq() < 1e-8){
    direction.set(-Math.sin(state.yaw), 0, -Math.cos(state.yaw));
  }
  direction.normalize();

  let position = null;
  for (let distance = PLAYER_BLACK_HOLE_PLACEMENT_DISTANCE;
       distance >= 0.5; distance -= 0.25){
    const x = clamp(
      state.pos.x + direction.x * distance,
      -ROOM_W / 2 + 0.6, ROOM_W / 2 - 0.6
    );
    const z = clamp(
      state.pos.z + direction.z * distance,
      -ROOM_D / 2 + 0.6, ROOM_D / 2 - 0.6
    );
    if (!collides(x, z, 0.45)){
      position = { x, z };
      break;
    }
  }
  if (!position){
    position = {
      x: clamp(state.pos.x, -ROOM_W / 2 + 0.6, ROOM_W / 2 - 0.6),
      z: clamp(state.pos.z, -ROOM_D / 2 + 0.6, ROOM_D / 2 - 0.6)
    };
  }

  const group = new THREE.Group();
  group.position.set(position.x, 0.025, position.z);
  const core = new THREE.Mesh(
    new THREE.CircleGeometry(0.52, 40),
    new THREE.MeshBasicMaterial({
      color: 0x05030a,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  core.rotation.x = -Math.PI / 2;
  group.add(core);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.58, 0.035, 8, 40),
    new THREE.MeshBasicMaterial({
      color: 0x8c4dff,
      transparent: true,
      opacity: 0.9,
      depthWrite: false
    })
  );
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = 0.012;
  group.add(innerRing);

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.78, 0.022, 6, 48),
    new THREE.MeshBasicMaterial({
      color: 0x45d9ff,
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    })
  );
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = 0.018;
  group.add(outerRing);

  group.userData.blackHole = true;
  scene.add(group);
  playerBlackHole = { group };
}

function clearPlayerBlackHole(){
  if (!playerBlackHole) return;
  const { group } = playerBlackHole;
  if (group.parent) group.parent.remove(group);
  group.traverse(child => {
    if (child.geometry) child.geometry.dispose();
    if (child.material) child.material.dispose();
  });
  playerBlackHole = null;
  releaseBossBluebirdsFromBlackHole();
}

function updatePlayerBlackHole(dt){
  if (!playerBlackHole || dt <= 0) return;
  const activeDt = Math.min(dt, playerBlackHoleRemaining);
  pullUnitsTowardBlackHole(playerBlackHole.group.position, activeDt);

  playerBlackHoleRemaining = Math.max(0, playerBlackHoleRemaining - dt);
  if (playerBlackHoleRemaining === 0){
    clearPlayerBlackHole();
    playerActiveSkillCooldownUntil =
      state.worldTime + playerActiveSkillCooldownDuration;
  }
}

function updatePvpRemoteBlackHole(dt){
  const remote = pvpSession.remote;
  const blackHole = remote && remote.blackHole;
  if (!isPvpGameActive() || pvpSession.role !== 'host' || !blackHole ||
      dt <= 0 || performance.now() - remote.updatedAt > 1200){
    return;
  }
  const activeDt = Math.min(dt, blackHole.remaining);
  pullUnitsTowardBlackHole(blackHole, activeDt);
  blackHole.remaining = Math.max(0, blackHole.remaining - dt);
  if (blackHole.remaining === 0) remote.blackHole = null;
}

function pullUnitsTowardBlackHole(center, activeDt){
  for (const guard of securityGuards){
    if (!guard.userData.alive || isPlayerFriendlyGuard(guard)) continue;
    const position = guard.group.position;
    const dx = center.x - position.x;
    const dz = center.z - position.z;
    const distance = Math.hypot(dx, dz);
    if (distance <= 0.08 || distance > PLAYER_BLACK_HOLE_PULL_RADIUS) continue;

    const speed = Math.min(9, 2 + 5 / (distance + 0.3));
    const step = Math.min(distance - 0.08, speed * activeDt);
    const moved = moveWithObstacleAvoidance(
      position, center.x, center.z, step, 0.3,
      guard.userData.blackHoleNavigation ||
        (guard.userData.blackHoleNavigation = {})
    );
    if (moved) guard.group.rotation.y = Math.atan2(dx, dz);
  }

  for (const bird of bossBluebirds){
    if (!bird.alive || bird.phase === 'death') continue;
    const position = bird.group.position;
    const dx = center.x - position.x;
    const dy = center.y - position.y;
    const dz = center.z - position.z;
    const distance = Math.hypot(dx, dy, dz);
    if (distance > PLAYER_BLACK_HOLE_PULL_RADIUS) continue;
    bird.blackHolePulled = true;
    if (distance <= 0.08) continue;

    const speed = Math.min(9, 2 + 5 / (distance + 0.3));
    const step = Math.min(distance - 0.08, speed * activeDt);
    position.x += dx / distance * step;
    position.y += dy / distance * step;
    position.z += dz / distance * step;
  }
}

function applyPharmacistSpeedAura(source){
  const sourcePosition = source.group.position;
  const sourceIsFriendly = guardBelongsToPlayerFaction(source);
  const now = state.worldTime;
  for (const guard of securityGuards){
    if (!guard.userData.alive ||
        isPlayerFriendlyGuard(guard) !== sourceIsFriendly) continue;
    const position = guard.group.position;
    if (Math.hypot(sourcePosition.x - position.x,
                   sourcePosition.z - position.z) <= PHARMACIST_AURA_RADIUS){
      guard.userData.speedBoostUntil = Math.max(
        guard.userData.speedBoostUntil || 0, now + PHARMACIST_SPEED_DURATION
      );
    }
  }
  if (!sourceIsFriendly && isFinalBossCollisionActive() &&
      Math.hypot(sourcePosition.x - finalBoss.position.x,
                 sourcePosition.z - finalBoss.position.z) <=
        PHARMACIST_AURA_RADIUS){
    bossSpeedBoostUntil = Math.max(bossSpeedBoostUntil, now + PHARMACIST_SPEED_DURATION);
  }
  showPharmacistSpray(sourcePosition, PHARMACIST_POTION_COLORS.speed);
  toast(
    `药剂师喷出速度药水！附近${sourceIsFriendly ? '己方单位' : '敌人'}速度提升至 ${PHARMACIST_SPEED_MULTIPLIER} 倍。`,
    2200
  );
}

function applyBossClonePotionEffect(type, source){
  const radius = 5.5;
  const origin = new THREE.Vector3(
    source.x,
    Number.isFinite(source.y) ? source.y + 1.25 : 1.25,
    source.z
  );
  const targets = [];
  if (type === 'speed'){
    for (const guard of securityGuards){
      if (!guard.userData.alive || isPlayerFriendlyGuard(guard) ||
          Math.hypot(source.x - guard.group.position.x,
                     source.z - guard.group.position.z) > radius) continue;
      targets.push({ kind: 'guard', actor: guard });
    }
    if (isFinalBossCollisionActive() &&
        Math.hypot(source.x - finalBoss.position.x,
                   source.z - finalBoss.position.z) <= radius){
      targets.push({ kind: 'boss', actor: finalBoss });
    }
    for (const clone of bossClones){
      if (!clone.userData.alive ||
          Math.hypot(source.x - clone.position.x,
                     source.z - clone.position.z) > radius) continue;
      targets.push({ kind: 'clone', actor: clone });
    }
    toast(
      `药剂分身抛出加速药剂！${targets.length} 个敌人将获得速度强化。`,
      2400
    );
  } else if (type === 'heal'){
    const minions = securityGuards
      .filter(guard => guard.userData.alive && guard.userData.bossMinion &&
        !isPlayerFriendlyGuard(guard) &&
        Math.hypot(source.x - guard.group.position.x,
                   source.z - guard.group.position.z) <= radius)
      .sort((a, b) =>
        Math.hypot(source.x - a.group.position.x, source.z - a.group.position.z) -
        Math.hypot(source.x - b.group.position.x, source.z - b.group.position.z)
      );
    for (const guard of minions){
      const data = guard.userData;
      const eligible = data.pharmacist
        ? data.pharmacistHp < data.pharmacistHpMax
        : data.bossElite
          ? data.eliteHp < data.eliteHpMax
          : !data.bossPotionExtraHit;
      if (eligible && targets.length < 6){
        targets.push({ kind: 'guard', actor: guard });
      }
    }
    toast(
      targets.length
        ? `药剂分身抛出治疗药剂！${targets.length} 个小药瓶正飞向保安。`
        : '药剂分身抛出治疗药剂，但附近没有可治疗的保安。',
      2200
    );
  } else {
    toast(
      type === 'slow'
        ? '药剂分身朝你抛出缓慢药剂！瓶子将在你附近爆裂，迅速离开落点！'
        : '药剂分身朝你抛出虚弱药剂！瓶子将在你附近爆裂，迅速离开落点！',
      2400
    );
  }
  const isDebuff = type === 'slow' || type === 'weakness';
  const center = isDebuff
    ? new THREE.Vector3(state.pos.x, playerFeetHeight(), state.pos.z)
    : null;
  const burstPosition = isDebuff
    ? new THREE.Vector3(center.x, 4.15, center.z)
    : new THREE.Vector3(origin.x, origin.y + 3.25, origin.z);
  const potionType = type === 'heal' ? 'healing' : type;
  const bottle = createBossClonePotionBottle(
    PHARMACIST_POTION_COLORS[potionType], 1
  );
  bottle.position.copy(origin);
  scene.add(bottle);
  addBossReplayActor(bottle, 'visual');
  bossClonePotionProjectiles.push({
    phase: 'large',
    type,
    color: PHARMACIST_POTION_COLORS[potionType],
    object: bottle,
    start: origin,
    destination: burstPosition,
    center,
    targets,
    elapsed: 0,
    duration: BOSS_CLONE_POTION_FLIGHT_DURATION,
    arcHeight: isDebuff ? 1.35 : 0.55,
    debuffApplied: false
  });
}

function createBossClonePotionBottle(color, scale){
  const bottle = new THREE.Group();
  const glass = new THREE.MeshStandardMaterial({
    color, emissive: color, emissiveIntensity: 0.3,
    transparent: true, opacity: 0.9, roughness: 0.24, metalness: 0.08
  });
  const cork = new THREE.MeshStandardMaterial({
    color: 0xffe6a3, roughness: 0.8
  });
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.23, 10, 8), glass
  );
  body.scale.set(0.82, 1, 0.76);
  bottle.add(body);
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.1, 0.16, 8), glass
  );
  neck.position.y = 0.22;
  bottle.add(neck);
  const stopper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.08, 8), cork
  );
  stopper.position.y = 0.34;
  bottle.add(stopper);
  bottle.scale.setScalar(scale);
  return bottle;
}

function bossClonePotionTargetPosition(target){
  const actor = target.actor;
  if (target.kind === 'guard'){
    if (!actor.userData.alive) return null;
    return {
      x: actor.group.position.x,
      y: actor.group.position.y + 1.35,
      z: actor.group.position.z
    };
  }
  if (target.kind === 'boss'){
    if (!actor.userData.alive) return null;
    return {
      x: actor.position.x,
      y: actor.position.y + 1.75,
      z: actor.position.z
    };
  }
  if (!actor.userData.alive) return null;
  return {
    x: actor.position.x,
    y: actor.position.y + 1.35,
    z: actor.position.z
  };
}

function createBossClonePotionDrop(barrage, origin, impact, target, delay){
  const bottle = createBossClonePotionBottle(barrage.color, 0.48);
  bottle.position.copy(origin);
  bottle.visible = delay <= 0;
  scene.add(bottle);
  addBossReplayActor(bottle, 'visual');
  bossClonePotionProjectiles.push({
    phase: 'small',
    type: barrage.type,
    color: barrage.color,
    object: bottle,
    start: origin.clone(),
    impact: new THREE.Vector3(impact.x, impact.y, impact.z),
    effectTarget: target,
    barrage,
    delay,
    elapsed: 0,
    duration: 0.72 + Math.random() * 0.18,
    arcHeight: target ? 0.72 : 0.9
  });
}

function bossClonePotionScatterPoints(center){
  const points = [{ x: center.x, z: center.z }];
  const addRing = (count, radius, phase) => {
    for (let i = 0; i < count; i++){
      const angle = phase + i * Math.PI * 2 / count;
      const jitter = 1 + (Math.random() - 0.5) * 0.16;
      points.push({
        x: clamp(
          center.x + Math.cos(angle) * radius * jitter, -7, 7
        ),
        z: clamp(
          center.z + Math.sin(angle) * radius * jitter, -6, 6
        )
      });
    }
  };
  addRing(6, 1.45, Math.random() * Math.PI);
  addRing(12, BOSS_CLONE_POTION_SCATTER_RADIUS,
    Math.random() * Math.PI / 6);
  return points;
}

function burstBossClonePotion(projectile){
  const burst = projectile.object.position.clone();
  const barrage = projectile;
  disposeBossCannonObject(projectile.object);
  audio.beep(560, 0.12, 0.045, 'triangle');

  if (projectile.center){
    const points = bossClonePotionScatterPoints(projectile.center);
    points.forEach((point, index) => {
      const origin = burst.clone();
      origin.x += (Math.random() - 0.5) * 0.55;
      origin.z += (Math.random() - 0.5) * 0.55;
      const impact = {
        x: point.x,
        y: terrainHeightAt(point.x, point.z) + 0.1,
        z: point.z
      };
      createBossClonePotionDrop(
        barrage, origin, impact, null, index * 0.025
      );
    });
    return;
  }

  if (projectile.targets.length){
    projectile.targets.forEach((target, index) => {
      const impact = bossClonePotionTargetPosition(target);
      if (!impact) return;
      createBossClonePotionDrop(
        barrage, burst, impact, target, index * 0.045
      );
    });
    return;
  }

  for (let i = 0; i < 6; i++){
    const angle = i * Math.PI / 3;
    const x = clamp(projectile.start.x + Math.cos(angle) * 0.8, -7, 7);
    const z = clamp(projectile.start.z + Math.sin(angle) * 0.8, -6, 6);
    createBossClonePotionDrop(
      barrage, burst,
      { x, y: terrainHeightAt(x, z) + 0.1, z },
      null, i * 0.04
    );
  }
}

function applyBossClonePotionBuff(type, target){
  const now = state.worldTime;
  if (type === 'speed'){
    if (target.kind === 'guard'){
      const data = target.actor.userData;
      if (!data.alive) return false;
      data.speedBoostUntil = Math.max(
        data.speedBoostUntil || 0, now + PHARMACIST_SPEED_DURATION
      );
    } else if (target.kind === 'boss'){
      if (!target.actor.userData.alive) return false;
      bossSpeedBoostUntil = Math.max(
        bossSpeedBoostUntil, now + PHARMACIST_SPEED_DURATION
      );
    } else {
      const data = target.actor.userData;
      if (!data.alive) return false;
      data.speedBoostUntil = Math.max(
        data.speedBoostUntil || 0, now + PHARMACIST_SPEED_DURATION
      );
    }
    return true;
  }

  const data = target.actor.userData;
  if (!data.alive || !data.bossMinion || isPlayerFriendlyGuard(target.actor)){
    return false;
  }
  if (data.pharmacist && data.pharmacistHp < data.pharmacistHpMax){
    data.pharmacistHp = Math.min(data.pharmacistHpMax, data.pharmacistHp + 2);
  } else if (data.bossElite && data.eliteHp < data.eliteHpMax){
    data.eliteHp = Math.min(data.eliteHpMax, data.eliteHp + 1);
  } else if (!data.pharmacist && !data.bossElite &&
      !data.bossPotionExtraHit){
    data.bossPotionExtraHit = 1;
  } else {
    return false;
  }
  return true;
}

function applyBossClonePotionDebuff(type){
  const now = state.worldTime;
  if (type === 'slow'){
    playerSlowUntil = Math.max(
      playerSlowUntil, now + BOSS_CLONE_POTION_DURATION
    );
    toast(
      `缓慢药剂溅中你！移速降低 50%，持续 ${BOSS_CLONE_POTION_DURATION} 秒。`,
      2200
    );
  } else {
    playerWeaknessUntil = Math.max(
      playerWeaknessUntil, now + BOSS_CLONE_POTION_DURATION
    );
    toast(
      `虚弱药剂溅中你！受到的伤害增加 50%，持续 ${BOSS_CLONE_POTION_DURATION} 秒。`,
      2200
    );
  }
}

function updateBossClonePotionProjectiles(dt){
  for (let i = bossClonePotionProjectiles.length - 1; i >= 0; i--){
    const projectile = bossClonePotionProjectiles[i];
    if (projectile.phase === 'large'){
      projectile.elapsed += dt;
      const progress = clamp(
        projectile.elapsed / projectile.duration, 0, 1
      );
      projectile.object.position.lerpVectors(
        projectile.start, projectile.destination, progress
      );
      projectile.object.position.y +=
        Math.sin(progress * Math.PI) * projectile.arcHeight;
      projectile.object.rotation.x += dt * 2.4;
      projectile.object.rotation.z += dt * 3.1;
      if (progress >= 1){
        burstBossClonePotion(projectile);
        bossClonePotionProjectiles.splice(i, 1);
      }
      continue;
    }

    if (projectile.delay > 0){
      projectile.delay = Math.max(0, projectile.delay - dt);
      if (projectile.delay === 0) projectile.object.visible = true;
      continue;
    }
    projectile.elapsed += dt;
    const progress = clamp(
      projectile.elapsed / projectile.duration, 0, 1
    );
    const currentTarget = projectile.effectTarget
      ? bossClonePotionTargetPosition(projectile.effectTarget)
      : null;
    const target = currentTarget || projectile.impact;
    projectile.object.position.set(
      projectile.start.x + (target.x - projectile.start.x) * progress,
      projectile.start.y + (target.y - projectile.start.y) * progress +
        Math.sin(progress * Math.PI) * projectile.arcHeight,
      projectile.start.z + (target.z - projectile.start.z) * progress
    );
    projectile.object.rotation.x += dt * 4;
    projectile.object.rotation.z += dt * 5;
    if (progress < 1) continue;

    if (projectile.effectTarget){
      if (applyBossClonePotionBuff(
        projectile.type, projectile.effectTarget
      )){
        showPharmacistSpray(
          { x: target.x, z: target.z }, projectile.color, 0.72
        );
      }
    } else if (projectile.barrage.center){
      showPharmacistSpray(
        { x: target.x, z: target.z },
        projectile.color,
        BOSS_CLONE_POTION_SPLASH_RADIUS
      );
      const distance = Math.hypot(
        state.pos.x - target.x, state.pos.z - target.z
      );
      const ground = terrainHeightAt(state.pos.x, state.pos.z);
      if (!projectile.barrage.debuffApplied &&
          distance <= BOSS_CLONE_POTION_SPLASH_RADIUS &&
          playerFeetHeight() <= ground + 1.15){
        projectile.barrage.debuffApplied = true;
        applyBossClonePotionDebuff(projectile.type);
      }
    } else {
      showPharmacistSpray(
        { x: target.x, z: target.z }, projectile.color, 0.62
      );
    }
    disposeBossCannonObject(projectile.object);
    bossClonePotionProjectiles.splice(i, 1);
  }
}

function clearBossClonePotionProjectiles(){
  for (const projectile of bossClonePotionProjectiles){
    disposeBossCannonObject(projectile.object);
  }
  bossClonePotionProjectiles.length = 0;
}

function showPharmacistSpray(position, color, radius = PHARMACIST_AURA_RADIUS,
                             minimapSkill = null){
  const effect = new THREE.Group();
  const puddleMaterial = new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 0.32, depthWrite: false,
    side: THREE.DoubleSide
  });
  const ringMaterial = new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 0.85, depthWrite: false
  });
  const puddle = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 24),
    puddleMaterial
  );
  puddle.rotation.x = -Math.PI / 2;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.075, 6, 18),
    ringMaterial
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.035;
  effect.add(puddle, ring);
  effect.position.set(position.x, 0.018, position.z);
  scene.add(effect);
  addBossReplayActor(effect, 'visual');
  pharmacistSprays.push({
    object: effect,
    life: 0.65,
    puddleMaterial,
    ringMaterial,
    radius,
    minimapSkill: minimapSkill
      ? Object.assign({ x: position.x, z: position.z }, minimapSkill)
      : null
  });
}

function pharmacistHealingSpray(source, preferredTarget = null){
  pharmacistHealTarget(source, preferredTarget);
  const now = state.worldTime;
  source.userData.pharmacistHp = Math.min(
    source.userData.pharmacistHpMax,
    source.userData.pharmacistHp + 2
  );
  source.userData.lastHealSprayAt = now;
  source.userData.healFlashTime = 0.7;
  if (source.healVial) source.healVial.material.color.setHex(PHARMACIST_POTION_COLORS.healing);
  showPharmacistSpray(source.group.position, PHARMACIST_POTION_COLORS.healing);
  return true;
}

function pharmacistHealTarget(source, preferredTarget = null){
  const target = findPharmacistHealTarget(source, preferredTarget);
  if (!target) return false;

  if (target.kind === 'boss'){
    const before = finalBossHp;
    finalBossHp = Math.min(pharmacistBossHealCeiling(), finalBossHp + 2);
    if (finalBossHp === before) return false;
    renderBossHud();
  } else if (target.object !== source){
    const data = target.object.userData;
    if (data.pharmacist){
      data.pharmacistHp = Math.min(data.pharmacistHpMax, data.pharmacistHp + 2);
    } else {
      data.eliteHp = Math.min(data.eliteHpMax, data.eliteHp + 2);
    }
  }
  return target.object;
}

function findPharmacistHealTarget(source, preferredTarget = null){
  const sourcePosition = source.group.position;
  const targets = [];
  for (const guard of securityGuards){
    if (!guard.userData.alive ||
        guardBelongsToPlayerFaction(guard) !==
          guardBelongsToPlayerFaction(source)) continue;
    const data = guard.userData;
    if (data.pharmacist && data.pharmacistHp < data.pharmacistHpMax){
      targets.push({
        object: guard,
        position: guard.group.position,
        missing: data.pharmacistHpMax - data.pharmacistHp,
        kind: 'guard'
      });
    } else if (data.bossElite && data.eliteHp < data.eliteHpMax){
      targets.push({
        object: guard,
        position: guard.group.position,
        missing: data.eliteHpMax - data.eliteHp,
        kind: 'guard'
      });
    }
  }
  if (!guardBelongsToPlayerFaction(source) &&
      isFinalBossCollisionActive()){
    const ceiling = pharmacistBossHealCeiling();
    if (finalBossHp < ceiling){
      targets.push({
        object: finalBoss,
        position: finalBoss.position,
        missing: ceiling - finalBossHp,
        kind: 'boss'
      });
    }
  }
  const nearbyTargets = targets
    .filter(candidate =>
      Math.hypot(candidate.position.x - sourcePosition.x,
                 candidate.position.z - sourcePosition.z) <= PHARMACIST_AURA_RADIUS
    );
  const target = nearbyTargets.find(candidate => candidate.object === preferredTarget) ||
    nearbyTargets.sort((a, b) => b.missing - a.missing)[0];
  return target || null;
}

function pharmacistBossHealCeiling(){
  if (bossPhase === 1) return bossTotalHp();
  if (bossPhase === 2) return bossStageHp(2) + bossStageHp(3);
  return bossStageHp(3);
}

function notifyPharmacistNearbyDamage(position, damagedTarget = null){
  const now = state.worldTime;
  for (const guard of securityGuards){
    if (!guard.userData.alive || !guard.userData.pharmacist ||
        guardBelongsToPlayerFaction(guard) !==
          guardBelongsToPlayerFaction(damagedTarget) ||
        now - guard.userData.lastHealSprayAt < PHARMACIST_HEAL_COOLDOWN) continue;
    const medicPosition = guard.group.position;
    if (Math.hypot(position.x - medicPosition.x, position.z - medicPosition.z) >
        PHARMACIST_AURA_RADIUS) continue;
    pharmacistHealingSpray(guard, damagedTarget);
  }
}

function applyPlayerPoison(duration = 30){
  playerPoisonRemaining = Math.max(playerPoisonRemaining, duration);
  playerPoisonTickIn = Math.min(playerPoisonTickIn, 3);
  renderHp();
  toast('药瓶破裂！你中毒了，剧毒每 3 秒直接削减 1 点生命（至少保留 1 点）；喝水可解毒。', 2600);
}

function clearPlayerPoison(showToast = true){
  const wasPoisoned = playerPoisonRemaining > 0;
  playerPoisonRemaining = 0;
  playerPoisonTickIn = 3;
  renderHp();
  if (showToast && wasPoisoned) toast('你喝水解除了中毒。', 1500);
}

function updatePlayerPoison(dt){
  if (playerPoisonRemaining <= 0 || state.ended) return;
  playerPoisonRemaining = Math.max(0, playerPoisonRemaining - dt);
  playerPoisonTickIn -= dt;
  while (playerPoisonTickIn <= 0 && playerPoisonRemaining >= 0){
    playerPoisonTickIn += 3;
    const now = state.worldTime;
    if (!state.hpVisible) revealHp();
    if (state.hp > 1){
      if (playerDashInvulnerable()) continue;
      state.lastDamageAt = now;
      if (!damagePlayer(null, now, '中毒！', 1, { bypassShields: true })){
        endByGuards();
        return;
      }
    }
  }
  if (playerPoisonRemaining <= 0) clearPlayerPoison(false);
  else renderHp();
}

function advancePlayerPotionEffectsDuringTimeStop(dt){
  if (dt <= 0) return;
  const worldTime = state.worldTime;
  const advanceDeadline = deadline => deadline > worldTime
    ? Math.max(worldTime, deadline - dt) : deadline;
  playerSpeedBuffUntil = advanceDeadline(playerSpeedBuffUntil);
  playerInvisibilityUntil = advanceDeadline(playerInvisibilityUntil);
  playerSlowUntil = advanceDeadline(playerSlowUntil);
  playerWeaknessUntil = advanceDeadline(playerWeaknessUntil);
  updatePlayerPoison(dt);
  renderPlayerPotions();
}

function playerCannonCooldownRemaining(worldTime = state.worldTime){
  if (!Number.isFinite(playerCannonLastShotAt)) return 0;
  return Math.max(0, playerCannonFireInterval() -
    (worldTime - playerCannonLastShotAt));
}

function renderPlayerCannonAmmo(ammo = playerCannonAmmo,
                                cooldown = playerCannonCooldownRemaining()){
  const display = $('playerCannonAmmo');
  if (!display) return;
  const status = cooldown > 0 ? `冷却 ${cooldown.toFixed(1)} 秒` : '就绪';
  const text = `炮弹 ${ammo} · ${status} · 右键发射`;
  if (display.textContent !== text) display.textContent = text;
  updatePersistentSegmentTreePlayerMaximums();
}

function renderPlayerPaperAirplanes(count = playerPaperAirplanes){
  const display = $('playerPaperAirplanes');
  if (display) display.textContent = `纸飞机 ${count} · Z 使用`;
  updatePersistentSegmentTreePlayerMaximums();
}

function collectPlayerPaperAirplane(desk){
  if (!state.bossActive || !state.started || state.ended ||
      state.frozen || hasDialog() ||
      !desk.userData.paperAirplaneAvailable) return;
  desk.userData.paperAirplaneAvailable = false;
  desk.userData.paperAirplaneRespawnIn =
    PLAYER_PAPER_AIRPLANE_RESPAWN_TIME;
  desk.userData.paperAirplanePaper.visible = false;
  playerPaperAirplanes++;
  renderPlayerPaperAirplanes();
  toast('拿起草稿纸，纸飞机 +1。', 1400);
}

function updatePlayerPaperAirplanePickups(dt){
  for (const desk of bossMovableDesks){
    if (!desk.userData.paperAirplanePaper ||
        desk.userData.paperAirplaneAvailable) continue;
    desk.userData.paperAirplaneRespawnIn = Math.max(
      0, desk.userData.paperAirplaneRespawnIn - dt
    );
    if (desk.userData.paperAirplaneRespawnIn <= 1e-6){
      desk.userData.paperAirplaneRespawnIn = 0;
      desk.userData.paperAirplaneAvailable = true;
      desk.userData.paperAirplanePaper.visible = true;
    }
  }
}

function createPlayerPaperAirplane(){
  if (!playerPaperAirplaneGeometry){
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.26);
    shape.lineTo(-0.2, -0.2);
    shape.lineTo(0, -0.08);
    shape.lineTo(0.2, -0.2);
    shape.closePath();
    playerPaperAirplaneGeometry = new THREE.ShapeGeometry(shape);
    playerPaperAirplaneMaterial = new THREE.MeshBasicMaterial({
      color: 0xf4f0e4,
      side: THREE.DoubleSide
    });
  }
  const group = new THREE.Group();
  const paper = new THREE.Mesh(
    playerPaperAirplaneGeometry,
    playerPaperAirplaneMaterial
  );
  paper.rotation.x = -Math.PI / 2;
  group.add(paper);
  group.scale.setScalar(0.7);
  return group;
}

function randomLivePaperAirplaneTarget(){
  const targets = securityGuards.filter(guard =>
    guard.userData.alive && !isPlayerFriendlyGuard(guard)
  );
  if (!targets.length) return null;
  return targets[Math.floor(Math.random() * targets.length)];
}

function usePlayerPaperAirplane(){
  if (!state.started || state.ended || state.frozen ||
      state.view !== 'world' || hasDialog()) return;
  if (!state.bossActive){
    toast('纸飞机只能在 Boss 战中使用。', 1400);
    return;
  }
  if (playerPaperAirplanes <= 0){
    toast('没有纸飞机了，去同学桌上拿一张草稿纸吧。', 1800);
    return;
  }
  if (!securityGuards.some(guard =>
      guard.userData.alive && !isPlayerFriendlyGuard(guard))){
    toast('当前没有可瞄准的敌人。', 1400);
    return;
  }

  playerPaperAirplanes--;
  renderPlayerPaperAirplanes();
  const direction = new THREE.Vector3(0, 0, -1)
    .applyQuaternion(camera.quaternion)
    .normalize();
  const origin = camera.position.clone().addScaledVector(direction, 0.55);
  const group = createPlayerPaperAirplane();
  group.position.copy(origin);
  scene.add(group);
  playerPaperAirplaneFlights.push({
    group,
    origin,
    orbitCenter: origin.clone().add(new THREE.Vector3(0, 3.6, 0)),
    elapsed: 0,
    target: null,
    diveStartedAt: null,
    diveStart: new THREE.Vector3()
  });
  audio.beep(720, 0.08, 0.035, 'triangle');
}

function updatePlayerPaperAirplanes(dt){
  if (dt <= 0) return;
  if (!state.bossActive){
    for (let index = playerPaperAirplaneFlights.length - 1; index >= 0; index--){
      const flight = playerPaperAirplaneFlights[index];
      if (flight.group.parent) flight.group.parent.remove(flight.group);
      playerPaperAirplaneFlights.splice(index, 1);
    }
    return;
  }

  for (let index = playerPaperAirplaneFlights.length - 1; index >= 0; index--){
    const flight = playerPaperAirplaneFlights[index];
    flight.elapsed += dt;
    const nextPosition = new THREE.Vector3();
    if (flight.elapsed < PLAYER_PAPER_AIRPLANE_ASCENT_DURATION){
      const progress = flight.elapsed / PLAYER_PAPER_AIRPLANE_ASCENT_DURATION;
      const eased = progress * progress * (3 - 2 * progress);
      nextPosition.copy(flight.origin).lerp(
        flight.orbitCenter,
        eased
      );
    } else if (flight.elapsed < PLAYER_PAPER_AIRPLANE_DIVE_START){
      const orbitTime = flight.elapsed - PLAYER_PAPER_AIRPLANE_ASCENT_DURATION;
      const angle = orbitTime * 3.8;
      nextPosition.set(
        flight.orbitCenter.x + Math.cos(angle) * 0.8,
        flight.orbitCenter.y + Math.sin(angle * 2) * 0.18,
        flight.orbitCenter.z + Math.sin(angle) * 0.8
      );
    } else {
      if (!flight.target || !flight.target.userData.alive ||
          isPlayerFriendlyGuard(flight.target)){
        flight.target = randomLivePaperAirplaneTarget();
        flight.diveStartedAt = flight.elapsed;
        flight.diveStart.copy(flight.group.position);
      }
      if (!flight.target){
        if (flight.group.parent) flight.group.parent.remove(flight.group);
        playerPaperAirplaneFlights.splice(index, 1);
        continue;
      }
      const targetPosition = flight.target.group.position.clone();
      targetPosition.y += 0.75;
      const diveElapsed = flight.elapsed - flight.diveStartedAt;
      const progress = Math.min(
        1, diveElapsed / PLAYER_PAPER_AIRPLANE_DIVE_DURATION
      );
      const eased = 1 - (1 - progress) * (1 - progress);
      nextPosition.copy(flight.diveStart).lerp(targetPosition, eased);
      if (diveElapsed >= PLAYER_PAPER_AIRPLANE_DIVE_DURATION - 1e-6){
        killGuard(flight.target, 1, null, true);
        if (flight.group.parent) flight.group.parent.remove(flight.group);
        playerPaperAirplaneFlights.splice(index, 1);
        continue;
      }
    }

    const direction = nextPosition.clone().sub(flight.group.position);
    if (direction.lengthSq() > 0.0001){
      flight.group.quaternion.setFromUnitVectors(
        playerPaperAirplaneForward,
        direction.normalize()
      );
    }
    flight.group.position.copy(nextPosition);
  }
}

function addPlayerCannonAmmo(amount){
  if (amount <= 0) return;
  playerCannonAmmo += amount;
  renderPlayerCannonAmmo();
}

function firePlayerCannon(){
  if (state.view !== 'world' || !state.started || state.ended || state.frozen ||
      state.dreamWorldActive || hasDialog() || isBossCinematicActive()) return;
  if (playerCannonAmmo <= 0){
    toast('没有炮弹了！击倒举炮保安获取炮弹。', 1400);
    return;
  }
  if (playerCannonCooldownRemaining() > 0){
    toast('炮弹正在装填中。', 900);
    return;
  }

  playerCannonAmmo--;
  playerCannonLastShotAt = state.worldTime;
  renderPlayerCannonAmmo();
  const direction = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
  const origin = camera.position.clone().addScaledVector(direction, 0.72);
  spawnBossCannonProjectile(origin, direction.multiplyScalar(BOSS_CANNON_PROJECTILE_SPEED), 'player');
  audio.beep(310, 0.12, 0.04, 'sawtooth');
}

function updateBossCannonGuardMovement(guard, dt, dx, dz, distance,
                                      targetPosition = state.pos){
  if (distance <= 0.01) return;
  const data = guard.userData;
  const position = guard.group.position;
  const speed = data.speed * guardMovementSpeedMultiplier(guard);
  const navigation = data.combatNavigation ||
    (data.combatNavigation = {});

  if (distance < BOSS_CANNON_RETREAT_DISTANCE){
    data.cannonStrafeUntil = 0;
    data.cannonStrafeBlockedFor = 0;
    data.cannonStrafeTarget = null;
    data.cannonStrafeNavigation = null;
    const targetDistance = 5.8;
    moveWithObstacleAvoidance(
      position,
      targetPosition.x - dx / distance * targetDistance,
      targetPosition.z - dz / distance * targetDistance,
      speed * dt, 0.3, navigation
    );
  } else if (distance > BOSS_CANNON_APPROACH_DISTANCE){
    data.cannonStrafeUntil = 0;
    data.cannonStrafeBlockedFor = 0;
    data.cannonStrafeTarget = null;
    data.cannonStrafeNavigation = null;
    moveWithObstacleAvoidance(
      position, targetPosition.x, targetPosition.z,
      speed * 0.65 * dt, 0.3, navigation
    );
  } else {
    if (data.cannonNextStrafeAt === undefined){
      data.cannonNextStrafeAt = state.worldTime + 0.7 + Math.random() * 1.2;
    }
    if (state.worldTime >= data.cannonNextStrafeAt &&
        state.worldTime >= (data.cannonStrafeUntil || 0)){
      data.cannonStrafeDirection = Math.random() < 0.5 ? -1 : 1;
      data.cannonStrafeUntil = state.worldTime +
        BOSS_CANNON_STRAFE_DURATION_MIN +
        Math.random() * (
          BOSS_CANNON_STRAFE_DURATION_MAX -
          BOSS_CANNON_STRAFE_DURATION_MIN
        );
      data.cannonNextStrafeAt = data.cannonStrafeUntil +
        BOSS_CANNON_STRAFE_PAUSE_MIN +
        Math.random() * (
          BOSS_CANNON_STRAFE_PAUSE_MAX -
          BOSS_CANNON_STRAFE_PAUSE_MIN
        );
      const sideX = -dz / distance * data.cannonStrafeDirection;
      const sideZ = dx / distance * data.cannonStrafeDirection;
      data.cannonStrafeTarget = {
        x: position.x + sideX * BOSS_CANNON_STRAFE_DISTANCE,
        z: position.z + sideZ * BOSS_CANNON_STRAFE_DISTANCE
      };
      data.cannonStrafeNavigation = null;
    }

    if (state.worldTime < (data.cannonStrafeUntil || 0) &&
        data.cannonStrafeTarget){
      const target = data.cannonStrafeTarget;
      if (Math.hypot(target.x - position.x, target.z - position.z) <= 0.2){
        data.cannonStrafeUntil = 0;
      } else {
        const strafeNavigation = data.cannonStrafeNavigation ||
          (data.cannonStrafeNavigation = {});
        const moved = moveWithObstacleAvoidance(
          position, target.x, target.z,
          speed * dt, 0.3, strafeNavigation
        );
        if (moved){
          data.cannonStrafeBlockedFor = 0;
        } else {
          data.cannonStrafeBlockedFor =
            (data.cannonStrafeBlockedFor || 0) + dt;
          if (data.cannonStrafeBlockedFor >= 0.55){
            data.cannonStrafeDirection *= -1;
            const sideX = -dz / distance * data.cannonStrafeDirection;
            const sideZ = dx / distance * data.cannonStrafeDirection;
            data.cannonStrafeTarget = {
              x: position.x + sideX * BOSS_CANNON_STRAFE_DISTANCE,
              z: position.z + sideZ * BOSS_CANNON_STRAFE_DISTANCE
            };
            data.cannonStrafeNavigation = null;
            data.cannonStrafeBlockedFor = 0;
          }
        }
      }
    }
  }
  guard.group.rotation.y = Math.atan2(dx, dz);
}

function updateBossCannonGuard(guard, dt, targetPosition = camera.position,
                              targetRole = 'player'){
  const cannonBase = guard.group.localToWorld(
    new THREE.Vector3(0.02, 1.34, 0.12)
  );
  const aimTargetPosition = targetRole && typeof targetRole === 'object'
    ? new THREE.Vector3(
      targetPosition.x, factionTargetHeight(targetRole) + 1,
      targetPosition.z
    )
    : targetPosition;
  const aimX = aimTargetPosition.x - cannonBase.x;
  const aimY = aimTargetPosition.y - cannonBase.y;
  const aimZ = aimTargetPosition.z - cannonBase.z;
  const horizontalDistance = Math.hypot(aimX, aimZ);
  if (guard.cannon){
    guard.cannon.rotation.x = clamp(
      -Math.atan2(aimY, horizontalDistance),
      -Math.PI / 3,
      Math.PI / 3
    );
  }

  const speedMultiplier = state.worldTime < (guard.userData.speedBoostUntil || 0)
    ? PHARMACIST_SPEED_MULTIPLIER : 1;
  guard.userData.cannonCooldown -=
    dt * speedMultiplier * enemySlowMultiplier(guard.userData);
  guard.userData.cannonFlashTime = Math.max(0, guard.userData.cannonFlashTime - dt);
  if (guard.cannonMuzzle){
    guard.cannonMuzzle.visible = guard.userData.cannonFlashTime > 0;
  }
  if (guard.userData.cannonCooldown > 0) return;

  guard.userData.cannonCooldown = BOSS_CANNON_FIRE_INTERVAL;
  guard.userData.cannonCooldownDuration = BOSS_CANNON_FIRE_INTERVAL;
  guard.userData.cannonFlashTime = 0.18;
  const origin = guard.cannonMuzzle
    ? guard.cannonMuzzle.getWorldPosition(new THREE.Vector3())
    : guard.group.localToWorld(new THREE.Vector3(0.02, 1.34, 0.77));
  const velocity = aimTargetPosition.clone().sub(origin)
    .normalize().multiplyScalar(BOSS_CANNON_PROJECTILE_SPEED * speedMultiplier);
  spawnBossCannonProjectile(origin, velocity, 'enemy', targetRole);
  audio.beep(310, 0.12, 0.04, 'sawtooth');
}

function spawnBossCannonProjectile(origin, velocity, owner, targetRole = null){
  const projectile = new THREE.Group();
  projectile.add(new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 10),
    new THREE.MeshStandardMaterial({
      color: 0xffa342, emissive: 0xff4b12, emissiveIntensity: 1.4,
      roughness: 0.35
    })
  ));
  projectile.add(new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 10, 8),
    new THREE.MeshBasicMaterial({
      color: 0xff6428, transparent: true, opacity: 0.34,
      blending: THREE.AdditiveBlending, depthWrite: false
    })
  ));
  projectile.position.copy(origin);
  scene.add(projectile);
  addBossReplayActor(projectile, 'visual');
  bossCannonProjectiles.push({ object: projectile, velocity, owner, targetRole });
  if (owner === 'enemy' && isPvpGameActive() &&
      pvpSession.role === 'host'){
    pvpSendGuardProjectile('cannon', origin, velocity);
  }
}

function createBossCannonExplosion(position, owner, targetRole = null){
  const explosion = new THREE.Group();
  const center = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0xff792c, transparent: true, opacity: 0.9 })
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.07, 6, 20),
    new THREE.MeshBasicMaterial({ color: 0xffd15c, transparent: true, opacity: 0.95 })
  );
  ring.rotation.x = -Math.PI / 2;
  explosion.add(center, ring);
  explosion.position.copy(position);
  scene.add(explosion);
  addBossReplayActor(explosion, 'visual');
  bossCannonExplosions.push({ object: explosion, center, ring, life: 0.6 });
  audio.beep(95, 0.22, 0.08, 'sawtooth');

  if (owner === 'player'){
    if (isPvpGameActive() && pvpSession.role === 'guest'){
      pvpSend({
        type: 'cannon-explosion',
        x: explosion.position.x,
        y: explosion.position.y,
        z: explosion.position.z
      });
    } else {
      damageBossCannonExplosionTargets(explosion.position);
    }
  } else if (!targetRole || targetRole === 'player' ||
             targetRole === PVP_OPPONENT_GUARD_TARGET){
    damagePlayerWithBossCannonExplosion(explosion.position, targetRole);
  } else {
    const targetFriendly = !!(
      targetRole.group && guardBelongsToPlayerFaction(targetRole)
    );
    damageBossCannonExplosionTargets(
      explosion.position, 'host', targetFriendly
    );
  }
}

function summonPharmacistGuard(position, bossMinion = false, speed = GUARD_SPEED_BASE + PHARMACIST_SPEED_BONUS){
  const guard = buildSecurityGuard(position.x, position.z);
  guard.userData = {
    speed,
    alive: true,
    bossMinion,
    pharmacist: true,
    pharmacistHp: 4,
    pharmacistHpMax: 4,
    pharmacistCooldown: PHARMACIST_FIRST_ATTACK_COOLDOWN,
    pharmacistCooldownDuration: PHARMACIST_FIRST_ATTACK_COOLDOWN,
    pharmacistHasAttacked: false,
    pharmacistAttackWindupUntil: null,
    lastHealSprayAt: -Infinity,
    speedSprayReadyAt: state.worldTime + 7,
    speedBoostUntil: 0,
    healFlashTime: 0,
    lastTargetPosition: state.pos.clone(),
    targetVelocity: new THREE.Vector3(),
    flankDirection: 1,
    flankUntil: 0,
    nextFlankAt: state.worldTime + 0.5 + Math.random() * 0.5,
    fleeUntil: 0,
    invisibilitySprayReadyAt: 0
  };
  createEliteCooldownDisplay(guard);
  addPharmacistGuardVisuals(guard);
  securityGuards.push(guard);
  if (state.bossActive) addBossReplayActor(guard, 'guard');
  return guard;
}

function throwPharmacistBottle(guard, type = null, targetPosition = null,
                               targetRole = 'player'){
  guard.group.updateWorldMatrix(true, false);
  const origin = guard.group.localToWorld(new THREE.Vector3(0.34, 1.28, 0.42));
  const data = guard.userData;
  const flightTime = PHARMACIST_BOTTLE_FLIGHT_TIME;
  const aim = targetPosition
    ? new THREE.Vector3(targetPosition.x, 0, targetPosition.z)
    : new THREE.Vector3(
      state.pos.x + data.targetVelocity.x * flightTime * 0.75,
      0,
      state.pos.z + data.targetVelocity.z * flightTime * 0.75
    );
  aim.x = clamp(aim.x, -7.5, 7.5);
  aim.z = clamp(aim.z, -6.5, 6.5);
  let dx = aim.x - origin.x;
  let dz = aim.z - origin.z;
  const distance = Math.hypot(dx, dz) || 1;
  if (distance > PHARMACIST_BOTTLE_RANGE){
    dx *= PHARMACIST_BOTTLE_RANGE / distance;
    dz *= PHARMACIST_BOTTLE_RANGE / distance;
  }
  const target = new THREE.Vector3(origin.x + dx, 0, origin.z + dz);
  if (!pharmacistHasClearThrowPath(origin, target)) return false;
  type = type || (Math.random() < 0.5 ? 'damage' : 'poison');
  const color = PHARMACIST_POTION_COLORS[type];
  const bottle = new THREE.Group();
  bottle.add(new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.11, 0.28, 8),
    new THREE.MeshStandardMaterial({
      color, emissive: color, emissiveIntensity: 0.45
    })
  ));
  bottle.add(new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 8, 8),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75 })
  ));
  bottle.position.copy(origin);
  scene.add(bottle);
  addBossReplayActor(bottle, 'visual');
  const targetY = 0.12;
  const velocity = new THREE.Vector3(
    dx / flightTime,
    (targetY - origin.y + 0.5 * PHARMACIST_BOTTLE_GRAVITY *
      flightTime * flightTime) / flightTime,
    dz / flightTime
  );
  pharmacistBottles.push({
    object: bottle,
    velocity,
    elapsed: 0,
    gravity: PHARMACIST_BOTTLE_GRAVITY,
    maxFlightTime: flightTime + 0.25,
    type,
    owner: guard,
    targetRole
  });
  if (isPvpGameActive() && pvpSession.role === 'host'){
    pvpSendGuardProjectile('bottle', origin, velocity, type);
  }
  guard.userData.healFlashTime = 0.25;
  return true;
}

function pvpSpawnReplicatedGuardProjectile(message){
  if (!message || !['cannon', 'bottle'].includes(message.kind) ||
      ![message.x, message.y, message.z, message.vx, message.vy, message.vz]
        .every(Number.isFinite)){
    return;
  }
  if (message.kind === 'bottle' &&
      !Object.prototype.hasOwnProperty.call(
        PHARMACIST_POTION_COLORS, message.bottleType
      )){
    return;
  }
  if (replicatedGuardProjectiles.length >= 64){
    const oldest = replicatedGuardProjectiles.shift();
    disposeBossCannonObject(oldest.object);
  }
  const object = new THREE.Group();
  if (message.kind === 'cannon'){
    object.add(new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 12, 10),
      new THREE.MeshStandardMaterial({
        color: 0xffa342, emissive: 0xff4b12, emissiveIntensity: 1.4,
        roughness: 0.35
      })
    ));
    object.add(new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 10, 8),
      new THREE.MeshBasicMaterial({
        color: 0xff6428, transparent: true, opacity: 0.34,
        blending: THREE.AdditiveBlending, depthWrite: false
      })
    ));
  } else {
    const color = PHARMACIST_POTION_COLORS[message.bottleType];
    object.add(new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.11, 0.28, 8),
      new THREE.MeshStandardMaterial({
        color, emissive: color, emissiveIntensity: 0.45
      })
    ));
    object.add(new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 8, 8),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75 })
    ));
  }
  object.position.set(message.x, message.y, message.z);
  scene.add(object);
  replicatedGuardProjectiles.push({
    object,
    velocity: new THREE.Vector3(message.vx, message.vy, message.vz),
    gravity: message.kind === 'bottle' ? PHARMACIST_BOTTLE_GRAVITY : 0,
    elapsed: 0,
    kind: message.kind
  });
}

function updateReplicatedGuardProjectiles(dt){
  for (let i = replicatedGuardProjectiles.length - 1; i >= 0; i--){
    const projectile = replicatedGuardProjectiles[i];
    projectile.elapsed += dt;
    const distance = projectile.velocity.length() * dt;
    const steps = Math.max(1, Math.ceil(distance / 0.12));
    const stepDt = dt / steps;
    let impact = false;
    for (let step = 0; step < steps; step++){
      const position = projectile.object.position;
      const next = position.clone()
        .addScaledVector(projectile.velocity, stepDt);
      next.y -= 0.5 * projectile.gravity * stepDt * stepDt;
      projectile.velocity.y -= projectile.gravity * stepDt;
      const wallHit = collides(next.x, next.z, 0.12, next.y) ||
        Math.abs(next.x) >= ROOM_W / 2 - 0.12 ||
        Math.abs(next.z) >= ROOM_D / 2 - 0.12;
      const boundaryHit = next.y <= 0.12 ||
        (projectile.kind === 'cannon' && next.y >= ROOM_H - 0.12);
      projectile.object.position.copy(next);
      if (projectile.kind === 'bottle'){
        projectile.object.rotation.x += stepDt * 5;
      }
      if (wallHit || boundaryHit){
        impact = true;
        break;
      }
    }
    if (impact || projectile.elapsed >= 4){
      disposeBossCannonObject(projectile.object);
      replicatedGuardProjectiles.splice(i, 1);
    }
  }
}

function pharmacistHasClearThrowPath(origin, target){
  const distance = Math.hypot(target.x - origin.x, target.z - origin.z);
  const steps = Math.max(1, Math.ceil(distance / 0.3));
  for (let i = 1; i < steps; i++){
    const progress = i / steps;
    const x = origin.x + (target.x - origin.x) * progress;
    const z = origin.z + (target.z - origin.z) * progress;
    if (collides(x, z, 0.08)) return false;
  }
  return true;
}

function resolvePharmacistBottleHit(bottle, impactPosition){
  disposeBossCannonObject(bottle.object);
  if (bottle.type === 'invisibility'){
    applyEnemyInvisibility(impactPosition, bottle.owner);
    return;
  }
  showPharmacistSpray(impactPosition, PHARMACIST_POTION_COLORS[bottle.type]);
  if (bottle.targetRole && typeof bottle.targetRole === 'object'){
    const targetPosition = factionTargetPosition(bottle.targetRole);
    if (!targetPosition ||
        Math.hypot(
          targetPosition.x - impactPosition.x,
          targetPosition.z - impactPosition.z
        ) > PHARMACIST_BOTTLE_SPLASH_RADIUS){
      return;
    }
    const targets = pharmacistBottleFactionTargets(
      impactPosition, bottle.targetRole
    );
    if (bottle.type === 'damage'){
      for (const target of targets){
        damageFactionTarget(target, 2, bottle.owner);
      }
    } else {
      for (const target of targets) applyFactionPoison(target);
    }
    return;
  }
  let targetPosition;
  if (bottle.targetRole === PVP_OPPONENT_GUARD_TARGET){
    const remote = pvpGetRemoteGuardTargetPosition();
    if (!remote) return;
    targetPosition = new THREE.Vector3(remote.x, remote.y - 1.65, remote.z);
  } else {
    targetPosition = new THREE.Vector3(
      state.pos.x, playerFeetHeight(), state.pos.z
    );
  }
  if (targetPosition.distanceTo(impactPosition) > PHARMACIST_BOTTLE_SPLASH_RADIUS) return;
  if (bottle.type === 'damage'){
    if (bottle.targetRole === PVP_OPPONENT_GUARD_TARGET){
      pvpDamageRemotePlayer(2);
      return;
    }
    if (!state.hpVisible) revealHp();
    if (playerInvulnerable(state.worldTime)) return;
    state.lastDamageAt = state.worldTime;
    if (!damagePlayer(null, state.worldTime, '药瓶重击！', 2)) endByGuards();
    return;
  }
  if (bottle.targetRole === PVP_OPPONENT_GUARD_TARGET){
    pvpDamageRemotePlayer(1);
    return;
  }
  applyPlayerPoison(30);
}

function pharmacistBottleFactionTargets(position, targetRole){
  const friendlyTarget = !!(
    targetRole.group && guardBelongsToPlayerFaction(targetRole)
  );
  const targets = securityGuards.filter(guard =>
    guard.userData.alive &&
    isPlayerFriendlyGuard(guard) === friendlyTarget &&
    Math.hypot(
      position.x - guard.group.position.x,
      position.z - guard.group.position.z
    ) <= PHARMACIST_BOTTLE_SPLASH_RADIUS
  );
  if (!friendlyTarget && isFinalBossCollisionActive() &&
      Math.hypot(
        position.x - finalBoss.position.x,
        position.z - finalBoss.position.z
      ) <= PHARMACIST_BOTTLE_SPLASH_RADIUS){
    targets.push(finalBoss);
  }
  if (!friendlyTarget){
    for (const clone of bossClones){
      if (clone.userData.alive &&
          Math.hypot(
            position.x - clone.position.x,
            position.z - clone.position.z
          ) <= PHARMACIST_BOTTLE_SPLASH_RADIUS){
        targets.push(clone);
      }
    }
  }
  return targets;
}

function applyFactionPoison(target){
  const data = target && target.userData;
  if (!data) return;
  if ((data.poisonUntil || 0) <= state.worldTime){
    data.poisonNextTickAt =
      state.worldTime + PHARMACIST_POISON_TICK_INTERVAL;
  }
  data.poisonUntil = Math.max(
    data.poisonUntil || 0, state.worldTime + PHARMACIST_POISON_DURATION
  );
}

function updateFactionPoisonEffects(){
  const now = state.worldTime;
  const updateTarget = (target, applyDamage) => {
    const data = target.userData;
    if (!data.poisonUntil || data.poisonUntil <= now){
      data.poisonUntil = 0;
      data.poisonNextTickAt = 0;
      return;
    }
    while (data.poisonNextTickAt > 0 &&
           data.poisonNextTickAt <= now &&
           data.poisonNextTickAt <= data.poisonUntil){
      data.poisonNextTickAt += PHARMACIST_POISON_TICK_INTERVAL;
      applyDamage(target);
      if (!data.alive) break;
    }
  };
  for (const guard of securityGuards.slice()){
    if (guard.userData.alive){
      updateTarget(guard, target => killGuard(target, 1));
    }
  }
  if (isFinalBossCollisionActive()){
    updateTarget(finalBoss, () => damageFinalBoss(1));
  }
  for (const clone of bossClones){
    if (clone.userData.alive){
      updateTarget(clone, target => damageBossClone(target, 1));
    }
  }
}

function updatePharmacistBottles(dt){
  for (let i = pharmacistBottles.length - 1; i >= 0; i--){
    const bottle = pharmacistBottles[i];
    const from = bottle.object.position.clone();
    bottle.elapsed += dt;
    const next = from.clone()
      .addScaledVector(bottle.velocity, dt)
      .add(new THREE.Vector3(0, -0.5 * bottle.gravity * dt * dt, 0));
    bottle.velocity.y -= bottle.gravity * dt;
    const remoteTarget = bottle.targetRole === PVP_OPPONENT_GUARD_TARGET
      ? pvpGetRemoteGuardTargetPosition() : null;
    const playerTarget = remoteTarget
      ? new THREE.Vector3(
        remoteTarget.x, remoteTarget.y - 0.8, remoteTarget.z
      )
      : bottle.targetRole === 'player'
        ? new THREE.Vector3(
        state.pos.x, playerFeetHeight() + 0.85, state.pos.z
        )
        : null;
    const hitPlayer = playerTarget &&
      segmentIntersectsSphere(from, next, playerTarget, 0.48);
    const hitWall = collides(next.x, next.z, 0.08) ||
      Math.abs(next.x) >= ROOM_W / 2 - 0.08 ||
      Math.abs(next.z) >= ROOM_D / 2 - 0.08;
    bottle.object.position.copy(next);
    bottle.object.rotation.x += dt * 5;
    if (hitPlayer || next.y <= 0.12 || hitWall ||
        bottle.elapsed >= bottle.maxFlightTime){
      const impactPosition = next.clone();
      impactPosition.y = 0.04;
      resolvePharmacistBottleHit(bottle, impactPosition);
      pharmacistBottles.splice(i, 1);
      if (state.ended) return;
    }
  }
}

function updatePharmacistSprays(dt){
  for (let i = pharmacistSprays.length - 1; i >= 0; i--){
    const spray = pharmacistSprays[i];
    spray.life -= dt;
    const progress = clamp(1 - spray.life / 0.65, 0, 1);
    spray.object.scale.setScalar(0.2 + progress * (spray.radius / 0.42));
    spray.puddleMaterial.opacity = 0.32 * (1 - progress);
    spray.ringMaterial.opacity = 0.85 * (1 - progress);
    if (spray.life <= 0){
      disposeBossCannonObject(spray.object);
      pharmacistSprays.splice(i, 1);
    }
  }
}

function createPharmacistPotionDrop(position, attackerRole = 'host'){
  if (!playerRandActiveForRole(attackerRole) && Math.random() >= 0.85) return;
  const type = Math.random() < PHARMACIST_INVISIBILITY_DROP_CHANCE
    ? 'invisibility'
    : ['healing', 'speed', 'slow', 'weakness'][Math.floor(Math.random() * 4)];
  const pvpId = isPvpGameActive() && pvpSession.role === 'host'
    ? `p${pvpSession.nextLootId++}` : null;
  const drop = spawnPharmacistPotionDrop(position, type, pvpId);
  if (pvpId){
    pvpSend({
      type: 'loot-drop',
      id: pvpId,
      potionType: type,
      x: position.x,
      z: position.z
    });
  }
  return drop;
}

function spawnPharmacistPotionDrop(position, type, pvpId = null){
  const potion = new THREE.Group();
  const color = PHARMACIST_POTION_COLORS[type];
  potion.add(new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.19, 0.32, 10),
    new THREE.MeshStandardMaterial({
      color, emissive: color, emissiveIntensity: 0.5,
      transparent: true, opacity: 0.88
    })
  ));
  potion.add(new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.11, 8),
    new THREE.MeshStandardMaterial({ color: 0xe9f3ff, metalness: 0.3 })
  ));
  potion.position.set(position.x, 0.45, position.z);
  scene.add(potion);
  addBossReplayActor(potion, 'visual');
  const drop = {
    object: potion,
    type,
    life: 45,
    pvpId,
    pvpPending: false,
    pvpPickedUp: false
  };
  pharmacistPotions.push(drop);
  return drop;
}

function pvpRemovePharmacistPotionDrop(pvpId){
  if (typeof pvpId !== 'string') return false;
  const index = pharmacistPotions.findIndex(
    potion => potion.pvpId === pvpId
  );
  if (index < 0) return false;
  const [potion] = pharmacistPotions.splice(index, 1);
  potion.object.visible = false;
  disposeBossCannonObject(potion.object);
  return true;
}

function clearPharmacistPotionDrops(){
  for (const potion of pharmacistPotions){
    potion.object.visible = false;
    disposeBossCannonObject(potion.object);
  }
  pharmacistPotions.length = 0;
}

function updatePharmacistPotions(dt){
  for (let i = pharmacistPotions.length - 1; i >= 0; i--){
    const potion = pharmacistPotions[i];
    if (!potion.pvpPending) potion.life -= dt;
    potion.object.rotation.y += dt * 0.9;
    potion.object.position.y = 0.45 + Math.sin(state.worldTime * 3 + i) * 0.08;
    if (Math.hypot(state.pos.x - potion.object.position.x,
                   state.pos.z - potion.object.position.z) < 1.15){
      if (isPvpGameActive() && pvpSession.role === 'guest'){
        const now = performance.now();
        if (typeof potion.pvpId === 'string' && !potion.pvpPending &&
            now >= (potion.pvpRetryAfter || 0)){
          if (pvpSend({ type: 'loot-pickup', id: potion.pvpId })){
            potion.pvpPending = true;
            potion.object.visible = false;
          } else {
            potion.pvpRetryAfter = now + 1000;
            toast('药水拾取同步失败，请稍后重试。', 1400);
          }
        }
        continue;
      }
      addPlayerPotion(potion.type);
      if (isPvpGameActive() && pvpSession.role === 'host' &&
          typeof potion.pvpId === 'string'){
        pvpSend({
          type: 'loot',
          item: 'pharmacist-potion',
          id: potion.pvpId,
          potionType: potion.type
        });
      }
      potion.object.visible = false;
      disposeBossCannonObject(potion.object);
      pharmacistPotions.splice(i, 1);
    } else if (potion.life <= 0){
      if (isPvpGameActive() && pvpSession.role === 'host' &&
          typeof potion.pvpId === 'string'){
        pvpSend({
          type: 'loot',
          item: 'pharmacist-potion-expired',
          id: potion.pvpId
        });
      }
      potion.object.visible = false;
      disposeBossCannonObject(potion.object);
      pharmacistPotions.splice(i, 1);
    }
  }
}

function cannonExplosionDamage(distance){
  if (distance <= 1.2) return 4;
  if (distance <= 2.2) return 3;
  if (distance <= 3.4) return 2;
  if (distance <= BOSS_CANNON_EXPLOSION_RADIUS) return 1;
  return 0;
}

function damagePlayerWithBossCannonExplosion(position, targetRole = 'player'){
  if (targetRole === PVP_OPPONENT_GUARD_TARGET){
    const remote = pvpGetRemoteGuardTargetPosition();
    if (!remote) return;
    const target = new THREE.Vector3(remote.x, remote.y, remote.z);
    const damage = cannonExplosionDamage(position.distanceTo(target));
    if (damage) pvpDamageRemotePlayer(damage);
    return;
  }
  const damage = cannonExplosionDamage(position.distanceTo(camera.position));
  if (!damage) return;
  const now = state.worldTime;
  if (!state.hpVisible) revealHp();
  if (playerInvulnerable(now)) return;
  state.lastDamageAt = now;
  if (!damagePlayer(null, now, '炮弹爆炸！', damage)) endByGuards();
}

function damageBossCannonExplosionTargets(position, attackerRole = 'host',
                                          targetFriendly = false){
  let shieldedTarget = false;
  for (const guard of securityGuards.slice()){
    if (!guard.userData.alive ||
        isPlayerFriendlyGuard(guard) !== targetFriendly) continue;
    const target = guard.group.position.clone();
    target.y += 1;
    const damage = cannonExplosionDamage(position.distanceTo(target));
    if (damage && isGuardProtectedByBossFlag(guard)){
      shieldedTarget = true;
      continue;
    }
    if (damage && !killGuard(
      guard, damage, null, false, false, attackerRole
    )) return;
  }
  if (shieldedTarget) toast('旗手保安保护着附近单位！炮弹无法伤害他们。', 2100);
  if (!targetFriendly && state.bossActive &&
      finalBoss && finalBoss.userData.alive){
    const target = finalBoss.position.clone();
    target.y += 1;
    const damage = cannonExplosionDamage(position.distanceTo(target));
    if (damage) damageFinalBoss(damage);
  }
  if (!targetFriendly){
    for (const clone of bossClones){
      if (!clone.userData.alive) continue;
      const target = clone.position.clone();
      target.y += 1;
      const damage = cannonExplosionDamage(position.distanceTo(target));
      if (damage) damageBossClone(clone, damage);
    }
    for (const bird of bossBluebirds.slice()){
      if (!bird.alive) continue;
      const target = bird.group.position.clone();
      target.y += 0.05;
      const damage = cannonExplosionDamage(position.distanceTo(target));
      if (damage) damageBossBluebird(bird, damage);
    }
  }
}

function updateBossCannonProjectiles(dt, playerOnly = false){
  if (state.ended){
    clearBossCannonAttacks();
    return;
  }
  for (let i = bossCannonExplosions.length - 1; i >= 0; i--){
    const effect = bossCannonExplosions[i];
    effect.life -= dt;
    const progress = clamp(1 - effect.life / 0.6, 0, 1);
    effect.center.scale.setScalar(0.35 + progress * 1.8);
    effect.ring.scale.setScalar(0.35 + progress * 6);
    effect.center.material.opacity = 0.9 * (1 - progress);
    effect.ring.material.opacity = 0.95 * (1 - progress);
    if (effect.life <= 0){
      disposeBossCannonObject(effect.object);
      bossCannonExplosions.splice(i, 1);
    }
  }
  for (let i = bossCannonProjectiles.length - 1; i >= 0; i--){
    const shot = bossCannonProjectiles[i];
    if (playerOnly && shot.owner !== 'player') continue;
    const distance = shot.velocity.length() * dt;
    const steps = Math.max(1, Math.ceil(distance / 0.12));
    const stepDt = dt / steps;
    let impact = false;
    for (let step = 0; step < steps; step++){
      const from = shot.object.position.clone();
      const next = from.clone().addScaledVector(shot.velocity, stepDt);
      const wallHit = Math.abs(next.x) >= ROOM_W / 2 - 0.12 ||
        Math.abs(next.z) >= ROOM_D / 2 - 0.12 ||
        collides(next.x, next.z, 0.12, next.y);
      const verticalBoundaryHit = next.y <= 0.12 || next.y >= ROOM_H - 0.12;
      const enemyTarget = shot.targetRole === PVP_OPPONENT_GUARD_TARGET
        ? pvpGetRemoteGuardTargetPosition()
        : (!shot.targetRole || shot.targetRole === 'player'
          ? camera.position : null);
      const playerHit = shot.owner === 'enemy' && enemyTarget &&
        segmentIntersectsSphere(from, next, enemyTarget, 0.52);
      const factionTargetHit = shot.owner === 'enemy' &&
        bossCannonProjectileHitsTarget(from, next, shot.targetRole);
      const targetHit = shot.owner === 'player' && playerProjectileHitsTarget(from, next);
      shot.object.position.copy(next);
      if (wallHit || verticalBoundaryHit || playerHit ||
          factionTargetHit || targetHit){
        createBossCannonExplosion(next, shot.owner, shot.targetRole);
        disposeBossCannonObject(shot.object);
        bossCannonProjectiles.splice(i, 1);
        impact = true;
        break;
      }
    }
    if (!impact && (Math.abs(shot.object.position.x) > ROOM_W ||
        Math.abs(shot.object.position.z) > ROOM_D)){
      disposeBossCannonObject(shot.object);
      bossCannonProjectiles.splice(i, 1);
    }
    if (state.ended){
      clearBossCannonAttacks();
      return;
    }
  }
}

function bossCannonProjectileHitsTarget(start, end, target){
  if (!target || target === 'player' ||
      target === PVP_OPPONENT_GUARD_TARGET ||
      !isFactionTargetAlive(target) ||
      (target === finalBoss && !isFinalBossCollisionActive())){
    return false;
  }
  const position = factionTargetPosition(target);
  if (!position) return false;
  const center = new THREE.Vector3(
    position.x, factionTargetHeight(target) + 1, position.z
  );
  const radius = target === finalBoss || bossClones.includes(target)
    ? 0.9 : 0.55;
  return segmentIntersectsSphere(start, end, center, radius);
}

function playerProjectileHitsTarget(start, end){
  if (terrainBlocksSegment(start, end)) return false;
  for (const guard of securityGuards){
    if (!guard.userData.alive || isPlayerFriendlyGuard(guard)) continue;
    const center = guard.group.position.clone();
    center.y += 1;
    if (segmentIntersectsSphere(start, end, center, 0.55)) return true;
  }
  if (isFinalBossCollisionActive()){
    const center = finalBoss.position.clone();
    center.y += 1;
    if (segmentIntersectsSphere(start, end, center, 0.9)) return true;
  }
  for (const bird of bossBluebirds){
    if (!bird.alive) continue;
    if (segmentIntersectsBox(start, end, updateBossBluebirdHitbox(bird))){
      return true;
    }
  }
  return false;
}

function segmentIntersectsSphere(start, end, center, radius){
  const segment = end.clone().sub(start);
  const lengthSq = segment.lengthSq();
  if (lengthSq < 1e-8) return start.distanceToSquared(center) <= radius * radius;
  const t = clamp(center.clone().sub(start).dot(segment) / lengthSq, 0, 1);
  return start.clone().addScaledVector(segment, t)
    .distanceToSquared(center) <= radius * radius;
}

function segmentIntersectsBox(start, end, box){
  const direction = end.clone().sub(start);
  const length = direction.length();
  if (length < 1e-8) return box.containsPoint(start);
  direction.multiplyScalar(1 / length);
  const intersection = new THREE.Ray(start, direction)
    .intersectBox(box, new THREE.Vector3());
  return !!intersection && intersection.distanceTo(start) <= length;
}

function disposeBossCannonObject(object){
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

function clearBossCannonAttacks(){
  for (const shot of bossCannonProjectiles) disposeBossCannonObject(shot.object);
  for (const effect of bossCannonExplosions) disposeBossCannonObject(effect.object);
  for (const bottle of pharmacistBottles) disposeBossCannonObject(bottle.object);
  for (const bottle of playerDebuffBottles) disposeBossCannonObject(bottle.object);
  for (const spray of pharmacistSprays) disposeBossCannonObject(spray.object);
  for (const projectile of replicatedGuardProjectiles){
    disposeBossCannonObject(projectile.object);
  }
  bossCannonProjectiles.length = 0;
  bossCannonExplosions.length = 0;
  pharmacistBottles.length = 0;
  playerDebuffBottles.length = 0;
  pharmacistSprays.length = 0;
  replicatedGuardProjectiles.length = 0;
}

function punchTeacher(){
  if (state.view !== 'world' || state.ended || state.frozen) return;
  if (!teacher || teacher.userData.leaving) return;
  teacher.userData.leaving = true;

  const d = Math.hypot(state.pos.x - teacher.group.position.x,
                       state.pos.z - teacher.group.position.z);
  if (d > 2.4){
    teacher.userData.leaving = false;
    toast('你离监考老师太远了。', 1400);
    return;
  }
  /* 同样受视角扇形窗口约束 */
  if (!inAttackArc(teacher.group.position.x, teacher.group.position.z)){
    teacher.userData.leaving = false;
    toast('你一拳打向了空气——对准老师再来。', 1300);
    return;
  }

  const dx = state.pos.x - teacher.group.position.x;
  const dz = state.pos.z - teacher.group.position.z;
  teacher.group.rotation.y = Math.atan2(dx, dz);
  teacher.armL.rotation.x = -1.4;
  teacher.armR.rotation.x = -1.4;

  audio.punch();

  /* 打击感：全身部件爆散 + 视角回弹 + 命中顿帧 */
  spawnBodyDebris(teacher.group, { speed: 3.2 });
  kickView(0.045, (Math.random() - 0.5) * 0.05);
  hitStop = 0.07;

  toast('\u{1F44A} 你一拳打在了监考老师的胳膊上……', 1600);
  unlockAch('teacher_hit');
  /* 监考已倒：从这一刻起同学也可以打了 */
  state.teacherDown = true;
  /* 亮出血条 */
  revealHp();

  setTimeout(() => {
    if (teacher){
      scene.remove(teacher.group);
      teacher = null;
    }
    toast('监考老师夺门而出，叫来了保安！', 2200, 'right');
    audio.beep(880, 0.15, 0.05, 'sawtooth');
    audio.beep(440, 0.25, 0.05, 'sawtooth');

    setTimeout(() => {
      if (state.ended) return;
      spawnTwoGuards();
      toast('\u26A0 两名保安从门口冲了进来！', 2600, 'right');
      audio.beep(140, 0.4, 0.07, 'sawtooth');
    }, 700);
  }, 800);
}

/* ---------- 攻击判定窗口 ----------
   距离之外再加视角扇形：只有落在准星前 GUARD_PUNCH_ARC 弧度内的
   目标才算"在拳范围内"。半角 0.9rad ≈ 51°，比 360° 球判定收紧很多。 */
const GUARD_PUNCH_ARC = 0.4;

function inAttackArc(x, z){
  const fx = -Math.sin(state.yaw), fz = -Math.cos(state.yaw);
  const tx = x - state.pos.x, tz = z - state.pos.z;
  const len = Math.hypot(tx, tz);
  if (len < 1e-4) return true;                 // 贴身也算
  return (fx * tx + fz * tz) / len > Math.cos(GUARD_PUNCH_ARC);
}

/* 统计当前拳范围内（距离 + 扇形）的活保安 */
function guardsInPunchRange(){
  const out = [];
  const attackOrigin = camera.position.clone();
  for (const g of securityGuards){
    if (!g.userData.alive || isPlayerFriendlyGuard(g)) continue;
    const d = Math.hypot(state.pos.x - g.group.position.x,
                         state.pos.z - g.group.position.z);
    if (d > GUARD_PUNCH_RANGE + 0.3 ||
        !inAttackArc(g.group.position.x, g.group.position.z)) continue;
    const target = g.group.position.clone();
    target.y += 1;
    if (!terrainBlocksSegment(attackOrigin, target)) out.push(g);
  }
  return out;
}

function countGuardKill(){
  state.guardKills++;
  if (isPvpGameActive()) return true;
  if (state.regularGuardKills < GUARD_MAX_TOTAL ||
      state.bossActive || state.doorOpen) return true;
  if (bossChallengeEnabled){
    startFinalBoss();
  } else {
    toast('保安队已被击退，考场出口已开放。', 2800);
    openFinalDoor(false);
  }
  return false;
}

function recordGuardDefeat(guard, friendly){
  if (friendly) return;
  if (guard.userData.bossElite || guard.userData.pharmacist){
    state.eliteGuardKills++;
  } else {
    state.regularGuardKills++;
  }
  if (state.bossActive) state.bossBattleGuardKills++;
}

function spawnGuardDefeatDebris(guard, speed){
  spawnBodyDebris(guard.group, { speed });
  if (isPvpGameActive() && pvpSession.role === 'host'){
    pvpSendGuardDebris(guard, speed);
  }
}

/* 用引用而非索引：避免数组被 prune 后索引错位 */
/* 返回 false 表示达到击倒上限并触发终局，停止处理本拳剩余目标 */
function killGuard(g, damage = 1, hitResult = null, forceKill = false,
                   suppressLoot = false, attackerRole = 'host'){
  if (hitResult) hitResult.damaged = false;
  if (!g || !g.userData.alive) return true;
  const friendly = isPlayerFriendlyGuard(g);
  if (!forceKill && isGuardProtectedByBossFlag(g)){
    toast('旗手保安的号令让范围内的保安暂时无敌！先击倒举旗者。', 2100);
    return true;
  }
  if (!forceKill && (g.userData.bossElite || g.userData.pharmacist)){
    const lastDamageAt = g.userData.lastDamageAt;
    const usesRealTime = isPvpGameActive() || playerTimeStopRemaining > 0;
    const hitInterval =
      playerBossHitIntervalForRole(ELITE_DAMAGE_INTERVAL, attackerRole);
    if (usesRealTime){
      const lastDamageRealTime = g.userData.lastDamageRealTime;
      if (lastDamageRealTime !== undefined &&
          getRealTimeSeconds() - lastDamageRealTime <
            hitInterval){
        return true;
      }
    } else if (lastDamageAt !== undefined &&
        state.worldTime - lastDamageAt <
          hitInterval){
      return true;
    }
    g.userData.lastDamageAt = state.worldTime;
    g.userData.lastDamageRealTime = getRealTimeSeconds();
    showHitCooldownOutline(g.group);
  }
  if (hitResult) hitResult.damaged = true;
  const appliedDamage = forceKill
    ? Number.MAX_SAFE_INTEGER
    : state.worldTime < (g.userData.weaknessUntil || 0)
      ? Math.ceil(damage * 1.5) : damage;
  if (g.userData.pharmacist){
    g.userData.pharmacistHp -= Math.max(1, Math.floor(appliedDamage));
    g.userData.speedSprayReadyAt = state.worldTime + 7;
    if (g.userData.pharmacistHp <= 0){
      g.userData.alive = false;
      invalidateFriendlyGuardPresenceCache();
      recordGuardDefeat(g, friendly);
      const position = g.group.position.clone();
      disposeHitCooldownOutline(g.group);
      spawnGuardDefeatDebris(g, 4.2);
      disposePlayerFriendlyGuardTint(g);
      scene.remove(g.group);
      if (!friendly){
        if (!suppressLoot){
          tryGrantBossShield(playerRandActiveForRole(attackerRole));
        }
        createPharmacistPotionDrop(position, attackerRole);
      }
      toast('药剂师保安被击倒了！', 1800);
      if (friendly) return true;
      if (!g.userData.bossMinion) return countGuardKill();
      return true;
    }
    g.userData.fleeUntil = Math.max(
      g.userData.fleeUntil || 0, state.worldTime + PHARMACIST_FLEE_DURATION
    );
    notifyPharmacistNearbyDamage(g.group.position, g);
    toast(`药剂师保安受击！剩余 ${g.userData.pharmacistHp} 点生命。`, 1400);
    return true;
  }
  if (g.userData.bossElite){
    g.userData.eliteHp -= appliedDamage;
    notifyPharmacistNearbyDamage(g.group.position, g);
    if (g.userData.eliteHp > 0){
      toast(`${g.userData.bossCannon ? '举炮保安' : '旗手保安'}受击！还需 ${g.userData.eliteHp} 次命中。`, 1500);
      return true;
    }
    g.userData.alive = false;
    invalidateFriendlyGuardPresenceCache();
    recordGuardDefeat(g, friendly);
    disposeHitCooldownOutline(g.group);
    spawnGuardDefeatDebris(g, 4.2);
    disposePlayerFriendlyGuardTint(g);
    scene.remove(g.group);
    if (!friendly && g.userData.bossCannon && !suppressLoot){
      const roll = Math.random();
      const ammoDrop = playerRandActiveForRole(attackerRole)
        ? 3
        : roll < 0.4 ? 0 : roll < 0.7 ? 1 : roll < 0.9 ? 2 : 3;
      addPlayerCannonAmmo(ammoDrop);
      if (ammoDrop > 0 && isPvpGameActive() &&
          pvpSession.role === 'host'){
        pvpSend({ type: 'loot', item: 'cannon-ammo', amount: ammoDrop });
      }
      toast(ammoDrop
        ? `举炮保安被击倒！获得 ${ammoDrop} 枚炮弹。`
        : '举炮保安被击倒，但没有掉落炮弹。', 2600);
    }
    if (!friendly && g.userData.bossFlagger){
      tryGrantFlaggerInvulnerability();
      toast('精英旗手保安被击倒！其他保安的护盾消失了。', 2600);
    } else if (!friendly && !g.userData.bossCannon){
      toast('举旗保安被击倒！', 2600);
    }
    if (friendly) return true;
    if (!g.userData.bossMinion) return countGuardKill();
    return true;
  }
  if (!forceKill && g.userData.bossPotionExtraHit > 0){
    g.userData.bossPotionExtraHit--;
    toast('药剂分身的治疗让这名保安挡住了一次攻击！', 1400);
    return true;
  }
  notifyPharmacistNearbyDamage(g.group.position, g);
  g.userData.alive = false;
  invalidateFriendlyGuardPresenceCache();
  recordGuardDefeat(g, friendly);
  /* 先炸散再移除组：部件已摘到场景里，带物理飞走 */
  spawnGuardDefeatDebris(g, 3.9);
  disposePlayerFriendlyGuardTint(g);
  scene.remove(g.group);
  if (!friendly && !suppressLoot){
    tryGrantBossShield(playerRandActiveForRole(attackerRole));
  }
  if (friendly) return true;
  if (g.userData.bossMinion) return true;
  return countGuardKill();
}

function tryGrantFlaggerInvulnerability(){
  if (Math.random() >= BOSS_FLAGGER_INVULNERABILITY_CHANCE) return;
  state.flaggerInvulnerableUntil = Math.max(
    state.flaggerInvulnerableUntil || 0,
    state.worldTime + BOSS_FLAGGER_INVULNERABILITY_DURATION
  );
  renderHp();
  if (isPvpGameActive() && pvpSession.role === 'host'){
    pvpSend({
      type: 'loot',
      item: 'flagger-invulnerability',
      duration: BOSS_FLAGGER_INVULNERABILITY_DURATION
    });
  }
  toast(`旗手奖励触发！获得 ${BOSS_FLAGGER_INVULNERABILITY_DURATION} 秒无敌。`, 2200);
}

/* Boss 倒下后开门，等玩家自己走出去 */
function openFinalDoor(bossDefeated = true){
  if (state.doorOpen || state.ended) return;
  state.dreamWorldPending = bossDefeated;
  openTheDoor();
  audio.beep(880, 0.3, 0.06, 'sine');
  setTimeout(() => audio.beep(1320, 0.4, 0.05, 'sine'), 260);
  toast(bossDefeated
    ? '最后的守卫倒下了，走廊尽头那扇门开了。'
    : '保安队已被击退，走廊尽头那扇门开了。', 3000);
  if (!finalVictoryPromptEnabled || bossDefeated) return;
  /* 慢放 0.4s 再弹窗，让开门的动作先被看见 */
  setTimeout(() => {
    if (state.ended) return;
    openDialog({
      title: '\u26A0 警告',
      text: bossDefeated
        ? '门开了。\n\n' +
          '不是考场这一扇——是走廊尽头那扇从来打不开的门。\n' +
          '它开的时候没有声音，只有光。白得不像这个考场里该有的东西。\n\n' +
          '保安们停下了动作，齐刷刷望向那个方向，然后让开了路。\n' +
          '广播里只剩电流噪音。你听见过这样的召唤吗？'
        : '保安队终于被击退了，走廊尽头的门随之打开。\n\n' +
          '门后透出一片异样的白光。你可以继续探索，也可以选择离开考场。',
      options: [{ label: '去看看', cb: dlg => closeDialog(dlg) }]
    });
  }, 1400);
}

/* 真的走出白光：此时才结算 */
function walkOutOfTheRoom(){
  if (state.ended) return;
  endByTotalVictory();
}

/* 一拳扫倒拳范围内所有保安（不是只有一个） */
function punchGuardsArc(){
  if (isPvpGameActive() && isPvpGuest()){
    const targetIds = guardsInPunchRange()
      .map(guard => guard.userData.pvpId)
      .filter(id => typeof id === 'string');
    pvpSend({ type: 'guard-attack', ids: targetIds });
    audio.punch();
    return;
  }
  let victims = guardsInPunchRange();
  if (!victims.length){
    toast('你的拳头抡了个空。', 1100);
    return;
  }
  const protectedVictims = victims.filter(
    guard => isGuardProtectedByBossFlag(guard)
  );
  if (protectedVictims.length){
    toast('旗手保安保护着范围内的保安！先击倒举旗者。', 2100);
    victims = victims.filter(g => !isGuardProtectedByBossFlag(g));
    if (!victims.length) return;
  }

  const killsBefore = state.guardKills;
  let n = 0;
  let hitApplied = false;
  for (const g of victims){
    const hitResult = {};
    if (!killGuard(g, 1, hitResult)){ n++; break; }     // Boss 战开始后停止处理本拳剩余目标
    hitApplied = hitApplied || hitResult.damaged;
    n++;
  }
  if (state.ended) return;

  /* 打击感：视角回弹 + 顿帧（比打老师更重），多杀更猛 */
  audio.punch();
  if (hitApplied) kickView(0.06, (Math.random() - 0.5) * 0.06);
  if (hitApplied) hitStop = 0.09 + Math.min(0.06, n * 0.02);
  const defeated = Math.max(0, state.guardKills - killsBefore);

  if (!victims.some(g => g.userData.bossElite)){
    if (defeated > 0){
      toast(defeated > 1
        ? `\u{1F44A} 一拳放倒了 ${defeated} 名保安！`
        : '\u{1F44A} 一拳撂倒了一个保安！', 1500);
    } else if (victims.some(g => g.userData.pharmacist)){
      toast('药剂师保安受伤了，但还没有被击倒。', 1400);
    }
  }
  checkGuardKillMilestones(state.guardKills);
  /* 一整拳只掷一次警告，避免连杀弹出一堆面板 */
  if (!state.bossActive) maybeGuardWarning();

  if (state.doorOpen || isPvpGameActive()) return;
  /* 每倒一名补一批，错开进场避免叠在一起 */
  for (let i = 0; i < defeated; i++){
    setTimeout(() => {
      if (state.ended || state.bossActive) return;
      spawnTwoGuards();
      if (i === 0) toast('门口又冲进来两名替补保安……', 1700, 'right');
      audio.beep(200, 0.3, 0.06, 'sawtooth');
    }, 900 + i * 260);
  }
}

/* =========================================================
   保安 AI + 碰撞
   ========================================================= */
function updateGuards(realDt, t){
  if (state.ended){
    clearBossCannonAttacks();
    return;
  }
  if (state.frozen || state.view !== 'world') return;
  updatePlayerSlowCooldown(realDt);
  updatePlayerPoison(realDt);
  updateFactionPoisonEffects();
  if (state.ended) return;
  if (!state.bossActive && canRefreshPreBossElite()){
    updateBossEliteSummon(realDt);
  }
  updateBossCannonProjectiles(realDt);
  updatePlayerDebuffBottles(realDt);
  updatePharmacistBottles(realDt);
  updatePharmacistSprays(realDt);
  updatePharmacistPotions(realDt);
  if (state.ended) return;
  let minDist = Infinity;
  nearestGuardDist = Infinity;
  /* 距离最近的两名保安：用于挂载红色警灯（点光源有上限） */
  const near = [null, null];
  const nearD = [Infinity, Infinity];

  for (let i = 0; i < securityGuards.length; i++){
    const g = securityGuards[i];
    if (!g.userData.alive) continue;
    if (g.userData.bossSuction) continue;

    const pos = g.group.position;
    g.group.visible = state.worldTime >= (g.userData.invisibleUntil || 0);
    g.eliteShield.visible = isGuardProtectedByBossFlag(g);
    if (isPlayerFriendlyGuard(g)){
      updatePlayerFriendlyGuard(g, realDt);
    } else {
      const localDx = state.pos.x - pos.x;
      const localDz = state.pos.z - pos.z;
      const localDistance = Math.hypot(localDx, localDz);
      const localVerticalDistance = Math.abs(playerFeetHeight() - pos.y);
      const canDetectPlayer = playerIsWithinGuardDetectionRange(
        Math.hypot(localDistance, localVerticalDistance)
      );
      const combatTarget = getHostileFactionTarget(g, canDetectPlayer);
      const targetPosition = factionTargetPosition(combatTarget);
      const playerDetected = combatTarget === 'player' ||
        combatTarget === PVP_OPPONENT_GUARD_TARGET;
      const dx = targetPosition ? targetPosition.x - pos.x : 0;
      const dz = targetPosition ? targetPosition.z - pos.z : 0;
      const d = targetPosition ? Math.hypot(dx, dz) : Infinity;
      const verticalDistance = targetPosition
        ? Math.abs(factionTargetHeight(combatTarget) - pos.y) : Infinity;

      if (playerDetected && g.group.visible){
        if (d < minDist) minDist = d;
        if (d < nearD[0]){
          nearD[1] = nearD[0]; near[1] = near[0]; nearD[0] = d; near[0] = g;
        } else if (d < nearD[1]){
          nearD[1] = d; near[1] = g;
        }
      }

      if (playerDetected && verticalDistance < GUARD_ATTACK_HEIGHT_TOLERANCE &&
          !g.userData.bossCannon && d < GUARD_HIT_RADIUS){
        if (!handleGuardCatch(g, combatTarget)) return;
      }

      if (g.userData.bossCannon){
        if (combatTarget && targetPosition){
          if (d > 0.01){
            updateBossCannonGuardMovement(
              g, realDt, dx, dz, d, targetPosition
            );
          }
          updateBossCannonGuard(
            g, realDt,
            combatTarget === 'player' ? camera.position : targetPosition,
            combatTarget
          );
        } else {
          updateGuardWander(g, realDt, guardMovementSpeedMultiplier(g));
        }
      } else if (g.userData.pharmacist){
        updatePharmacistGuard(
          g, realDt, dx, dz, d, verticalDistance,
          targetPosition || state.pos, combatTarget, !!combatTarget,
          !!combatTarget && !playerDetected
        );
      } else if (combatTarget && !playerDetected){
        updateFactionGuardCombat(g, realDt, combatTarget);
      } else if (playerDetected && d > 0.01){
        const speedMultiplier = guardMovementSpeedMultiplier(g);
        moveWithObstacleAvoidance(
          pos, targetPosition.x, targetPosition.z,
          g.userData.speed * speedMultiplier * realDt,
          0.3, g.userData.combatNavigation ||
            (g.userData.combatNavigation = {})
        );
        g.group.rotation.y = Math.atan2(dx, dz);
      } else if (!playerDetected){
        updateGuardWander(g, realDt, guardMovementSpeedMultiplier(g));
      }
    }

    updateGuardTerrainElevation(g, realDt);
    const v = Math.sin(t * 3.5 + g.phase) * 0.25;
    g.armL.rotation.x = -0.25 + v;
    g.armR.rotation.x = -0.25 - v;
    g.head.rotation.y = Math.sin(t * 2 + g.phase) * 0.25;

    if (g.warnLight){
      const blink = 0.5 + 0.5 * Math.sin(t * 6 + g.phase);
      g.warnLight.material.color.setRGB(1, blink * 0.4, blink * 0.4);
      g.userData.blink = blink;
    }
    if (g.glow){
      /* 加法光晕跟着闪烁，紧张态下更亮更大 */
      const b = g.userData.blink || 0;
      const tn = getTension();
      g.glow.material.opacity = 0.16 + 0.42 * b + 0.30 * tn;
      g.glow.scale.setScalar(1 + 0.5 * b + 0.6 * tn);
    }
    updateEliteCooldownDisplay(g);
  }

  updatePlayerBlackHole(realDt);
  updatePvpRemoteBlackHole(realDt);

  /* 红色警灯挂到最近的两名保安头顶（无保安时强度归零） */
  updateGuardLights(near, getTension());
  nearestGuardDist = minDist;
}

function updatePharmacistGuard(guard, dt, dx, dz, distance, verticalDistance,
                               targetPosition = state.pos,
                               targetRole = 'player', targetDetected = true,
                               forceTarget = false){
  const data = guard.userData;
  const playerDetected = targetDetected &&
    (forceTarget || targetRole === PVP_OPPONENT_GUARD_TARGET ||
      playerIsWithinGuardDetectionRange(
        Math.hypot(distance, verticalDistance)
      ));
  extendSlowCooldownDeadline(data, 'speedSprayReadyAt', dt);
  extendSlowCooldownDeadline(data, 'invisibilitySprayReadyAt', dt);
  if (Number.isFinite(data.lastHealSprayAt) &&
      state.worldTime - data.lastHealSprayAt < PHARMACIST_HEAL_COOLDOWN){
    data.lastHealSprayAt += getSlowDurationInStep(data, dt) *
      (1 - SLOW_EFFECT_MULTIPLIER);
  }
  data.healFlashTime = Math.max(0, data.healFlashTime - dt);
  if (guard.healVial && data.healFlashTime <= 0){
    guard.healVial.material.color.setHex(PHARMACIST_POTION_COLORS.healing);
  }
  if (!playerDetected){
    data.pharmacistAttackWindupUntil = null;
    const healTarget = findPharmacistHealTarget(guard);
    if (healTarget &&
        state.worldTime - data.lastHealSprayAt >= PHARMACIST_HEAL_COOLDOWN){
      pharmacistHealingSpray(guard, healTarget.object);
      return;
    }
    if (state.worldTime >= data.speedSprayReadyAt){
      applyPharmacistSpeedAura(guard);
      data.speedSprayReadyAt = state.worldTime + 18;
    }
    const speedMultiplier = state.worldTime < (data.speedBoostUntil || 0)
      ? PHARMACIST_SPEED_MULTIPLIER : 1;
    updateGuardWander(
      guard, dt, speedMultiplier * enemySlowMultiplier(data)
    );
    return;
  }
  if (state.worldTime < (data.fleeUntil || 0)){
    data.pharmacistAttackWindupUntil = null;
    movePharmacistAwayFromTarget(guard, dt, targetPosition);
    return;
  }
  const healTarget = findPharmacistHealTarget(guard);
  if (healTarget){
    data.pharmacistAttackWindupUntil = null;
    if (data.lastHealSprayAt === undefined ||
        state.worldTime - data.lastHealSprayAt >= PHARMACIST_HEAL_COOLDOWN){
      pharmacistHealingSpray(guard, healTarget.object);
    }
    return;
  }
  if (state.worldTime >= data.speedSprayReadyAt){
    applyPharmacistSpeedAura(guard);
    data.speedSprayReadyAt = state.worldTime + 18;
  }
  if (dt > 0){
    const targetDelta = new THREE.Vector3(
      targetPosition.x - data.lastTargetPosition.x,
      0,
      targetPosition.z - data.lastTargetPosition.z
    );
    data.targetVelocity.lerp(
      targetDelta.multiplyScalar(1 / dt), clamp(dt * 5, 0, 1)
    );
    const targetSpeed = data.targetVelocity.length();
    if (targetSpeed > PHARMACIST_PLAYER_SPEED_LIMIT){
      data.targetVelocity.multiplyScalar(PHARMACIST_PLAYER_SPEED_LIMIT / targetSpeed);
    }
    data.lastTargetPosition.set(
      targetPosition.x, targetPosition.y, targetPosition.z
    );
  }
  const speedMultiplier = state.worldTime < (data.speedBoostUntil || 0)
    ? PHARMACIST_SPEED_MULTIPLIER : 1;
  data.pharmacistCooldown -=
    dt * speedMultiplier * enemySlowMultiplier(data);
  if (!playerDetected){
    data.pharmacistAttackWindupUntil = null;
    return;
  }
  movePharmacistAtCombatRange(guard, dt, targetPosition);
  if (Math.abs(factionTargetHeight(targetRole) - guard.group.position.y) <
      GUARD_ATTACK_HEIGHT_TOLERANCE &&
      data.pharmacistCooldown <= 0 && distance >= 2.2 &&
      distance <= PHARMACIST_BOTTLE_RANGE){
    if (data.pharmacistAttackWindupUntil === null ||
        data.pharmacistAttackWindupUntil === undefined){
      const firstAttack = !data.pharmacistHasAttacked;
      const windupMin = firstAttack
        ? PHARMACIST_FIRST_ATTACK_WINDUP_MIN
        : PHARMACIST_ATTACK_WINDUP_MIN;
      const windupMax = firstAttack
        ? PHARMACIST_FIRST_ATTACK_WINDUP_MAX
        : PHARMACIST_ATTACK_WINDUP_MAX;
      data.pharmacistAttackWindupUntil = state.worldTime +
        windupMin + Math.random() * (windupMax - windupMin);
    }
    if (state.worldTime >= data.pharmacistAttackWindupUntil){
      data.pharmacistAttackWindupUntil = null;
      const invisibilityReady = state.bossActive && bossPhase >= 3 &&
        state.worldTime >= data.invisibilitySprayReadyAt &&
        Math.random() < PHARMACIST_INVISIBILITY_CHANCE;
      const invisibilityTarget = invisibilityReady
        ? findPharmacistInvisibilityTarget(guard) : null;
      const bottleType = invisibilityTarget ? 'invisibility' : null;
      const bottleTarget = invisibilityTarget ||
        (targetRole === 'player' ? null : targetPosition);
      if (throwPharmacistBottle(guard, bottleType, bottleTarget, targetRole)){
        data.pharmacistHasAttacked = true;
        if (bottleType === 'invisibility'){
          data.invisibilitySprayReadyAt =
            state.worldTime + PHARMACIST_INVISIBILITY_COOLDOWN;
        }
        data.pharmacistCooldown = 4.5;
        data.pharmacistCooldownDuration = 4.5;
      } else {
        data.pharmacistCooldown = 0.35;
        data.pharmacistCooldownDuration = 0.35;
        if (data.flankUntil <= state.worldTime){
          data.flankDirection = Math.random() < 0.5 ? -1 : 1;
          data.flankUntil = state.worldTime + 0.9;
          data.nextFlankAt = data.flankUntil + 0.35 + Math.random() * 0.45;
        }
      }
    }
  } else {
    data.pharmacistAttackWindupUntil = null;
  }
}

function movePharmacistAtCombatRange(guard, dt, targetPosition){
  const data = guard.userData;
  const position = guard.group.position;
  const dx = targetPosition.x - position.x;
  const dz = targetPosition.z - position.z;
  const distance = Math.hypot(dx, dz);
  if (distance <= 0.01) return;

  const speedMultiplier = state.worldTime < (data.speedBoostUntil || 0)
    ? PHARMACIST_SPEED_MULTIPLIER : 1;
  const movementSpeedMultiplier = speedMultiplier * enemySlowMultiplier(data);
  const direction = distance > 4.0 ? 1 : distance < 2.6 ? -1 : 0;
  if (direction){
    const targetDistance = direction > 0 ? distance : 2;
    const targetX = direction > 0
      ? targetPosition.x : position.x - dx / distance * targetDistance;
    const targetZ = direction > 0
      ? targetPosition.z : position.z - dz / distance * targetDistance;
    moveWithObstacleAvoidance(
      position, targetX, targetZ,
      data.speed * movementSpeedMultiplier * dt,
      0.3, data.combatNavigation || (data.combatNavigation = {})
    );
  } else {
    if (data.flankUntil <= state.worldTime && data.nextFlankAt <= state.worldTime){
      data.flankDirection = Math.random() < 0.5 ? -1 : 1;
      data.flankUntil = state.worldTime + 0.7 + Math.random() * 0.45;
      data.nextFlankAt = data.flankUntil + 0.35 + Math.random() * 0.45;
    }
    if (data.flankUntil > state.worldTime){
      const sideX = -dz / distance * data.flankDirection;
      const sideZ = dx / distance * data.flankDirection;
      const step = data.speed * movementSpeedMultiplier * 1.2 * dt;
      const flankNavigation =
        data.flankNavigation || (data.flankNavigation = {});
      const moved = moveWithObstacleAvoidance(
        position,
        position.x + sideX * 2,
        position.z + sideZ * 2,
        step, 0.3, flankNavigation
      );
      if (!moved && flankNavigation.retryAt <= state.worldTime){
        data.flankDirection *= -1;
        data.flankNavigation = null;
      }
    }
  }
  guard.group.rotation.y = Math.atan2(dx, dz);
}

function movePharmacistAwayFromTarget(guard, dt, targetPosition){
  if (dt <= 0) return;
  const position = guard.group.position;
  let awayX = position.x - targetPosition.x;
  let awayZ = position.z - targetPosition.z;
  let distance = Math.hypot(awayX, awayZ);
  if (distance < 0.01){
    awayX = -Math.sin(guard.group.rotation.y);
    awayZ = -Math.cos(guard.group.rotation.y);
    distance = 1;
  }
  awayX /= distance;
  awayZ /= distance;

  const step = guard.userData.speed * PHARMACIST_SPEED_MULTIPLIER *
    enemySlowMultiplier(guard.userData) * dt;
  moveWithObstacleAvoidance(
    position, position.x + awayX * 2, position.z + awayZ * 2,
    step, 0.3, guard.userData.fleeNavigation ||
      (guard.userData.fleeNavigation = {})
  );
  guard.group.rotation.y = Math.atan2(awayX, awayZ);
}

/* 最近活保安的距离（供紧张值系统读取；无保安为 Infinity） */
let nearestGuardDist = Infinity;

function endByGuards(){
  if (state.ended) return;
  if (isPvpGameActive()){
    pvpEndGame('defeat', '你被考场保安击倒。');
    return;
  }
  if (tryBeginPersistentSegmentTreeDeathRewind()) return;
  captureBossReplayFrame(0, true);
  state.ended = true;
  renderBossStamina();
  hideAllPanels();
  for (const g of securityGuards){
    disposeHitCooldownOutline(g.group);
    disposePlayerFriendlyGuardTint(g);
    scene.remove(g.group);
  }
  securityGuards.length = 0;

  audio.beep(110, 0.5, 0.08, 'sawtooth');
  audio.beep(80, 0.7, 0.06, 'sawtooth');

  $('endTitle').textContent = '被 保 安 抓 走';
  $('endSub').textContent = '两名保安一左一右架住了你，你被拖出了考场。';
  showEnding(0, '你在考场上公然殴打监考老师，性质恶劣。\n' +
    '本次比赛成绩作废，并记入诚信档案。\n\n' +
    '遵守考场纪律，人人有责。\n下次别再打老师了。');
}

/* 保安抓住玩家：有血条就扣 1 格，没有血条直接结局。
   受击无敌改为玩家侧 1 秒：任何保安都能抓，但玩家 1 秒内只掉一格。
   返回 false 表示本局已经结束。 */
function handleGuardCatch(g, target = 'player'){
  if (target === PVP_OPPONENT_GUARD_TARGET){
    pvpDamageRemotePlayer(1);
    return true;
  }
  const now = state.worldTime;    /* 用世界时钟：慢放期间受击间隔同样被拉长 */
  if (state.hpVisible && state.hp > 0){
    if (playerInvulnerable(now)) return true;
    state.lastDamageAt = now;
    if (!damagePlayer(g, now)){
      endByGuards();
      return false;
    }
    return true;
  }
  endByGuards();
  return false;
}

/* =========================================================
   击杀里程碑 + 保安警告窗
   ---------------------------------------------------------
   - 击杀 10 / 20 / 50 / 100 解锁对应成就；
   - 从第 10 杀起，每次击杀有 GUARD_WARN_CHANCE 概率弹出保安队
     警告窗（3D 悬浮弹窗，必须交互消除）。文案按击杀数分四档，
     语气逐渐升级：口头提醒 → 正式警告 → 纪律处理 → 最后通牒；
   - 选项含"配合"与两条随机叛逆台词。配合：违抗计数清零；
     嘴硬：违抗计数 +1（直接推高紧张值，见 tension.js）并立刻
     叫来更多保安。
   ========================================================= */
const GUARD_WARN_MIN_KILLS = 10;   // 从第几杀开始可能弹窗
const GUARD_WARN_CHANCE    = 0.1; // 每次击杀的触发概率

const GUARD_WARN_LINES = [
  /* 档 0（10-19）：口头提醒 */
  [
    '同学，请停止攻击工作人员，配合我们维护考场秩序。',
    '保安同志正在赶来。请你放下拳头，我们可以当作什么都没发生。',
    '考场监控已全程记录。现在停手，还来得及。',
    '同学，打人不能加分。有话好好说，先放下手。'
  ],
  /* 档 1（20-49）：正式警告 */
  [
    '最后一次警告。继续袭击工作人员，我们将按考场纪律处理你。',
    '你的行为已构成扰乱考试秩序，我们有权取消你的成绩。',
    '考场秩序由我们负责，你的拳头不负责。立刻停手。',
    '再说一次：放下拳头。这是通知，不是请求。'
  ],
  /* 档 2（50-99）：纪律处理 */
  [
    '拒不配合者，我们有权取消成绩并禁赛三年。这是正式通知。',
    '你已经打倒了足够多的工作人员。收手，或者承担后果。',
    '考场外已经叫好了人。你要继续，我们就只能继续。',
    '《NOI 竞赛纪律》第三十一条：你现在每挥一拳，都在给自己记一笔。'
  ],
  /* 档 3（100+）：最后通牒 */
  [
    '现在立刻双手抱头蹲下，放弃抵抗，否则我们将动用物理。',
    '最后一次。抱头，蹲下，别逼我们把这考场拆了。',
    '你是考生，不是选手队。停下，或者我们让你停下。',
    '给你十秒。之后发生的事情，写在通报里会很难看。'
  ]
];

const GUARD_WARN_DEFY = ['那就试试', '我才不呢', '有本事来抓我啊',
                         '等我先把这题写完', '你们人多了不起？'];

/* 纯函数：按击杀数选警告档位（0=口头提醒 … 3=最后通牒） */
function guardWarnTier(kills){
  if (kills < 20)  return 0;
  if (kills < 50)  return 1;
  if (kills < 100) return 2;
  return 3;
}

/* 纯函数：本次是否触发警告窗 */
function guardWarnRoll(kills, rng){
  if (kills < GUARD_WARN_MIN_KILLS) return false;
  return rng() < GUARD_WARN_CHANCE;
}

function checkGuardKillMilestones(k){
  if (k >= 5)   unlockAch('guard_5');
  if (k >= 10)  unlockAch('guard10');
  if (k >= 20)  unlockAch('guard20');
  if (k >= 50)  unlockAch('guard50');
  if (k >= 100) unlockAch('guard100');
}

function maybeGuardWarning(){
  if (!guardWarningsEnabled) return;
  if (!guardWarnRoll(state.guardKills, Math.random)) return;

  /* 通报弹出：整个世界放慢到 0.1x（考试计时不受影响），
     选项落地后恢复原速 */
  beginSlowMo();

  const lines = GUARD_WARN_LINES[guardWarnTier(state.guardKills)];
  const line = lines[Math.floor(Math.random() * lines.length)];
  /* 两条不重复的叛逆台词 + 一个配合选项 */
  const pool = GUARD_WARN_DEFY.slice();
  const defyA = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
  const defyB = pool[Math.floor(Math.random() * pool.length)];

  slowMoDlg = openDialog({
    title: '\u26A0 保安队 · 第 ' + state.guardKills + ' 次通报',
    text: line,
    options: [
      {
        label: defyA,
        cb: dlg => defyGuardWarning(dlg)
      },
      {
        label: defyB,
        cb: dlg => defyGuardWarning(dlg)
      }
    ]
  });
}

/* 嘴硬的代价：违抗计数 +1（推高紧张值）+ 立刻叫来更多保安 */
function defyGuardWarning(dlg){
  endSlowMo();
  closeDialog(dlg);
  state.defiance = (state.defiance || 0) + 1;
  toast('对面沉默了两秒——然后更多脚步声涌了进来。', 2200, 'right');
  audio.beep(180, 0.25, 0.06, 'sawtooth');
  spawnTwoGuards();
}

/* =========================================================
   隐藏结局 · 一人军队（击倒 200 名保安并击败最终守卫）
   ========================================================= */
function endByTotalVictory(){
  if (state.ended) return;
  bossChallengeVictory = selectedBossChallengeMode !== 'custom';
  captureBossReplayFrame(0, true);
  state.ended = true;
  renderBossStamina();
  hideAllPanels();
  for (const g of securityGuards){
    disposeHitCooldownOutline(g.group);
    disposePlayerFriendlyGuardTint(g);
    scene.remove(g.group);
  }
  securityGuards.length = 0;
  unlockAch('army');

  $('endTitle').classList.add('hidden');
  $('endSub').classList.add('hidden');
  showEnding(state.totalScore, [
    '梦醒了。所有的经历，忽然变得虚无缥缈。',
    '梦里干了什么事情，已经完全不重要了。',
    '梦魇统领早已消失不见，但它的声音却永远留在了你的脑海中。',
    '无论是仍在为明年的 NOIP 奋斗，还是已经与过去的 OI 生活不舍地告别，',
    '在人生道路上，坚持下去吧，你终将迎来你的辉煌。'
  ].join('\n'));
  clearSave();
}

function hideAllPanels(){
  /* 3D 悬浮弹窗也要收场（弹窗不再是 DOM，无法用 classList 隐藏） */
  dismissDialogs();
  cleanupFinalBoss();
  ['hud', 'pauseMenu', 'codeUI', 'paperUI', 'corridorUI',
   'bathroomUI', 'npcComputerUI', 'minimapWrap', 'bossHud']
    .forEach(id => { const e = $(id); if (e) e.classList.add('hidden'); });
  crosshair.classList.add('hidden');
  promptEl.classList.add('hidden');
}
