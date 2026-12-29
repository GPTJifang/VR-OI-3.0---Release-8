'use strict';
/* =========================================================
   main —— 事件绑定 / 主循环 / 初始化入口
   （自 index.html 内联脚本拆出）
   ========================================================= */
/* =========================================================
   事件绑定
   ========================================================= */
let autoClickInterval = null;
let autoClickMouseHeld = false;
let autoClickDidAttack = false;
const SHIFT_TAP_THRESHOLD_MS = 200;
const SHIFT_CODES = new Set(['ShiftLeft', 'ShiftRight']);
const DREAM_MOVEMENT_KEYS = {
  KeyW: 'w', ArrowUp: 'w',
  KeyA: 'a', ArrowLeft: 'a',
  KeyS: 's', ArrowDown: 's',
  KeyD: 'd', ArrowRight: 'd'
};
const heldShiftCodes = new Set();
let shiftHoldStartedAt = null;
const RESTART_CHALLENGE_MODE_KEY = 'oiRestartChallengeMode';

// Keep this obfuscation aligned with checker.cpp; it is not a security boundary.
function challengeKeySecret(){
  const encoded = [
    255, 133, 148, 244, 248, 236, 27, 87, 117, 111, 122, 84, 71, 112, 102, 104,
    214, 216, 236, 244, 175, 214, 142, 182, 179, 186, 81, 77, 55, 36, 83, 93,
    79, 122, 37, 204, 218, 222, 190, 253, 211, 143, 139, 172, 180, 67, 6, 10,
    124, 114, 9, 17, 73, 119, 36, 204, 213, 213, 254, 168, 210, 196, 160, 252,
    187, 82, 68, 61, 51, 123, 22
  ];
  const chars = new Array(encoded.length);
  for (let index = 0; index < encoded.length; index++){
    const position = encoded.length - index - 1;
    const mask = ((position * 13 + 0x37) ^ 0x5b) & 0xff;
    chars[position] = String.fromCharCode(encoded[index] ^ mask);
  }
  return chars.join('');
}

function challengeKeyHash(input, secret){
  const mask = (1n << 64n) - 1n;
  const multiplier = 0xc6a4a7935bd1e995n;
  const bytes = new TextEncoder().encode(input + secret);
  let hash = (0xc70f6907n ^ (BigInt(bytes.length) * multiplier)) & mask;
  let offset = 0;

  while (bytes.length - offset >= 8){
    let value = 0n;
    for (let index = 0; index < 8; index++){
      value |= BigInt(bytes[offset + index]) << BigInt(index * 8);
    }
    value = (value * multiplier) & mask;
    value ^= value >> 47n;
    value = (value * multiplier) & mask;
    hash ^= value;
    hash = (hash * multiplier) & mask;
    offset += 8;
  }

  for (let index = 0; index < bytes.length - offset; index++){
    hash ^= BigInt(bytes[offset + index]) << BigInt(index * 8);
  }
  if (offset < bytes.length) hash = (hash * multiplier) & mask;
  hash ^= hash >> 47n;
  hash = (hash * multiplier) & mask;
  hash ^= hash >> 47n;

  for (const character of secret){
    hash ^= ((hash << 7n) | (hash >> 57n)) & mask;
    hash = (hash + BigInt(character.charCodeAt(0))) & mask;
  }
  return hash.toString(16).padStart(16, '0');
}

function createChallengeKey(score, difficulty){
  if (!Number.isInteger(score) || score < 1 || score >= 14401 ||
      !Number.isInteger(difficulty) || difficulty < 0 || difficulty > 4){
    throw new Error('挑战用时或难度无效。');
  }

  const version = 'v3.0.0';
  const secret = challengeKeySecret();
  const hash = challengeKeyHash(
    `${score}_diff_${difficulty}_ver_${version}`,
    secret
  );
  const chars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let timeCode = '';
  let timestamp = BigInt(Math.floor(Date.now() / 1000));
  do {
    timeCode = chars[Number(timestamp % 62n)] + timeCode;
    timestamp /= 62n;
  } while (timestamp > 0n);
  timeCode = timeCode.padStart(8, chars[0]).slice(-8);

  const randomChars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const random = length => {
    const bytes = crypto.getRandomValues(new Uint8Array(length));
    return Array.from(bytes, value =>
      randomChars[value % randomChars.length]
    ).join('');
  };
  return `${version}#${hash}$${random(4)}${timeCode}${random(4)}`;
}

function rememberRestartChallengeMode(){
  try {
    sessionStorage.setItem(RESTART_CHALLENGE_MODE_KEY, selectedBossChallengeMode);
  } catch (error) {
    console.warn('Could not remember the selected challenge tab.', error);
  }
}

function takeRestartChallengeMode(){
  try {
    const mode = sessionStorage.getItem(RESTART_CHALLENGE_MODE_KEY);
    if (mode !== null) sessionStorage.removeItem(RESTART_CHALLENGE_MODE_KEY);
    if (mode === 'custom' ||
        Object.prototype.hasOwnProperty.call(BOSS_CHALLENGE_PRESETS, mode)){
      return mode;
    }
  } catch (error) {
    console.warn('Could not restore the selected challenge tab.', error);
  }
  return null;
}

function isShiftSprintActive(){
  return shiftHoldStartedAt !== null &&
    performance.now() - shiftHoldStartedAt >= SHIFT_TAP_THRESHOLD_MS;
}

function restartAutoClickInterval(){
  if (autoClickInterval !== null){
    clearInterval(autoClickInterval);
    autoClickInterval = null;
  }
  if (!autoClickMouseHeld) return;
  autoClickInterval = setInterval(() => {
    if (!autoClickMouseHeld || !autoClickerEnabled || state.view !== 'world' ||
        !state.started || state.ended || state.frozen || hasDialog() || !actionSpace) return;
    doInteract('space');
    autoClickDidAttack = true;
  }, autoClickIntervalMs);
}

function stopAutoClicking(){
  autoClickMouseHeld = false;
  if (autoClickInterval !== null){
    clearInterval(autoClickInterval);
    autoClickInterval = null;
  }
}

function currentBossChallengeSettings(){
  return {
    initialHp,
    bossHealth: bossHealthSetting,
    bossStaminaMax,
    bossDifficulty,
    bossChallengeEnabled,
    autoClickerEnabled,
    startAtBossEnabled,
    bossEliteCountLimit,
    bossEliteMaxChancePercent
  };
}

function applyBossChallengeSettings(settings){
  setInitialHp(settings.initialHp);
  setBossHealth(settings.bossHealth);
  setBossStaminaMax(settings.bossStaminaMax);
  setBossDifficulty(settings.bossDifficulty);
  bossChallengeEnabled = settings.bossChallengeEnabled;
  autoClickerEnabled = settings.autoClickerEnabled;
  startAtBossEnabled = settings.startAtBossEnabled;
  bossEliteCountLimit = settings.bossEliteCountLimit;
  bossEliteMaxChancePercent = settings.bossEliteMaxChancePercent;
  if (!autoClickerEnabled) stopAutoClicking();
}

function applySelectedBossChallengePreset(){
  const preset = BOSS_CHALLENGE_PRESETS[selectedBossChallengeMode];
  if (!preset) return;
  applyBossChallengeSettings({
    ...preset,
    bossChallengeEnabled: true,
    autoClickerEnabled: false,
    startAtBossEnabled: true
  });
}

function selectBossChallengeMode(mode){
  if (mode !== 'custom' &&
      !Object.prototype.hasOwnProperty.call(BOSS_CHALLENGE_PRESETS, mode)) return;
  if (mode === selectedBossChallengeMode) return;
  if (selectedBossChallengeMode === 'custom'){
    customBossChallengeSettings =
      normalizeCustomBossChallengeSettings(currentBossChallengeSettings());
  }
  selectedBossChallengeMode = mode;
  if (mode === 'custom'){
    applyBossChallengeSettings(
      customBossChallengeSettings || currentBossChallengeSettings()
    );
  } else {
    applySelectedBossChallengePreset();
  }
  syncViewUI();
  saveViewSettings();
}

function shouldBlockCombatComputerClick(){
  return combatComputerClickGuardEnabled && !state.ended &&
    (state.bossActive || (state.teacherDown && !state.doorOpen));
}

function bindEvents(){
  initBossReplayControls();
  document.querySelectorAll('[data-boss-challenge-mode]').forEach(button => {
    button.addEventListener('click', () => {
      selectBossChallengeMode(button.dataset.bossChallengeMode);
    });
  });
  /* 左键交互；未锁定时点击画面重新捕获鼠标，不触发交互 */
  renderer.domElement.addEventListener('click', e => {
    if (autoClickDidAttack){
      autoClickDidAttack = false;
      return;
    }
    if (!state.started || state.ended || state.frozen) return;
    if (state.dreamWorldActive){
      if (state.dreamWorldDialogueActive) return;
      if (!interactDreamDoorAtPointer(e.clientX, e.clientY) && !pointerLocked){
        requestLock();
      }
      return;
    }
    if (actionE && actionE.dreamWorldEntry){
      if (clickingWhiteLight(e.clientX, e.clientY)) actionE.fn();
      return;
    }
    /* 弹窗存在期间左键不消除面板（只允许视线停留确认），
       避免点击造成状态中断而进度环仍残留的问题；此时点击仅用于
       在指针意外释放时重新捕获鼠标 */
    if (hasDialog()){ if (!pointerLocked) requestLock(); return; }
    /* 未锁定时：有可攻击目标就直接出拳（锁定失效也能打），
       否则重新捕获鼠标——避免误触其他交互 */
    if (!pointerLocked && !actionSpace){
      requestLock();
      return;
    }
    if (!actionSpace && state.bossActive &&
        actionE && actionE.paperWriting) return;
    /* 左键：准星指向可攻击目标时执行攻击，否则执行普通交互 */
    if (!actionSpace && actionE && actionE.computer &&
        shouldBlockCombatComputerClick()) return;
    doInteract(actionSpace ? 'space' : 'e');
  });
  document.addEventListener('auxclick', e => {
    if (e.button === 1) e.preventDefault();
  });
  document.addEventListener('mousedown', e => {
    if (e.button !== 1) return;
    e.preventDefault();
    if (state.view === 'world' && state.started && !state.ended &&
        !state.dreamWorldActive && !state.frozen && !hasDialog()){
      usePlayerPotion('activeSkill');
    }
  }, true);
  renderer.domElement.addEventListener('mousedown', e => {
    if (state.frozen || state.dreamWorldActive) return;
    if (e.button === 2){
      e.preventDefault();
      firePlayerCannon();
      return;
    }
    if (e.button !== 0 || !autoClickerEnabled) return;
    autoClickMouseHeld = true;
    autoClickDidAttack = false;
    restartAutoClickInterval();
  });
  renderer.domElement.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('mouseup', e => {
    if (e.button === 0){
      stopAutoClicking();
      setTimeout(() => { autoClickDidAttack = false; }, 0);
    }
  });
  renderer.domElement.addEventListener('pointercancel', stopAutoClicking);

  document.addEventListener('keydown', e => {
    if (state.frozen){
      e.preventDefault();
      return;
    }
    if (state.dreamWorldDialogueActive){
      if (e.code === 'Enter' || e.code === 'Escape'){
        skipDreamWorldDialogue();
      }
      e.preventDefault();
      return;
    }
    /* 走廊 */
    if (state.view === 'corridor'){
      if (e.code === 'KeyW' || e.code === 'ArrowUp'){
        state.keys['w'] = true; e.preventDefault();
      }
      return;
    }
    /* 洗手间 */
    if (state.view === 'bathroom'){
      if (e.code === 'KeyW'){ state.keys['w'] = true; e.preventDefault(); }
      if (e.code === 'Space'){ state.keys['space'] = true; e.preventDefault(); }
      const step = BATHROOM_STEPS[bathroomStepIdx];
      if (step && step.key === 'e' && e.code === 'KeyE'){
        finishBathroom(); e.preventDefault();
      }
      return;
    }
    /* NPC 电脑 */
    if (state.view === 'npcComputer'){
      if (e.code === 'Escape' || e.code === 'KeyE'){
        closeNPCComputer(); e.preventDefault();
      }
      return;
    }
    /* Esc 关闭面板 */
    if (e.code === 'Escape'){
      if (state.dreamWorldActive){
        e.preventDefault();
        return;
      }
      if (state.view === 'pause'){
        closePauseMenu(false);
        e.preventDefault();
        return;
      }
      if (state.view === 'code'){ closeCode(); return; }
      if (state.view === 'paper'){ closePaper(); return; }
      if (hasDialog()){ closeTeacherDialog(); return; }
      if (state.view === 'world' && state.started && !state.ended){
        if (isPvpGameActive()) return;
        /* 已锁定时交给 pointerlockchange 处理，避免一次 Esc 开两次面板 */
        if (!pointerLocked) openPauseMenu();
        return;
      }
      return;
    }
    if (state.view !== 'world') return;
    if (isBossCinematicActive()){
      e.preventDefault();
      return;
    }
    if (state.dreamWorldActive){
      if (SHIFT_CODES.has(e.code)){
        if (!e.repeat && !heldShiftCodes.has(e.code)){
          if (heldShiftCodes.size === 0) shiftHoldStartedAt = performance.now();
          heldShiftCodes.add(e.code);
          state.keys.shift = true;
        }
      } else {
        const dreamMovementKey = DREAM_MOVEMENT_KEYS[e.code];
        if (dreamMovementKey) state.keys[dreamMovementKey] = true;
      }
      e.preventDefault();
      return;
    }

    if (SHIFT_CODES.has(e.code)){
      if (!e.repeat && state.started && !state.ended && !hasDialog() &&
          !heldShiftCodes.has(e.code)){
        if (heldShiftCodes.size === 0) shiftHoldStartedAt = performance.now();
        heldShiftCodes.add(e.code);
        state.keys.shift = true;
      }
      e.preventDefault();
      return;
    }

    /* 数字键 1-9：直接选择弹窗上的第 n 个选项 */
    if (hasDialog() && /^Digit[1-9]$/.test(e.code)){
      selectDialogOption(Number(e.code.slice(5)) - 1);
      e.preventDefault();
      return;
    }
    if (!e.repeat && !hasDialog() &&
        (e.code === 'Enter' || e.code === 'NumpadEnter')){
      usePlayerPotion('activeSkill');
      e.preventDefault();
      return;
    }
    if (!e.repeat && e.code === 'Digit1'){
      usePlayerPotion('healing');
      e.preventDefault();
      return;
    }
    if (!e.repeat && e.code === 'Digit2'){
      usePlayerPotion('speed');
      e.preventDefault();
      return;
    }
    if (!e.repeat && e.code === 'Digit3'){
      usePlayerPotion('slow');
      e.preventDefault();
      return;
    }
    if (!e.repeat && e.code === 'Digit4'){
      usePlayerPotion('weakness');
      e.preventDefault();
      return;
    }
    if (!e.repeat && e.code === 'Digit5'){
      usePlayerPotion('invisibility');
      e.preventDefault();
      return;
    }
    if (!e.repeat && e.code === 'Digit6'){
      usePlayerPotion('activeSkill');
      e.preventDefault();
      return;
    }
    if (!e.repeat && e.code === 'KeyX' && researchBaseEnabled){
      usePlayerPotion('researchBase');
      e.preventDefault();
      return;
    }
    if (!e.repeat && e.code === 'KeyF'){
      cyclePlayerInventorySlot();
      e.preventDefault();
      return;
    }
    if (!e.repeat && e.code === 'KeyQ'){
      useSelectedPlayerInventoryItem();
      e.preventDefault();
      return;
    }
    if (!e.repeat && e.code === 'KeyZ'){
      usePlayerPaperAirplane();
      e.preventDefault();
      return;
    }

    const k = KEYMAP[e.code];
    if (k){
      state.keys[k] = true;
      if ('wasd'.includes(k)) e.preventDefault();
    }
    if (e.code === 'KeyE'){
      /* 弹窗优先：E 用来点按钮，不作用于场景 */
      if (hasDialog()) activateDialogButton();
      /* 与左键同优先级：可攻击则出拳，否则交互。
         这条路径不依赖指针锁定，锁定失效时也能打 */
      else doInteract(actionSpace ? 'space' : 'e');
    }
    if (e.code === 'KeyG'){
      if (!e.repeat) cyclePlayerInventorySlot();
      e.preventDefault();
      return;
    }
    if (e.code === 'KeyV'){ doInteract('f'); }
    if (e.code === 'Space'){
      if (!hasDialog()) tryJump();
      e.preventDefault();
      return;
    }
    if (e.code === 'KeyH') callTeacher();
  });

  document.addEventListener('keyup', e => {
    if (SHIFT_CODES.has(e.code) && heldShiftCodes.has(e.code)){
      heldShiftCodes.delete(e.code);
      if (heldShiftCodes.size === 0){
        const heldDuration = shiftHoldStartedAt === null
          ? Infinity : performance.now() - shiftHoldStartedAt;
        shiftHoldStartedAt = null;
        state.keys.shift = false;
        if (heldDuration < SHIFT_TAP_THRESHOLD_MS &&
            state.view === 'world' && state.started && !state.ended &&
            !state.frozen && !hasDialog() && !state.dreamWorldActive){
          performPlayerDash();
        }
      } else {
        state.keys.shift = true;
      }
      e.preventDefault();
      return;
    }
    if (state.view === 'corridor'){
      if (e.code === 'KeyW' || e.code === 'ArrowUp') state.keys['w'] = false;
      return;
    }
    if (state.view === 'bathroom'){
      if (e.code === 'KeyW') state.keys['w'] = false;
      if (e.code === 'Space') state.keys['space'] = false;
      return;
    }
    if (state.dreamWorldActive){
      const dreamMovementKey = DREAM_MOVEMENT_KEYS[e.code];
      if (dreamMovementKey){
        state.keys[dreamMovementKey] = false;
        return;
      }
    }
    const k = KEYMAP[e.code];
    if (k) state.keys[k] = false;
  });

  window.addEventListener('blur', () => {
    state.keys = {};
    heldShiftCodes.clear();
    shiftHoldStartedAt = null;
    stopAutoClicking();
    autoClickDidAttack = false;
  });

  /* ---------- 指针锁定 ---------- */
  document.addEventListener('pointerlockchange', () => {
    pointerLocked = document.pointerLockElement === lockElement();
    if (pointerLocked){
      lastLockAt = performance.now();
      dreamWorldPointerLockFailed = false;
    }
    /* 锁定被释放（通常是 Esc）：世界视图下打开设置面板 */
    else if (state.view === 'world' && state.started && !state.ended &&
        !state.dreamWorldActive && !isPvpGameActive()) openPauseMenu();
  });
  document.addEventListener('pointerlockerror', () => {
    if (state.dreamWorldActive){
      dreamWorldPointerLockFailed = true;
      return;
    }
    if (canLockView()) toast('鼠标锁定失败，点击画面重试。', 1600);
  });
  /* 鼠标位移 → 视角目标角，平滑由 applyLook 完成 */
  document.addEventListener('mousemove', e => {
    if (state.frozen || state.dreamWorldDialogueActive) return;
    if (pointerLocked){
      if (!LOOK_VIEWS.has(state.view)) return;
      /* 锁定瞬间浏览器可能补发一次巨大位移，忽略前 120ms 内的事件 */
      if (performance.now() - lastLockAt < 120) return;
      const mx = clamp(e.movementX || 0, -MAX_MOUSE_STEP, MAX_MOUSE_STEP);
      const my = clamp(e.movementY || 0, -MAX_MOUSE_STEP, MAX_MOUSE_STEP);
      yawTarget   -= mx * mouseSens * SENS_SCALE;   // 鼠标右移 → 向右转身
      pitchTarget -= my * mouseSens * SENS_SCALE;   // 鼠标下移 → 低头
      pitchTarget = clamp(pitchTarget, -1.35, 1.35);
      return;
    }
    /* 未锁定：记录鼠标 NDC，供弹窗按钮拾取（此时可用鼠标直接点选） */
    dlgMouseNdc.set((e.clientX / innerWidth) * 2 - 1,
                    -(e.clientY / innerHeight) * 2 + 1);
  });

  /* resize 防抖：拖窗口时避免反复重建 drawing buffer */
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(innerWidth, innerHeight);
      resizePostFX();
      forceRedraw = true;
    }, 150);
  });

  /* 滑条 */
  function bindSlider(id, apply){
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', () => {
      apply(parseFloat(el.value));
      scheduleSaveViewSettings();
      syncViewUI();
    });
  }
  bindSlider('turnSliderStart',   v => mouseSens = sliderToSens(v));
  bindSlider('turnSlider',        v => mouseSens = sliderToSens(v));
  bindSlider('smoothSliderStart', v => smoothAmount = v / 100);
  bindSlider('smoothSlider',      v => smoothAmount = v / 100);
  bindSlider('timeSliderStart',   v => timeScale = v);
  bindSlider('timeSlider',        v => timeScale = v);
  bindSlider('volSliderStart',    v => audio.setVolume(v / 100));
  bindSlider('volSlider',         v => audio.setVolume(v / 100));
  const toastMaxPerSideSlider = $('toastMaxPerSideSliderStart');
  if (toastMaxPerSideSlider){
    toastMaxPerSideSlider.addEventListener('input', () => {
      setToastMaxPerSide(Number(toastMaxPerSideSlider.value));
      syncViewUI();
      scheduleSaveViewSettings();
    });
  }
  function setAutoClickInterval(value){
    autoClickIntervalMs = Math.round(clamp(value, 1, 100));
    restartAutoClickInterval();
    syncViewUI();
    scheduleSaveViewSettings();
  }
  ['autoClickIntervalStart', 'autoClickInterval'].forEach(id => {
    const el = $(id);
    if (el) el.addEventListener('input', () => setAutoClickInterval(parseFloat(el.value)));
  });
  ['autoClickIntervalNumberStart', 'autoClickIntervalNumber'].forEach(id => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('change', () => {
      setAutoClickInterval(Number(el.value) || autoClickIntervalMs);
    });
  });
  function applyInitialHp(value){
    setInitialHp(value);
    syncViewUI();
    scheduleSaveViewSettings();
  }
  ['initialHpSliderStart', 'initialHpSlider'].forEach(id => {
    const el = $(id);
    if (el) el.addEventListener('input', () => applyInitialHp(parseFloat(el.value)));
  });
  ['initialHpNumberStart', 'initialHpNumber'].forEach(id => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('change', () => {
      applyInitialHp(Number(el.value) || initialHp);
    });
  });
  function applyBossHealth(value){
    setBossHealth(value);
    syncViewUI();
    scheduleSaveViewSettings();
  }
  ['bossHealthSliderStart', 'bossHealthSlider'].forEach(id => {
    const el = $(id);
    if (el) el.addEventListener('input', () => applyBossHealth(parseFloat(el.value)));
  });
  ['bossHealthNumberStart', 'bossHealthNumber'].forEach(id => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('change', () => {
      applyBossHealth(Number(el.value) || bossHealthSetting);
    });
  });
  function applyBossStaminaMax(value){
    setBossStaminaMax(value);
    syncViewUI();
    scheduleSaveViewSettings();
  }
  ['bossStaminaSliderStart', 'bossStaminaSlider'].forEach(id => {
    const el = $(id);
    if (el) el.addEventListener('input', () => applyBossStaminaMax(parseFloat(el.value)));
  });
  ['bossStaminaNumberStart', 'bossStaminaNumber'].forEach(id => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('change', () => {
      applyBossStaminaMax(Number(el.value) || bossStaminaMax);
    });
  });
  ['bossEliteCountSliderStart', 'bossEliteCountSlider'].forEach(id => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', () => {
      bossEliteCountLimit = Math.round(clamp(
        Number(el.value), BOSS_ELITE_COUNT_MIN, BOSS_ELITE_COUNT_MAX
      ));
      syncViewUI();
      scheduleSaveViewSettings();
    });
  });
  ['bossEliteChanceSliderStart', 'bossEliteChanceSlider'].forEach(id => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', () => {
      bossEliteMaxChancePercent = clamp(
        Number(el.value), BOSS_ELITE_CHANCE_MIN, BOSS_ELITE_CHANCE_MAX
      );
      syncViewUI();
      scheduleSaveViewSettings();
    });
  });
  ['bossDifficultyStart', 'bossDifficulty'].forEach(id => {
    const el = $(id);
    if (el) el.addEventListener('change', () => {
      setBossDifficulty(el.value);
      syncViewUI();
      saveViewSettings();
    });
  });
  const activeSkillStart = $('activeSkillStart');
  if (activeSkillStart) activeSkillStart.addEventListener('change', () => {
    if (activeSkillStart.value === 'researchBase'){
      setResearchBaseEnabled(true);
    } else {
      setResearchBaseEnabled(false);
      setSelectedActiveSkill(activeSkillStart.value);
    }
    syncViewUI();
    saveViewSettings();
  });
  const researchBaseSkillStart = $('researchBaseSkillStart');
  if (researchBaseSkillStart) researchBaseSkillStart.addEventListener('change', () => {
    setSelectedActiveSkill(researchBaseSkillStart.value);
    syncViewUI();
    saveViewSettings();
  });
  const passiveSkillStart = $('passiveSkillStart');
  if (passiveSkillStart) passiveSkillStart.addEventListener('change', () => {
    setSelectedPassiveSkill(passiveSkillStart.value);
    syncViewUI();
    saveViewSettings();
  });

  /* 静音开关 */
  const mt = $('muteToggle');
  if (mt){
    mt.classList.toggle('on', !audio.muted);
    mt.onclick = () => {
      audio.setMuted(!audio.muted);
      mt.classList.toggle('on', !audio.muted);
      saveViewSettings();
    };
  }

  /* 镜头晃动开关（紧张态抖动，晕动症友好） */
  const st = $('shakeToggle');
  if (st){
    st.classList.toggle('on', shakeEnabled);
    st.onclick = () => {
      shakeEnabled = !shakeEnabled;
      st.classList.toggle('on', shakeEnabled);
      saveViewSettings();
    };
  }
  const st2 = $('shakeToggleStart');
  if (st2){
    st2.classList.toggle('on', shakeEnabled);
    st2.onclick = () => {
      shakeEnabled = !shakeEnabled;
      st2.classList.toggle('on', shakeEnabled);
      saveViewSettings();
    };
  }
  ['guardWarningsToggle', 'guardWarningsToggleStart'].forEach(id => {
    const el = $(id);
    if (!el) return;
    el.classList.toggle('on', guardWarningsEnabled);
    el.onclick = () => {
      guardWarningsEnabled = !guardWarningsEnabled;
      el.classList.toggle('on', guardWarningsEnabled);
      syncViewUI();
      saveViewSettings();
    };
  });
  [
    ['bossChallengeToggle', 'bossChallengeEnabled'],
    ['bossChallengeToggleStart', 'bossChallengeEnabled'],
    ['preBossEliteToggle', 'preBossEliteEnabled'],
    ['preBossEliteToggleStart', 'preBossEliteEnabled'],
    ['bossBlindPromptToggle', 'bossBlindPromptEnabled'],
    ['bossBlindPromptToggleStart', 'bossBlindPromptEnabled'],
    ['showFpsToggleStart', 'showFpsEnabled'],
    ['bossTerrainSkillToggle', 'bossTerrainSkillEnabled']
  ].forEach(([id, setting]) => {
    const el = $(id);
    if (!el) return;
    el.classList.toggle('on', setting === 'bossChallengeEnabled'
      ? bossChallengeEnabled : setting === 'preBossEliteEnabled'
        ? preBossEliteEnabled : setting === 'bossBlindPromptEnabled'
          ? bossBlindPromptEnabled : setting === 'showFpsEnabled'
            ? showFpsEnabled : bossTerrainSkillEnabled);
    el.onclick = () => {
      if (setting === 'bossChallengeEnabled'){
        bossChallengeEnabled = !bossChallengeEnabled;
      } else if (setting === 'preBossEliteEnabled'){
        preBossEliteEnabled = !preBossEliteEnabled;
      } else if (setting === 'bossBlindPromptEnabled'){
        bossBlindPromptEnabled = !bossBlindPromptEnabled;
      } else if (setting === 'showFpsEnabled'){
        showFpsEnabled = !showFpsEnabled;
      } else {
        bossTerrainSkillEnabled = !bossTerrainSkillEnabled;
        if (bossTerrainSkillEnabled){
          if (state.bossActive && bossPhase >= 2){
            bossTerrainIn = getBossPhaseConfig().terrainEvery;
          }
        } else {
          bossTerrainIn = Infinity;
          clearBossTerrainMotion();
        }
      }
      syncViewUI();
      saveViewSettings();
    };
  });
  const autoDisableHitEffectsToggle = $('autoDisableHitEffectsToggleStart');
  if (autoDisableHitEffectsToggle){
    autoDisableHitEffectsToggle.onclick = () => {
      autoDisableHitEffectsEnabled = !autoDisableHitEffectsEnabled;
      if (!autoDisableHitEffectsEnabled){
        lowFpsDuration = 0;
        stableFpsDuration = 0;
        setLowFpsHitEffectsDisabled(false);
      }
      syncViewUI();
      saveViewSettings();
    };
  }
  [
    ['teacherWarningToggle', 'teacherWarningDialogsEnabled'],
    ['teacherWarningToggleStart', 'teacherWarningDialogsEnabled'],
    ['finalVictoryPromptToggle', 'finalVictoryPromptEnabled'],
    ['finalVictoryPromptToggleStart', 'finalVictoryPromptEnabled']
  ].forEach(([id, setting]) => {
    const el = $(id);
    if (!el) return;
    el.classList.toggle('on', setting === 'teacherWarningDialogsEnabled'
      ? teacherWarningDialogsEnabled : finalVictoryPromptEnabled);
    el.onclick = () => {
      if (setting === 'teacherWarningDialogsEnabled'){
        teacherWarningDialogsEnabled = !teacherWarningDialogsEnabled;
      } else {
        finalVictoryPromptEnabled = !finalVictoryPromptEnabled;
      }
      syncViewUI();
      saveViewSettings();
    };
  });
  ['startAtBossToggle', 'startAtBossToggleStart'].forEach(id => {
    const el = $(id);
    if (!el) return;
    el.classList.toggle('on', startAtBossEnabled);
    el.onclick = () => {
      if (selectedBossChallengeMode !== 'custom') return;
      startAtBossEnabled = !startAtBossEnabled;
      syncViewUI();
      saveViewSettings();
    };
  });
  const combatComputerClickGuardToggle = $('combatComputerClickGuardToggleStart');
  if (combatComputerClickGuardToggle){
    combatComputerClickGuardToggle.onclick = () => {
      combatComputerClickGuardEnabled = !combatComputerClickGuardEnabled;
      syncViewUI();
      saveViewSettings();
    };
  }
  const autoJumpToggle = $('autoJumpToggleStart');
  if (autoJumpToggle){
    autoJumpToggle.classList.toggle('on', autoJumpEnabled);
    autoJumpToggle.onclick = () => {
      autoJumpEnabled = !autoJumpEnabled;
      syncViewUI();
      saveViewSettings();
    };
  }
  [
    ['eliteCooldownBarsToggleStart', 'eliteCooldownBarsEnabled'],
    ['eliteCooldownCountdownToggleStart', 'eliteCooldownCountdownEnabled']
  ].forEach(([id, setting]) => {
    const el = $(id);
    if (!el) return;
    el.onclick = () => {
      if (setting === 'eliteCooldownBarsEnabled'){
        eliteCooldownBarsEnabled = !eliteCooldownBarsEnabled;
      } else {
        eliteCooldownCountdownEnabled = !eliteCooldownCountdownEnabled;
      }
      syncViewUI();
      saveViewSettings();
    };
  });
  ['autoClickerToggle', 'autoClickerToggleStart'].forEach(id => {
    const el = $(id);
    if (!el) return;
    el.classList.toggle('on', autoClickerEnabled);
    el.onclick = () => {
      autoClickerEnabled = !autoClickerEnabled;
      el.classList.toggle('on', autoClickerEnabled);
      if (!autoClickerEnabled) stopAutoClicking();
      syncViewUI();
      saveViewSettings();
    };
  });
  ['motionBlurToggle', 'motionBlurToggleStart'].forEach(id => {
    const el = $(id);
    if (!el) return;
    el.classList.toggle('on', motionBlurEnabled);
    el.onclick = () => {
      setMotionBlurEnabled(!motionBlurEnabled);
      syncViewUI();
      saveViewSettings();
    };
  });

  /* 暂停菜单按钮 */
  $('btnResume').onclick = closePauseMenu;
  $('btnPauseEnd').onclick = () => {
    if (isPvpGameActive()){
      pvpSurrender();
      return;
    }
    if (confirm('确定要提前交卷离场吗？')){
      pauseMenu.classList.add('hidden');
      endContest(true);
    }
  };
  $('btnSave').onclick = () => { persistSave(); toast('进度已保存', 1200); };
  $('btnClearSave').onclick = () => { clearSave(); toast('存档已清除', 1200); };

  $('btnSettings').onclick = openPauseMenu;
  $('btnCloseNPCComp').onclick = closeNPCComputer;

  /* 代码编辑器 */
  codeArea.addEventListener('input', () => {
    saveCode();
    scheduleHighlight();
    if (Math.random() < 0.7) audio.key();
  });
  codeArea.addEventListener('keydown', e => {
    if (e.code === 'Tab'){
      e.preventDefault();
      const s = codeArea.selectionStart, en = codeArea.selectionEnd;
      codeArea.value = codeArea.value.substring(0, s) + '    ' +
                       codeArea.value.substring(en);
      codeArea.selectionStart = codeArea.selectionEnd = s + 4;
      saveCode();
      scheduleHighlight();
    }
    if (e.code !== 'Escape') e.stopPropagation();
  });
  codeArea.addEventListener('scroll', () => {
    codeHighlight.scrollTop = codeArea.scrollTop;
    codeHighlight.scrollLeft = codeArea.scrollLeft;
  });
  codeArea.addEventListener('keyup', e => {
    if (e.code !== 'Escape') e.stopPropagation();
  });
  codeArea.addEventListener('click', updateCursorInfo);
  codeArea.addEventListener('keyup', updateCursorInfo);

  function updateCursorInfo(){
    const v = codeArea.value.substring(0, codeArea.selectionStart);
    const lines = v.split('\n');
    $('cursorInfo').textContent =
      `Ln ${lines.length}, Col ${lines[lines.length - 1].length + 1}  ·  C++14  ·  g++ -O2`;
  }

  $('btnSubmit').onclick = submitCode;
  $('btnLeave').onclick = closeCode;
  $('btnReset').onclick = () => {
    const p = state.problems.find(x => x.id === state.curProb);
    if (confirm('确定要重置本题代码吗？')){
      codeArea.value = p.starter;
      state.code[state.curProb] = p.starter;
      scheduleHighlight();
    }
  };
  $('btnEnd').onclick = () => {
    if (state.ended) return;
    if (isPvpGameActive()){
      if (confirm('退出对局将判负，确定退出吗？')) pvpSurrender();
      return;
    }
    if (confirm('确定要提前交卷离场吗？')) endContest(true);
  };
  $('btnRestart').onclick = () => {
    rememberRestartChallengeMode();
    clearSave();
    location.reload();
  };
  const openLeaderboard = () => {
    window.open(
      'https://www.luogu.com.cn/problem/T865416',
      '_blank',
      'noopener,noreferrer'
    );
  };
  $('btnOpenLeaderboard').onclick = openLeaderboard;
  $('btnOpenLeaderboardEnding').onclick = openLeaderboard;
  $('btnCopyChallengeKey').onclick = async () => {
    if (!bossChallengeVictory) return;
    try {
      const preset = BOSS_CHALLENGE_PRESETS[selectedBossChallengeMode];
      if (!preset) throw new Error('当前挑战难度无效。');
      if (!navigator.clipboard || !navigator.clipboard.writeText){
        throw new Error('当前页面无法访问剪贴板，请在浏览器允许剪贴板后重试。');
      }
      const key = createChallengeKey(
        Math.floor(state.actualElapsed),
        preset.checkerDifficulty
      );
      await navigator.clipboard.writeText(key);
      toast('密钥已复制到剪贴板。密钥仅有180秒的有效期，请及时提交。', 4000);
    } catch (error) {
      toast(`复制密钥失败：${error.message}`, 4000);
    }
  };

  $('btnClearSaveStart').onclick = () => {
    if (confirm('确定要清空当前模式的存档吗？已保存的代码和进度都会丢失。')){
      clearSave();
      toast('存档已清除', 1500);
    }
  };

  $('btnStart').onclick = () => {
    applySelectedBossChallengePreset();
    audio.init();
    audio.setVolume(audio.volume);
    clearBossLastStand();
    bossLastStandUsed = false;
    $('start').classList.add('hidden');
    hud.classList.remove('hidden');
    minimapWrap.classList.remove('hidden');
    crosshair.classList.remove('hidden');
    state.started = true;
    resetBossStamina();
    renderBossStamina();
    state.startTime = performance.now();
    yawTarget = state.yaw; pitchTarget = state.pitch;
    clock.getDelta();
    toast('比赛开始！WASD 移动，鼠标转动视角，左键交互 / 攻击。', 2600);
    /* 点击按钮是用户手势，此时申请指针锁定成功率最高 */
    requestLock();
    /* 尝试恢复存档 */
    if (tryLoadSave()) toast('已恢复上次的答题进度。', 2200);
    if (startAtBossEnabled && bossChallengeEnabled){
      if (teacher){
        scene.remove(teacher.group);
        teacher = null;
      }
      state.teacherDown = true;
      state.teacherWarnActive = false;
      revealHp();
      startFinalBoss(true);
    }
  };
}

/* =========================================================
   主循环
   ========================================================= */
let lastInteractUpdate = 0;
let lastPlayerConsumablesRenderAt = -Infinity;
let lastPlayerStatusUpdateAt = -Infinity;
let fpsFrameCount = 0;
let fpsMeasurementStart = performance.now();
let lowFpsDuration = 0;
let stableFpsDuration = 0;
let forceRedraw = false;
let hitStop = 0;                // 命中顿帧剩余时间（出拳命中时置位）
let worldTimeScale = 1;         // 全局世界时间倍率（通报弹窗期间的子弹时间）
let slowMoDlg = null;           // 引发慢放的弹窗；它一消失就恢复原速
let worldAnimationTime = 0;

/* 世界时间步长：顿帧 × 全局慢放。比赛倒计时按 timeScale 推进，
   实际用时则只累计 realDt，二者都不受回溯影响。 */
function worldDtFor(realDt){
  const hs = hitStop > 0 ? 0.12 : 1;
  return realDt * hs * worldTimeScale;
}

function beginSlowMo(){
  worldTimeScale = 0.1;
}

function endSlowMo(){
  worldTimeScale = 1;
}

/* 这些视图下，3D 世界不可见（被全屏覆盖层盖住），可以跳过 render；
   其中 code/paper/corridor/bathroom/npcComputer 也跳过世界逻辑更新。 */
const VIEW_NO_RENDER = new Set([
  'code','paper','corridor','bathroom','npcComputer','ending','pause'
]);

const LOW_FPS_HIT_EFFECTS_THRESHOLD = 20;
const LOW_FPS_HIT_EFFECTS_TRIGGER_SECONDS = 5;
const LOW_FPS_HIT_EFFECTS_RECOVERY_THRESHOLD = 25;
const LOW_FPS_HIT_EFFECTS_RECOVERY_SECONDS = 5;

function setLowFpsHitEffectsDisabled(disabled){
  if (lowFpsHitEffectsDisabled === disabled) return;
  lowFpsHitEffectsDisabled = disabled;
  if (!disabled) return;

  clearAllBodyDebris();
  pvpClearRemoteHitFlash();
  for (const guard of securityGuards){
    disposeHitCooldownOutline(guard.group);
  }
  if (finalBoss) disposeHitCooldownOutline(finalBoss);
  for (const clone of bossClones){
    disposeHitCooldownOutline(clone);
  }
  clearBossDustEffect();
  if (redFlash) redFlash.style.opacity = '0';
}

function updatePlayerFps(){
  const now = performance.now();
  const tracking = state.started && !state.ended && state.view === 'world';
  if (!tracking || (!showFpsEnabled && !autoDisableHitEffectsEnabled)){
    fpsFrameCount = 0;
    fpsMeasurementStart = now;
    lowFpsDuration = 0;
    stableFpsDuration = 0;
    if (lowFpsHitEffectsDisabled) setLowFpsHitEffectsDisabled(false);
    if (showFpsEnabled && !tracking && $('playerFps')){
      $('playerFps').textContent = '帧率：-- FPS';
    }
    return;
  }
  fpsFrameCount++;
  const elapsed = now - fpsMeasurementStart;
  if (elapsed < 500) return;
  const fps = fpsFrameCount * 1000 / elapsed;
  if (autoDisableHitEffectsEnabled){
    if (lowFpsHitEffectsDisabled){
      stableFpsDuration = fps >= LOW_FPS_HIT_EFFECTS_RECOVERY_THRESHOLD
        ? stableFpsDuration + elapsed / 1000 : 0;
      if (stableFpsDuration >= LOW_FPS_HIT_EFFECTS_RECOVERY_SECONDS){
        setLowFpsHitEffectsDisabled(false);
        lowFpsDuration = 0;
        stableFpsDuration = 0;
      }
    } else {
      lowFpsDuration = fps < LOW_FPS_HIT_EFFECTS_THRESHOLD
        ? lowFpsDuration + elapsed / 1000 : 0;
      if (lowFpsDuration >= LOW_FPS_HIT_EFFECTS_TRIGGER_SECONDS){
        setLowFpsHitEffectsDisabled(true);
        lowFpsDuration = 0;
        stableFpsDuration = 0;
      }
    }
  } else {
    lowFpsDuration = 0;
    stableFpsDuration = 0;
  }
  const display = $('playerFps');
  if (showFpsEnabled && display){
    const status = lowFpsHitEffectsDisabled
      ? '（帧率过低，已自动关闭打击特效）' : '';
    display.textContent = `帧率：${Math.round(fps)} FPS${status}`;
  }
  fpsFrameCount = 0;
  fpsMeasurementStart = now;
}

function animate(){
  requestAnimationFrame(animate);
  const realDt = Math.min(clock.getDelta(), 0.1);
  updatePlayerFps();
  if (bossReplayPlaying){
    updateBossReplay(realDt);
    renderFrame(realDt);
    return;
  }

  if (state.started && !state.ended && !state.dreamWorldActive){
    state.elapsed += realDt * timeScale;
    if (state.view !== 'pause') state.actualElapsed += realDt;
    if (state.elapsed >= CONTEST_LEN) endContest(false);
  }
  if (persistentSegmentTreeRewindTransition){
    updatePersistentSegmentTreeRewindTransition(performance.now());
    renderFrame(realDt);
    return;
  }

  /* 命中顿帧：命中瞬间世界逻辑减速到 12%，相机/UI/计时不受影响 */
  if (hitStop > 0) hitStop -= realDt;
  /* 通报弹窗把世界放到 0.1x；弹窗消失（选项或 Esc）即恢复 */
  if (slowMoDlg && dialogs.indexOf(slowMoDlg) < 0){
    slowMoDlg = null;
    endSlowMo();
  }
  const pvpWhile1CastByMe = isPvpGameActive() &&
    pvpSession.while1CastByMe;
  const stoppedRealDt = pvpWhile1CastByMe
    ? 0 : Math.min(realDt, playerTimeStopRemaining);
  const playerTimeStopElapsed = pvpWhile1CastByMe
    ? Math.min(realDt, playerTimeStopRemaining) : stoppedRealDt;
  if (playerTimeStopElapsed > 0){
    playerTimeStopRemaining = Math.max(
      0, playerTimeStopRemaining - playerTimeStopElapsed
    );
    if (playerTimeStopRemaining === 0){
      pvpSession.while1CastByMe = false;
      playerActiveSkillCooldownUntil =
        state.worldTime + playerActiveSkillCooldownDuration;
    }
  }
  if (playerRandRemaining > 0){
    playerRandRemaining = Math.max(0, playerRandRemaining - realDt);
    if (playerRandRemaining === 0){
      playerActiveSkillCooldownUntil =
        state.worldTime + playerActiveSkillCooldownDuration;
    }
  }
  if (playerO3Remaining > 0){
    playerO3Remaining = Math.max(0, playerO3Remaining - realDt);
    if (playerO3Remaining === 0){
      playerActiveSkillCooldownUntil =
        state.worldTime + playerActiveSkillCooldownDuration;
      bossStamina = bossStaminaMax;
      bossStaminaRegenDelay = 0;
      bossStaminaExhausted = false;
      renderBossStamina();
    }
    playerActiveSkillHudStatus = '';
  }
  const timeStopWorldDt = worldDtFor(stoppedRealDt);
  if (stoppedRealDt > 0){
    advanceBossTimersDuringPlayerTimeStop(stoppedRealDt);
  }
  if (timeStopWorldDt > 0){
    advancePlayerInvulnerabilityDuringTimeStop(timeStopWorldDt);
    advancePlayerPotionEffectsDuringTimeStop(timeStopWorldDt);
  }
  const resumedWorldDt = worldDtFor(realDt - stoppedRealDt);
  const worldDt = timeStopWorldDt + resumedWorldDt;
  const worldUpdateDt = resumedWorldDt;
  const worldT = worldAnimationTime;
  worldAnimationTime += worldUpdateDt;
  /* 世界时钟与世界实体在时停期间暂停；比赛计时和玩家仍可行动。 */
  if (!state.dreamWorldActive) state.worldTime += worldUpdateDt;
  updatePassiveSkillCooldown(worldUpdateDt);
  updatePersistentSegmentTreeHistory(worldUpdateDt);
  const playerStatusNow = performance.now();
  const updatePlayerStatus =
    playerStatusNow - lastPlayerStatusUpdateAt >= 100;
  if (updatePlayerStatus){
    lastPlayerStatusUpdateAt = playerStatusNow;
    updatePlayerActiveSkillHud();
    updatePlayerInvulnerabilityIndicator();
  }

  const inWorld = state.view === 'world';

  if (inWorld && state.started && !state.ended && !state.frozen &&
      !isBossCinematicActive()){
    applyLook(realDt);
    if (state.dreamWorldActive) updateDreamWorld(realDt);
    else updatePlayer(worldDt);  /* 移动也吃慢放：通报期间世界真的变慢 */
  }

  /* 3D 悬浮弹窗：惯性追随 + 相切朝向 + 按钮拾取 */
  if (dialogs.length) updateDialogs(realDt);
  /* 爆散碎块的物理积分（顿帧同样生效，打出凝滞感） */
  if (debrisList.length) updateDebris(worldUpdateDt);
  /* 3D 准星：旋转 / 缩放 / 变色 / 停留进度环 */
  updateReticle(realDt);

  if (state.view === 'corridor') updateCorridor(realDt);
  if (state.view === 'bathroom') updateBathroom(realDt);
  /* 终局：开门动画与白光投射的推进 */
  if (state.doorOpen) updateDoorLight(worldUpdateDt);

  /* 世界逻辑：只在世界视图下运行，避免在 IDE / 草稿纸里空跑 NPC 与 AI */
  if (inWorld && !state.dreamWorldActive){
    if (worldUpdateDt > 0 && !isBossCinematicActive() &&
        !isPvpGameActive()){
      updateNPCs(worldUpdateDt, worldT);
    }
    if (worldUpdateDt > 0 && !isBossCinematicActive()){
      updatePlayerPaperAirplanes(worldUpdateDt);
      if (state.started && !state.ended && state.bossActive){
        updatePlayerPaperAirplanePickups(worldUpdateDt);
      }
    }

    /* 老师 AI */
    if (teacher && !state.frozen && worldUpdateDt > 0 &&
        !isBossCinematicActive()){
      const tm = teacher.userData;
      const pos = teacher.group.position;

      if (tm.mode === 'patrol'){
        const theta = worldT * 0.15;
        const a = 6.5, b = 5.5, n = 0.7;
        const c1 = Math.cos(theta), s1 = Math.sin(theta);
        const c2 = Math.cos(theta + 0.02), s2 = Math.sin(theta + 0.02);
        const x1 = a * Math.sign(c1) * Math.pow(Math.abs(c1), n);
        const z1 = b * Math.sign(s1) * Math.pow(Math.abs(s1), n);
        const x2 = a * Math.sign(c2) * Math.pow(Math.abs(c2), n);
        const z2 = b * Math.sign(s2) * Math.pow(Math.abs(s2), n);
        pos.x = x1;
        pos.z = z1;
        teacher.group.rotation.y = Math.atan2(x2 - x1, z2 - z1);
        pos.y = Math.abs(Math.sin(worldT * 4)) * 0.008;
      } else if (tm.mode === 'approach'){
        const dx = state.pos.x - pos.x;
        const dz = state.pos.z - pos.z;
        const d = Math.hypot(dx, dz);
        if (d < 1.4){
          tm.mode = 'warn';
          teacher.group.rotation.y = Math.atan2(dx, dz);
          showTeacherWarning();
        } else {
          const sp = 3.2 * worldUpdateDt;
          const nx = pos.x + (dx / d) * sp;
          const nz = pos.z + (dz / d) * sp;
          if (!collides(nx, pos.z, 0.3)) pos.x = nx;
          if (!collides(pos.x, nz, 0.3)) pos.z = nz;
          teacher.group.rotation.y = Math.atan2(dx, dz);
        }
      } else if (tm.mode === 'warn'){
        const dx = state.pos.x - pos.x;
        const dz = state.pos.z - pos.z;
        teacher.group.rotation.y = Math.atan2(dx, dz);
      } else if (tm.mode === 'returning'){
        const theta = worldT * 0.15;
        const a = 6.5, b = 5.5, n = 0.7;
        const c = Math.cos(theta), s = Math.sin(theta);
        const targetX = a * Math.sign(c) * Math.pow(Math.abs(c), n);
        const targetZ = b * Math.sign(s) * Math.pow(Math.abs(s), n);
        const dx = targetX - pos.x;
        const dz = targetZ - pos.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.3) tm.mode = 'patrol';
        else {
          const sp = 3.0 * worldUpdateDt;
          pos.x += (dx / d) * sp; pos.z += (dz / d) * sp;
          teacher.group.rotation.y = Math.atan2(dx, dz);
        }
      }
    }

    /* 保安 */
    if (worldUpdateDt > 0 || isBossDeathAnimationActive()){
      updateFinalBoss(worldUpdateDt, worldT, realDt);
      updatePvpAmbientBossSkillCycle(worldUpdateDt, worldT);
      if (!isBossCinematicActive()){
        updateBossTerrainRestore(worldUpdateDt);
        if (isPvpGuest()){
          updatePlayerBlackHole(worldUpdateDt);
          updateBossCannonProjectiles(worldUpdateDt, true);
          updateReplicatedGuardProjectiles(worldUpdateDt);
        } else {
          updateGuards(worldUpdateDt, worldT);
        }
      }
    }
    captureBossReplayFrame(realDt);

    /* 紧张值：随击倒数与贴身程度上升，坐定可回落 */
    if (!isPvpGameActive()){
      updateTension(
        worldUpdateDt, state.guardKills, nearestGuardDist, lastMoveSpeed
      );
    }

    /* 走动警告检测 */
    if (state.started && !state.ended && !state.frozen
        && !state.bathroomApproved && !state.teacherWarnActive && teacher
        && teacher.userData.mode === 'patrol'
        && securityGuards.length === 0){
      const dx = state.pos.x - 0;
      const dz = state.pos.z - (-3);
      const distFromSeat = Math.hypot(dx, dz);
      if (distFromSeat > 3.5){
        state.wanderTimer += worldUpdateDt;
        if (state.wanderTimer > 2.0) triggerTeacherWarning();
      } else {
        state.wanderTimer = 0;
      }
    }
    /* 离开座位 5 次 → 触发时间锁定 */
    if (state.started && !state.ended && !state.wanderPenaltyApplied
      && state.wanderCount >= 5){
      applyWanderPenalty();
    }

    /* 交互提示：只在必要时刷新（每 80ms） */
    const now = performance.now();
    if (now - lastInteractUpdate > 80){
      lastInteractUpdate = now;
      updateInteract();
    }
  }
  if (isPvpGuest()) pvpUpdateReplicatedGuards(realDt);
  if (inWorld && state.dreamWorldActive){
    updateInteract();
  }

  /* HUD */
  if (state.started && !state.ended && !state.dreamWorldActive){
    if (!isPvpGameActive()){
      const remain = CONTEST_LEN - state.elapsed;
      const txt = fmtTime(remain);
      if (hudTimer.textContent !== txt){
        hudTimer.textContent = txt;
        const ideTime = $('ideTime');
        if (ideTime) ideTime.textContent = txt;
        hudTimer.classList.toggle('warn', remain < 1800);
      }
      const alive = aliveGuardCount();
      const key = `${state.totalScore}|${state.warnCount}|${alive}`;
      if (hudScore.dataset.key !== key){
        hudScore.dataset.key = key;
        const guardInfo = alive > 0
          ? `　<span style="color:#ff6b78;font-size:16px">\u26A0 保安 ${alive}</span>`
          : '';
        hudScore.innerHTML =
          `总分 <b>${state.totalScore}</b> / 400　` +
          `<span style="color:#5d6880;font-size:16px">警告 ${state.warnCount} 次</span>${guardInfo}`;
      }
      /* HUD 陪葬：计时器与小地图随紧张值进入红色警戒 */
      const tn = getTension();
      hudTimer.classList.toggle('tense', tn > 0.05);
      minimapWrap.classList.toggle('tense', tn > 0.05);
      drawMinimap();
    }
    const hudNow = performance.now();
    if (hudNow - lastPlayerConsumablesRenderAt >= 100){
      lastPlayerConsumablesRenderAt = hudNow;
      renderPlayerConsumables();
    }
  }

  if (!isPvpGuest() && updatePlayerStatus) updateHitCooldownOutlines();
  updatePersistentSegmentTreePlayerMaximums();

  /* 关键优化：IDE / 草稿纸 / 走廊等视图下跳过渲染 */
  if (!VIEW_NO_RENDER.has(state.view) || forceRedraw){
    updateBossPostDeathShake(realDt);
    renderFrame(realDt);
    forceRedraw = false;
  }
}

/* =========================================================
   初始化
   ========================================================= */
function init(){
  loadViewSettings();
  const restartChallengeMode = takeRestartChallengeMode();
  const savedBossChallengeMode = selectedBossChallengeMode;
  selectedBossChallengeMode = 'custom';
  if (savedBossChallengeMode !== 'custom' && customBossChallengeSettings){
    applyBossChallengeSettings(customBossChallengeSettings);
  }
  if (restartChallengeMode && restartChallengeMode !== 'custom'){
    selectedBossChallengeMode = restartChallengeMode;
    applySelectedBossChallengePreset();
  }
  syncViewUI();

  renderer = new THREE.WebGLRenderer({
    canvas: $('scene'),
    antialias: true,
    powerPreference: 'high-performance'
  });
  /* 限制高 DPI 屏幕的像素填充，减轻 GPU 压力。 */
  renderer.setPixelRatio(getRenderPixelRatio());
  renderer.setSize(innerWidth, innerHeight);
  if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x090b11);
  scene.fog = new THREE.FogExp2(0x090b11, 0.038);

  camera = new THREE.PerspectiveCamera(74, innerWidth / innerHeight, 0.05, 120);
  camera.rotation.order = 'YXZ';
  camera.position.set(0, 1.65, -1.72);

  scene.add(new THREE.AmbientLight(0xffffff, 0.42));
  scene.add(new THREE.HemisphereLight(0xc8d8ff, 0x232833, 0.5));

  state.problems = pickProblems();
  state.curProb = state.problems[0].id;
  state.npcProbId = state.problems[Math.floor(Math.random() * state.problems.length)].id;

  buildWorld();
  updateAllDeskScreens();
  initReticle();
  /* 氛围系统：仅启用动态模糊时创建后处理缓冲。 */
  if (motionBlurEnabled) initPostFX();
  initGuardLights();
  initTension();
  initHp();
  bindEvents();
  initPaperEvents();
  renderHudProbs();

  clock = new THREE.Clock();
  animate();
}

try {
  init();
} catch(e){
  console.error(e);
  const s = document.getElementById('start');
  if (s){
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;bottom:30px;left:50%;transform:translateX(-50%);' +
      'background:#3a1a1a;color:#f88;padding:12px 22px;border-radius:8px;z-index:999;font-size:13px';
    d.textContent = '初始化失败：' + e.message + '（按 F12 查看详情）';
    document.body.appendChild(d);
  }
}
