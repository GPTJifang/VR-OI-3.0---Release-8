'use strict';

const PVP_SIGNAL_VERSION = 1;
const PVP_ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' }
];
const PVP_PLAYER_PUNCH_RANGE = 1.9;
const PVP_PLAYER_PUNCH_ARC = 0.72;
const PVP_MESSAGE_MAX_LENGTH = 100000;
const PVP_STATE_INTERVAL_MS = 25;
const PVP_GUARD_SYNC_INTERVAL_MS = 100;
const PVP_STATE_BUFFER_LIMIT = 32768;
const PVP_DISCONNECT_GRACE_MS = 8000;
const PVP_SKILLS = new Set([
  'none', 'while1', 'rand', 'blackHole',
  'o3Optimization', 'eightToneChord', 'researchBase'
]);
const PVP_PASSIVE_SKILLS = new Set([
  'none', 'mysteryGreedy', 'simulationAnger', 'energyCrystal',
  'o2Optimization'
]);

const pvpSession = {
  role: '',
  pc: null,
  disconnectTimeout: null,
  channel: null,
  stateChannel: null,
  active: false,
  started: false,
  settings: null,
  localSkills: null,
  remoteSkills: null,
  remote: null,
  remoteActor: null,
  lastLocalAttackAt: 0,
  lastRemotePlayerAttackAt: 0,
  lastRemoteGuardAttackAt: 0,
  lastRemoteGuardHitAt: -Infinity,
  lastGuestCannonExplosionAt: -Infinity,
  lastGuestEightToneChordAt: -Infinity,
  receivedHitCount: 0,
  while1CastByMe: false,
  opponentTimeStopUntil: 0,
  frozenBeforeTimeStop: false,
  lastGuardSyncAt: 0,
  nextStateSequence: 0,
  pingPrefix: '',
  pingCounter: 0,
  pendingPings: new Map(),
  rttMs: null,
  nextPingAt: 0,
  nextGuardId: 1,
  nextLootId: 1,
  receivedLootIds: new Set(),
  nextRegularSpawnAt: 0,
  nextEliteRollAt: 0,
  resultShown: false
};

const pvpSettingClones = new Map();
const PVP_CREATE_SETTING_IDS = [
  'turnSliderStart', 'smoothSliderStart', 'shakeToggleStart',
  'motionBlurToggleStart', 'bossEliteCountSliderStart',
  'bossEliteChanceSliderStart', 'initialHpSliderStart',
  'bossStaminaSliderStart', 'activeSkillStart', 'researchBaseSkillRow',
  'passiveSkillStart'
];
const PVP_CONNECT_SETTING_IDS = [
  'turnSliderStart', 'smoothSliderStart', 'shakeToggleStart',
  'motionBlurToggleStart', 'activeSkillStart', 'researchBaseSkillRow',
  'passiveSkillStart'
];

function isPvpGameActive(){
  return pvpSession.active && state.started && !state.ended;
}

function isPvpGuest(){
  return isPvpGameActive() && pvpSession.role === 'guest';
}

function pvpStatusElement(){
  const mode = pvpSession.role ||
    ($('start') ? $('start').dataset.startMode : 'solo');
  return $(mode === 'connect' || mode === 'guest'
    ? 'pvpConnectStatus' : 'pvpCreateStatus');
}

function setPvpStatus(message, kind = ''){
  const status = pvpStatusElement();
  if (status){
    status.textContent = message;
    status.classList.toggle('error', kind === 'error');
    status.classList.toggle('success', kind === 'success');
  }
  const hudStatus = $('pvpConnectionStatus');
  if (hudStatus && pvpSession.active) hudStatus.textContent = message;
}

function setPvpStartMode(mode){
  if (!['solo', 'create', 'connect'].includes(mode)) return;
  $('start').dataset.startMode = mode;
  document.querySelectorAll('[data-start-mode-tab]').forEach(button => {
    button.setAttribute(
      'aria-selected',
      String(button.dataset.startModeTab === mode)
    );
  });
  $('pvpCreatePanel').classList.toggle('hidden', mode !== 'create');
  $('pvpConnectPanel').classList.toggle('hidden', mode !== 'connect');
  syncPvpSettingClones();
}

function settingControlValue(source, clone){
  if (source.classList.contains('toggle')){
    clone.classList.toggle('on', source.classList.contains('on'));
  } else if (clone.tagName === 'SELECT'){
    clone.value = source.value;
    if (clone.options[clone.selectedIndex] &&
        clone.options[clone.selectedIndex].disabled){
      clone.value = 'none';
    }
  } else {
    clone.value = source.value;
  }
}

function syncPvpSettingClones(){
  for (const [sourceId, clones] of pvpSettingClones){
    const sourceElement = $(sourceId);
    const sourceRow = sourceElement &&
      (sourceElement.classList.contains('setting-row')
        ? sourceElement : sourceElement.closest('.setting-row'));
    if (!sourceRow) continue;
    for (const cloneRow of clones){
      const sourceControls = sourceRow.matches('input,select,.toggle')
        ? [sourceRow] : Array.from(sourceRow.querySelectorAll('input,select,.toggle'));
      const cloneControls = cloneRow.matches('input,select,.toggle')
        ? [cloneRow] : Array.from(cloneRow.querySelectorAll('input,select,.toggle'));
      cloneControls.forEach((clone, index) => {
        const source = sourceControls[index];
        if (source) settingControlValue(source, clone);
      });
      const sourceValues = sourceRow.querySelectorAll('.val:not(input)');
      const cloneValues = cloneRow.querySelectorAll('.val:not(input)');
      cloneValues.forEach((clone, index) => {
        const source = sourceValues[index];
        if (source) clone.textContent = source.textContent;
      });
      cloneRow.classList.toggle('hidden', sourceRow.classList.contains('hidden'));
    }
  }
}

function clonePvpSettingRow(sourceId, targetId, suffix){
  const sourceElement = $(sourceId);
  const sourceRow = sourceElement &&
    (sourceElement.classList.contains('setting-row')
      ? sourceElement : sourceElement.closest('.setting-row'));
  const target = $(targetId);
  if (!sourceRow || !target) return;

  const clone = sourceRow.cloneNode(true);
  clone.classList.remove('challenge-locked');
  if (sourceId === 'activeSkillStart' ||
      sourceId === 'researchBaseSkillRow'){
    clone.querySelectorAll('option[value="persistentSegmentTree"]')
      .forEach(option => {
        option.disabled = true;
        option.textContent += '（多人模式不可用）';
      });
  }
  clone.querySelectorAll('input,select,.toggle').forEach(control => {
    if ('disabled' in control) control.disabled = false;
    control.removeAttribute('aria-disabled');
  });
  const idMap = new Map();
  if (clone.id){
    const oldId = clone.id;
    const newId = `${oldId}_${suffix}`;
    idMap.set(oldId, newId);
    clone.id = newId;
  }
  clone.querySelectorAll('[id]').forEach(element => {
    const oldId = element.id;
    const newId = `${oldId}_${suffix}`;
    idMap.set(oldId, newId);
    element.id = newId;
  });
  clone.querySelectorAll('label[for]').forEach(label => {
    const nextId = idMap.get(label.htmlFor);
    if (nextId) label.htmlFor = nextId;
  });

  const sourceControls = sourceRow.matches('input,select,.toggle')
    ? [sourceRow] : Array.from(sourceRow.querySelectorAll('input,select,.toggle'));
  const cloneControls = clone.matches('input,select,.toggle')
    ? [clone] : Array.from(clone.querySelectorAll('input,select,.toggle'));
  cloneControls.forEach((copy, index) => {
    const source = sourceControls[index];
    if (!source) return;
    settingControlValue(source, copy);
    if (source.classList.contains('toggle')){
      copy.addEventListener('click', () => {
        source.click();
        settingControlValue(source, copy);
        syncPvpSettingClones();
      });
      return;
    }
    if (source.type === 'number'){
      copy.addEventListener('input', () => {
        source.value = copy.value;
        if (copy.value === '' || !Number.isFinite(Number(copy.value))) return;
        const sourceSlider = sourceRow.querySelector('input[type="range"]');
        const cloneSlider = clone.querySelector('input[type="range"]');
        if (sourceSlider) sourceSlider.value = copy.value;
        if (cloneSlider) cloneSlider.value = copy.value;
      });
    }
    const eventName = source.tagName === 'SELECT' || source.type === 'number'
      ? 'change' : 'input';
    copy.addEventListener(eventName, () => {
      source.value = copy.value;
      source.dispatchEvent(new Event(eventName, { bubbles: true }));
      syncPvpSettingClones();
    });
  });

  if (sourceId === 'bossEliteCountSliderStart'){
    const label = clone.querySelector('label');
    if (label) label.textContent = '精英怪刷怪上限（每种）';
  } else if (sourceId === 'bossEliteChanceSliderStart'){
    const label = clone.querySelector('label');
    if (label) label.textContent = '精英怪刷新倍率上限';
  }

  target.appendChild(clone);
  if (!pvpSettingClones.has(sourceId)) pvpSettingClones.set(sourceId, []);
  pvpSettingClones.get(sourceId).push(clone);
}

function initializePvpSettings(){
  PVP_CREATE_SETTING_IDS.forEach(id =>
    clonePvpSettingRow(id, 'pvpCreateSettings', 'pvpCreate')
  );
  PVP_CONNECT_SETTING_IDS.forEach(id =>
    clonePvpSettingRow(id, 'pvpConnectSettings', 'pvpConnect')
  );

  const normalSpawnRate = $('pvpNormalSpawnRate');
  const normalSpawnRateValue = $('pvpNormalSpawnRateValue');
  if (normalSpawnRate && normalSpawnRateValue){
    const updateRateLabel = () => {
      normalSpawnRateValue.textContent = `${Number(normalSpawnRate.value)} 名/分钟`;
    };
    normalSpawnRate.addEventListener('input', updateRateLabel);
    updateRateLabel();
  }
}

function pvpReadLocalSkills(){
  const selectedSkill = researchBaseEnabled
    ? 'researchBase' : selectedActiveSkill;
  return {
    activeSkill: PVP_SKILLS.has(selectedSkill) ? selectedSkill : 'none',
    researchBaseSkill: PVP_SKILLS.has(selectedActiveSkill)
      ? selectedActiveSkill : 'none',
    passiveSkill: PVP_PASSIVE_SKILLS.has(selectedPassiveSkill)
      ? selectedPassiveSkill : 'none'
  };
}

function pvpReadHostSettings(){
  return {
    initialHp: Math.round(clamp(Number(initialHp), HP_MIN, HP_MAX)),
    staminaMax: Math.round(clamp(
      Number(bossStaminaMax), BOSS_STAMINA_MIN, BOSS_STAMINA_MAX
    )),
    eliteCountLimit: Math.round(clamp(
      Number(bossEliteCountLimit), BOSS_ELITE_COUNT_MIN, BOSS_ELITE_COUNT_MAX
    )),
    eliteChancePercent: clamp(
      Number(bossEliteMaxChancePercent),
      BOSS_ELITE_CHANCE_MIN,
      BOSS_ELITE_CHANCE_MAX
    ),
    normalGuardRate: clamp(Number($('pvpNormalSpawnRate').value), 0, 12)
  };
}

function pvpValidateSettings(settings){
  if (!settings || typeof settings !== 'object') {
    throw new Error('创建者设置缺失。');
  }
  const values = [
    settings.initialHp, settings.staminaMax, settings.eliteCountLimit,
    settings.eliteChancePercent, settings.normalGuardRate
  ];
  if (!values.every(Number.isFinite)){
    throw new Error('连接码中的房间设置无效。');
  }
  return {
    initialHp: Math.round(clamp(settings.initialHp, HP_MIN, HP_MAX)),
    staminaMax: Math.round(clamp(
      settings.staminaMax, BOSS_STAMINA_MIN, BOSS_STAMINA_MAX
    )),
    eliteCountLimit: Math.round(clamp(
      settings.eliteCountLimit, BOSS_ELITE_COUNT_MIN, BOSS_ELITE_COUNT_MAX
    )),
    eliteChancePercent: clamp(
      settings.eliteChancePercent,
      BOSS_ELITE_CHANCE_MIN,
      BOSS_ELITE_CHANCE_MAX
    ),
    normalGuardRate: clamp(settings.normalGuardRate, 0, 12)
  };
}

function pvpValidateSkills(skills){
  if (!skills || typeof skills !== 'object'){
    throw new Error('连接者技能配置无效。');
  }
  return {
    activeSkill: PVP_SKILLS.has(skills.activeSkill)
      ? skills.activeSkill : 'none',
    researchBaseSkill: PVP_SKILLS.has(skills.researchBaseSkill)
      ? skills.researchBaseSkill : 'none',
    passiveSkill: PVP_PASSIVE_SKILLS.has(skills.passiveSkill)
      ? skills.passiveSkill : 'none'
  };
}

function pvpApplySkills(skills){
  const safeSkills = pvpValidateSkills(skills);
  const active = safeSkills.activeSkill === 'researchBase'
    ? safeSkills.researchBaseSkill : safeSkills.activeSkill;
  const passive = active === 'o3Optimization' &&
    safeSkills.passiveSkill === 'o2Optimization'
    ? 'none' : safeSkills.passiveSkill;
  setResearchBaseEnabled(safeSkills.activeSkill === 'researchBase');
  setSelectedActiveSkill(active);
  setSelectedPassiveSkill(passive);
  syncViewUI();
}

function pvpEncodeSignal(description){
  const payload = JSON.stringify({
    version: PVP_SIGNAL_VERSION,
    type: description.type,
    sdp: description.sdp
  });
  const bytes = new TextEncoder().encode(payload);
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 0x8000){
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
}

function pvpDecodeSignal(value, expectedType){
  const code = String(value || '').trim();
  if (!code) throw new Error('请先粘贴连接码。');
  if (code.length > PVP_MESSAGE_MAX_LENGTH){
    throw new Error('连接码过长，请确认没有粘贴其他内容。');
  }
  let parsed;
  try {
    const binary = atob(code);
    const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
    parsed = JSON.parse(new TextDecoder().decode(bytes));
  } catch (error) {
    throw new Error(`连接码格式错误：${error.message}`);
  }
  if (!parsed || parsed.version !== PVP_SIGNAL_VERSION ||
      parsed.type !== expectedType || typeof parsed.sdp !== 'string' ||
      !parsed.sdp.includes('v=0')){
    throw new Error('连接码类型或版本不正确，请检查传输内容。');
  }
  return { type: parsed.type, sdp: parsed.sdp };
}

function pvpWaitForIceGathering(pc, timeoutMs = 25000){
  if (pc.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      pc.removeEventListener('icegatheringstatechange', onStateChange);
      reject(new Error('收集 ICE 网络连接信息超时，请检查网络后重试。'));
    }, timeoutMs);
    const onStateChange = () => {
      if (pc.iceGatheringState !== 'complete') return;
      clearTimeout(timeout);
      pc.removeEventListener('icegatheringstatechange', onStateChange);
      resolve();
    };
    pc.addEventListener('icegatheringstatechange', onStateChange);
  });
}

function pvpClosePendingConnection(){
  const channel = pvpSession.channel;
  const stateChannel = pvpSession.stateChannel;
  const pc = pvpSession.pc;
  clearTimeout(pvpSession.disconnectTimeout);
  pvpSession.disconnectTimeout = null;
  pvpSession.channel = null;
  pvpSession.stateChannel = null;
  pvpSession.pc = null;
  pvpSession.active = false;
  pvpSession.started = false;
  pvpSession.remote = null;
  pvpSession.localSkills = null;
  pvpSession.remoteSkills = null;
  pvpSession.while1CastByMe = false;
  pvpSession.opponentTimeStopUntil = 0;
  pvpSession.pendingPings.clear();
  pvpSession.rttMs = null;
  pvpRenderLatency();
  if (channel && channel.readyState !== 'closed') channel.close();
  if (stateChannel && stateChannel.readyState !== 'closed') stateChannel.close();
  if (pc && pc.connectionState !== 'closed') pc.close();
  if (pvpSession.remoteActor){
    pvpDisposeRemoteActor();
    pvpSession.remoteActor = null;
  }
}

function pvpSetConnectionState(){
  if (!pvpSession.pc) return;
  const stateName = pvpSession.pc.connectionState;
  if (stateName === 'connected'){
    clearTimeout(pvpSession.disconnectTimeout);
    pvpSession.disconnectTimeout = null;
    setPvpStatus('已连接，正在同步房间状态……', 'success');
  } else if (stateName === 'failed'){
    clearTimeout(pvpSession.disconnectTimeout);
    pvpSession.disconnectTimeout = null;
    if (pvpSession.active){
      pvpShowResult('连接中断', '与对手的 WebRTC 连接已断开。');
    } else {
      setPvpStatus(
        '公网直连失败。请检查网络和连接码；可重新生成连接码后再试。严格 NAT 或限制 UDP 的网络需要 TURN 中继。',
        'error'
      );
      pvpEnablePairingRetry();
    }
  } else if (stateName === 'disconnected'){
    if (pvpSession.active){
      setPvpStatus('连接暂时中断，正在尝试恢复……');
      clearTimeout(pvpSession.disconnectTimeout);
      pvpSession.disconnectTimeout = setTimeout(() => {
        pvpSession.disconnectTimeout = null;
        if (pvpSession.active && pvpSession.pc &&
            pvpSession.pc.connectionState === 'disconnected'){
          pvpShowResult('连接中断', '网络连接在恢复等待时间内未能恢复。');
        }
      }, PVP_DISCONNECT_GRACE_MS);
    } else {
      setPvpStatus('连接已断开，请重新配对。', 'error');
      pvpEnablePairingRetry();
    }
  } else if (stateName === 'closed'){
    clearTimeout(pvpSession.disconnectTimeout);
    pvpSession.disconnectTimeout = null;
    if (pvpSession.active){
      pvpShowResult('连接中断', '与对手的 WebRTC 连接已断开。');
    } else {
      setPvpStatus('连接已断开，请重新配对。', 'error');
      pvpEnablePairingRetry();
    }
  }
}

function pvpEnablePairingRetry(){
  if (pvpSession.role === 'host'){
    $('pvpCreateOffer').disabled = false;
  } else if (pvpSession.role === 'guest'){
    $('pvpCreateAnswer').disabled = false;
  }
  $('pvpAcceptAnswer').disabled = true;
}

async function pvpCopyTextarea(id, label){
  const field = $(id);
  if (!field.value){
    setPvpStatus(`${label}尚未生成。`, 'error');
    return;
  }
  try {
    if (!navigator.clipboard || !navigator.clipboard.writeText){
      throw new Error('浏览器没有提供剪贴板权限。');
    }
    await navigator.clipboard.writeText(field.value);
    setPvpStatus(`${label}已复制，可以发送给对方。`, 'success');
  } catch (error) {
    field.focus();
    field.select();
    setPvpStatus(`自动复制失败（${error.message}），已选中文本，请按 Ctrl+C。`, 'error');
  }
}

function pvpCreatePeerConnection(role){
  if (!window.RTCPeerConnection){
    throw new Error('当前浏览器不支持 WebRTC，无法创建 PVP 直连。');
  }
  const pc = new RTCPeerConnection({ iceServers: PVP_ICE_SERVERS });
  pvpSession.pc = pc;
  pvpSession.role = role;
  pc.addEventListener('connectionstatechange', pvpSetConnectionState);
  pc.addEventListener('iceconnectionstatechange', () => {
    if (pc.iceConnectionState === 'failed'){
      setPvpStatus(
        'ICE 公网直连失败。请检查网络/STUN 服务；严格 NAT 或限制 UDP 的网络需要 TURN 中继。',
        'error'
      );
    }
  });
  return pc;
}

function pvpAttachDataChannel(channel){
  pvpSession.channel = channel;
  channel.addEventListener('open', () => {
    setPvpStatus('数据通道已建立，正在加入房间……', 'success');
    if (pvpSession.role === 'guest'){
      pvpSession.localSkills = pvpReadLocalSkills();
      pvpSend({
        type: 'join-config',
        skills: pvpSession.localSkills
      });
    }
  });
  channel.addEventListener('close', () => {
    if (pvpSession.active){
      pvpShowResult('连接中断', '与对手的 WebRTC 连接已断开。');
    } else {
      setPvpStatus('数据通道已关闭，请重新配对。', 'error');
    }
  });
  channel.addEventListener('message', event => {
    if (typeof event.data !== 'string' ||
        event.data.length > PVP_MESSAGE_MAX_LENGTH){
      setPvpStatus('收到无效或过大的联机数据。', 'error');
      return;
    }
    let message;
    try {
      message = JSON.parse(event.data);
    } catch (error) {
      setPvpStatus(`收到无法解析的联机数据：${error.message}`, 'error');
      return;
    }
    try {
      pvpHandleMessage(message);
    } catch (error) {
      console.error('PVP message handling failed.', error);
      setPvpStatus(`联机数据处理失败：${error.message}`, 'error');
    }
  });
}

function pvpAttachStateChannel(channel){
  pvpSession.stateChannel = channel;
  channel.bufferedAmountLowThreshold = PVP_STATE_BUFFER_LIMIT / 2;
  channel.addEventListener('open', pvpRenderLatency);
  channel.addEventListener('close', () => {
    if (pvpSession.stateChannel === channel){
      pvpSession.stateChannel = null;
      pvpRenderLatency();
    }
  });
  channel.addEventListener('message', event => {
    if (typeof event.data !== 'string' ||
        event.data.length > PVP_MESSAGE_MAX_LENGTH){
      return;
    }
    let message;
    try {
      message = JSON.parse(event.data);
    } catch (error) {
      console.error('PVP realtime message parsing failed.', error);
      return;
    }
    if (!message || typeof message !== 'object') return;
    if (message.type === 'state'){
      pvpReceiveState(message);
    } else if (message.type === 'ping' &&
        typeof message.id === 'string' && message.id.length <= 64){
      pvpSendRealtime({ type: 'pong', id: message.id });
    } else if (message.type === 'pong' &&
        typeof message.id === 'string'){
      const sentAt = pvpSession.pendingPings.get(message.id);
      if (sentAt === undefined) return;
      pvpSession.pendingPings.delete(message.id);
      const sample = performance.now() - sentAt;
      pvpSession.rttMs = pvpSession.rttMs === null
        ? sample : pvpSession.rttMs * 0.65 + sample * 0.35;
      pvpRenderLatency();
    }
  });
}

function pvpSend(message){
  const channel = pvpSession.channel;
  if (!channel || channel.readyState !== 'open') return false;
  channel.send(JSON.stringify(message));
  return true;
}

function pvpSendRealtime(message){
  const channel = pvpSession.stateChannel;
  if (channel && channel.readyState === 'open'){
    if (channel.bufferedAmount > PVP_STATE_BUFFER_LIMIT) return false;
    channel.send(JSON.stringify(message));
    return true;
  }
  return pvpSend(message);
}

function pvpRenderLatency(){
  const element = $('pvpLatencyStatus');
  if (!element) return;
  const measured = Number.isFinite(pvpSession.rttMs);
  element.textContent = measured
    ? `往返延迟：${Math.round(pvpSession.rttMs)} ms`
    : '往返延迟：测量中';
  element.classList.toggle(
    'pvp-latency-high',
    measured && pvpSession.rttMs >= 200
  );
}

function pvpSendLatencyPing(now){
  if (!isPvpGameActive() || now < pvpSession.nextPingAt) return;
  pvpSession.nextPingAt = now + 1000;
  const id = `${pvpSession.pingPrefix}${++pvpSession.pingCounter}`;
  if (!pvpSendRealtime({ type: 'ping', id })) return;
  pvpSession.pendingPings.set(id, now);
  if (pvpSession.pendingPings.size > 8){
    pvpSession.pendingPings.delete(
      pvpSession.pendingPings.keys().next().value
    );
  }
}

async function pvpGenerateOffer(){
  const button = $('pvpCreateOffer');
  button.disabled = true;
  setPvpStatus('正在创建房间并收集 ICE 网络连接信息……');
  try {
    pvpClosePendingConnection();
    pvpSession.localSkills = pvpReadLocalSkills();
    pvpSession.settings = pvpReadHostSettings();
    const pc = pvpCreatePeerConnection('host');
    const channel = pc.createDataChannel('vr-oi-pvp', { ordered: true });
    const stateChannel = pc.createDataChannel('vr-oi-state', {
      ordered: false,
      maxRetransmits: 0
    });
    pvpAttachDataChannel(channel);
    pvpAttachStateChannel(stateChannel);
    await pc.setLocalDescription(await pc.createOffer());
    await pvpWaitForIceGathering(pc);
    $('pvpOfferCode').value = pvpEncodeSignal(pc.localDescription);
    $('pvpAcceptAnswer').disabled = false;
    setPvpStatus('创建码已生成。发给对方后，等待对方把回应码粘贴到下方。', 'success');
  } catch (error) {
    console.error('PVP offer creation failed.', error);
    setPvpStatus(`生成创建码失败：${error.message}`, 'error');
    button.disabled = false;
  }
}

async function pvpAcceptAnswer(){
  const button = $('pvpAcceptAnswer');
  button.disabled = true;
  try {
    if (!pvpSession.pc || pvpSession.role !== 'host'){
      throw new Error('请先生成创建码。');
    }
    pvpSession.settings = pvpReadHostSettings();
    pvpSession.localSkills = pvpReadLocalSkills();
    const answer = pvpDecodeSignal($('pvpHostAnswerCode').value, 'answer');
    await pvpSession.pc.setRemoteDescription(answer);
    setPvpStatus('回应码已接受，正在连接对方……');
  } catch (error) {
    console.error('PVP answer processing failed.', error);
    setPvpStatus(`连接失败：${error.message}`, 'error');
    button.disabled = false;
  }
}

async function pvpGenerateAnswer(){
  const button = $('pvpCreateAnswer');
  button.disabled = true;
  setPvpStatus('正在连接创建者并生成回应码……');
  try {
    pvpSession.localSkills = pvpReadLocalSkills();
    const offer = pvpDecodeSignal($('pvpConnectOfferCode').value, 'offer');
    pvpClosePendingConnection();
    pvpSession.localSkills = pvpReadLocalSkills();
    const pc = pvpCreatePeerConnection('guest');
    pc.addEventListener('datachannel', event => {
      if (event.channel.label === 'vr-oi-state'){
        pvpAttachStateChannel(event.channel);
      } else {
        pvpAttachDataChannel(event.channel);
      }
    });
    await pc.setRemoteDescription(offer);
    await pc.setLocalDescription(await pc.createAnswer());
    await pvpWaitForIceGathering(pc);
    $('pvpConnectAnswerCode').value = pvpEncodeSignal(pc.localDescription);
    setPvpStatus('回应码已生成。发回创建者，并等待创建者确认连接。', 'success');
  } catch (error) {
    console.error('PVP answer creation failed.', error);
    setPvpStatus(`生成回应码失败：${error.message}`, 'error');
    button.disabled = false;
  }
}

function pvpHandleMessage(message){
  if (!message || typeof message !== 'object' ||
      typeof message.type !== 'string'){
    throw new Error('消息结构无效。');
  }
  if (message.type === 'join-config'){
    if (pvpSession.role !== 'host' || pvpSession.started){
      throw new Error('房间已启动或当前不是创建者。');
    }
    pvpSession.remoteSkills = pvpValidateSkills(message.skills);
    const payload = {
      type: 'start',
      settings: pvpSession.settings,
      hostSkills: pvpSession.localSkills,
      guestSkills: pvpSession.remoteSkills
    };
    pvpStartGame(payload);
    pvpSend(payload);
    return;
  }
  if (message.type === 'start'){
    if (pvpSession.role !== 'guest' || pvpSession.started){
      throw new Error('收到意外的房间启动消息。');
    }
    pvpStartGame(message);
    return;
  }
  if (message.type === 'state'){
    pvpReceiveState(message);
    return;
  }
  if (message.type === 'attack'){
    pvpReceiveAttack();
    return;
  }
  if (message.type === 'time-stop'){
    pvpReceiveTimeStop(message);
    return;
  }
  if (message.type === 'eight-tone-chord'){
    if (pvpSession.role === 'host') pvpReceiveEightToneChord();
    return;
  }
  if (message.type === 'eight-tone-chord-result'){
    if (pvpSession.role === 'guest') pvpReceiveEightToneChordResult(message);
    return;
  }
  if (message.type === 'guard-attack'){
    if (pvpSession.role === 'host') pvpReceiveGuardAttack(message);
    return;
  }
  if (message.type === 'guard-attack-result'){
    if (pvpSession.role === 'guest') pvpReceiveGuardAttackResult(message);
    return;
  }
  if (message.type === 'cannon-explosion'){
    if (pvpSession.role === 'host') pvpReceiveCannonExplosion(message);
    return;
  }
  if (message.type === 'guard-projectile'){
    if (pvpSession.role === 'guest') pvpReceiveGuardProjectile(message);
    return;
  }
  if (message.type === 'guard-hit-effect'){
    if (pvpSession.role === 'guest') pvpReceiveGuardHitEffect(message);
    return;
  }
  if (message.type === 'guard-hit'){
    if (pvpSession.role === 'guest') pvpReceiveGuardHit(message);
    return;
  }
  if (message.type === 'guard-debris'){
    if (pvpSession.role === 'guest') pvpReceiveGuardDebris(message);
    return;
  }
  if (message.type === 'loot'){
    if (pvpSession.role === 'guest') pvpReceiveLoot(message);
    return;
  }
  if (message.type === 'loot-drop'){
    if (pvpSession.role === 'guest') pvpReceiveLootDrop(message);
    return;
  }
  if (message.type === 'loot-pickup'){
    if (pvpSession.role === 'host') pvpReceiveLootPickup(message);
    return;
  }
  if (message.type === 'loot-pickup-result'){
    if (pvpSession.role === 'guest') pvpReceiveLootPickupResult(message);
    return;
  }
  if (message.type === 'result'){
    const winner = message.winner === 'host' || message.winner === 'guest'
      ? message.winner : '';
    const won = winner === pvpSession.role;
    pvpShowResult(
      winner ? (won ? '胜利！' : '失败！') : '对局结束',
      won ? '对手已结束本局，你获得胜利。'
        : (typeof message.reason === 'string'
          ? message.reason : '对手已结束本局。'),
      winner ? (won ? 'victory' : 'defeat') : 'neutral'
    );
  }
}

function pvpReceiveLoot(message){
  if (!isPvpGameActive() || pvpSession.role !== 'guest') return;
  if (message.item === 'pharmacist-potion-expired' &&
      typeof message.id === 'string'){
    pvpRemovePharmacistPotionDrop(message.id);
    return;
  }
  if (message.item === 'shield'){
    const shieldLimit = Math.min(BOSS_SHIELD_MAX, state.hpMax);
    if (state.shields < shieldLimit){
      state.shields++;
      renderHp();
      toast('队伍击倒保安！获得 1 面银盾。', 2200);
    }
    return;
  }
  if (message.item === 'cannon-ammo' &&
      Number.isSafeInteger(message.amount) &&
      message.amount > 0 && message.amount <= 3){
    addPlayerCannonAmmo(message.amount);
    toast(`队伍获得 ${message.amount} 枚炮弹。`, 1800);
    return;
  }
  if (message.item === 'flagger-invulnerability' &&
      Number.isFinite(message.duration) && message.duration > 0){
    const duration = clamp(
      message.duration, 0, BOSS_FLAGGER_INVULNERABILITY_DURATION
    );
    state.flaggerInvulnerableUntil = Math.max(
      state.flaggerInvulnerableUntil || 0,
      state.worldTime + duration
    );
    renderHp();
    toast(`旗手奖励触发！获得 ${duration} 秒无敌。`, 2200);
    return;
  }
  if (message.item === 'pharmacist-potion' &&
      typeof message.id === 'string' &&
      Object.prototype.hasOwnProperty.call(
        PHARMACIST_POTION_COLORS, message.potionType
      )){
    pvpRemovePharmacistPotionDrop(message.id);
    if (pvpSession.receivedLootIds.has(message.id)) return;
    pvpSession.receivedLootIds.add(message.id);
    if (pvpSession.receivedLootIds.size > 128){
      pvpSession.receivedLootIds.delete(
        pvpSession.receivedLootIds.values().next().value
      );
    }
    addPlayerPotion(message.potionType);
  }
}

function pvpReceiveLootDrop(message){
  if (!isPvpGameActive() || pvpSession.role !== 'guest' ||
      typeof message.id !== 'string' ||
      !Number.isFinite(message.x) || !Number.isFinite(message.z) ||
      !Object.prototype.hasOwnProperty.call(
        PHARMACIST_POTION_COLORS, message.potionType
      ) || pharmacistPotions.some(potion => potion.pvpId === message.id)){
    return;
  }
  spawnPharmacistPotionDrop(
    { x: message.x, z: message.z },
    message.potionType,
    message.id
  );
}

function pvpReceiveLootPickup(message){
  if (!isPvpGameActive() || pvpSession.role !== 'host' ||
      typeof message.id !== 'string'){
    return;
  }
  const drop = pharmacistPotions.find(potion =>
    potion.pvpId === message.id
  );
  const remote = pvpSession.remote;
  if (!drop || drop.pvpPickedUp || !remote ||
      performance.now() - remote.updatedAt > 1200 ||
      Math.hypot(
        remote.x - drop.object.position.x,
        remote.z - drop.object.position.z
      ) > 1.5){
    pvpSend({
      type: 'loot-pickup-result',
      id: message.id,
      accepted: false
    });
    return;
  }
  drop.pvpPickedUp = true;
  addPlayerPotion(drop.type);
  pvpSend({
    type: 'loot',
    item: 'pharmacist-potion',
    id: drop.pvpId,
    potionType: drop.type
  });
  pvpRemovePharmacistPotionDrop(drop.pvpId);
}

function pvpReceiveLootPickupResult(message){
  if (!isPvpGameActive() || pvpSession.role !== 'guest' ||
      message.accepted !== false || typeof message.id !== 'string'){
    return;
  }
  const drop = pharmacistPotions.find(
    potion => potion.pvpId === message.id
  );
  if (!drop || !drop.pvpPending) return;
  drop.pvpPending = false;
  drop.pvpRetryAfter = performance.now() + 500;
  drop.object.visible = true;
  toast('药水位置同步中，请再次靠近拾取。', 1200);
}

function pvpStartGame(payload){
  const settings = pvpValidateSettings(payload.settings);
  const hostSkills = pvpValidateSkills(payload.hostSkills);
  const guestSkills = pvpValidateSkills(payload.guestSkills);
  pvpSession.settings = settings;
  pvpSession.remoteSkills = pvpSession.role === 'host'
    ? guestSkills : hostSkills;
  pvpSession.active = true;
  pvpSession.started = true;

  setInitialHp(settings.initialHp);
  setBossStaminaMax(settings.staminaMax);
  bossEliteCountLimit = settings.eliteCountLimit;
  bossEliteMaxChancePercent = settings.eliteChancePercent;
  bossChallengeEnabled = false;
  preBossEliteEnabled = true;
  guardWarningsEnabled = false;
  timeScale = 1;
  pvpApplySkills(pvpSession.role === 'host' ? hostSkills : guestSkills);

  if (teacher){
    scene.remove(teacher.group);
    teacher = null;
  }
  state.started = true;
  state.ended = false;
  state.frozen = false;
  state.view = 'world';
  state.teacherDown = true;
  state.teacherWarnActive = false;
  state.bathroomApproved = false;
  state.bossActive = false;
  state.doorOpen = false;
  state.dreamWorldActive = false;
  state.dreamWorldPending = false;
  state.elapsed = 0;
  state.actualElapsed = 0;
  state.worldTime = 0;
  state.guardsSpawned = 0;
  state.guardKills = 0;
  state.regularGuardKills = 0;
  state.eliteGuardKills = 0;
  state.hpMax = settings.initialHp;
  state.hp = settings.initialHp;
  state.hpVisible = true;
  state.shields = 0;
  bossShieldPityKills = 0;
  state.lastDamageAt = -999;
  state.keys = {};
  pvpSession.while1CastByMe = false;
  pvpSession.opponentTimeStopUntil = 0;
  pvpSession.frozenBeforeTimeStop = false;
  state.pos.set(pvpSession.role === 'host' ? -2.25 : 2.25, 1.65, 0.25);
  state.yaw = pvpSession.role === 'host' ? -Math.PI / 2 : Math.PI / 2;
  state.pitch = 0;
  camera.position.copy(state.pos);
  camera.rotation.set(state.pitch, state.yaw, 0, 'YXZ');
  yawTarget = state.yaw;
  pitchTarget = state.pitch;
  resetBossStamina();
  renderHp();

  if (securityGuards.length){
    for (const guard of securityGuards){
      disposeHitCooldownOutline(guard.group);
      scene.remove(guard.group);
    }
    securityGuards.length = 0;
  }
  clearPharmacistPotionDrops();
  startPvpAmbientBossSkillCycle();
  const now = performance.now();
  pvpSession.nextRegularSpawnAt = settings.normalGuardRate > 0
    ? now + 120000 / settings.normalGuardRate : Infinity;
  pvpSession.nextEliteRollAt = now + 1000;
  pvpSession.lastLocalAttackAt = 0;
  pvpSession.lastRemotePlayerAttackAt = 0;
  pvpSession.lastRemoteGuardAttackAt = 0;
  pvpSession.lastRemoteGuardHitAt = -Infinity;
  pvpSession.lastGuestCannonExplosionAt = -Infinity;
  pvpSession.lastGuestEightToneChordAt = -Infinity;
  pvpSession.receivedHitCount = 0;
  pvpSession.lastGuardSyncAt = 0;
  pvpSession.nextStateSequence = 0;
  pvpSession.pingPrefix = `${Math.random().toString(36).slice(2, 10)}-`;
  pvpSession.pingCounter = 0;
  pvpSession.pendingPings.clear();
  pvpSession.rttMs = null;
  pvpSession.nextPingAt = 0;
  pvpSession.nextLootId = 1;
  pvpSession.receivedLootIds.clear();
  pvpSession.resultShown = false;
  pvpRenderLatency();

  $('start').classList.add('hidden');
  $('hud').classList.remove('hidden');
  $('hudTimer').classList.add('hidden');
  $('hudScore').classList.add('hidden');
  $('hudProbs').classList.add('hidden');
  $('minimapWrap').classList.add('hidden');
  $('crosshair').classList.remove('hidden');
  $('pvpHud').classList.remove('hidden');
  $('pvpOpponentName').textContent =
    pvpSession.role === 'host' ? '连接者' : '创建者';
  $('pvpOpponentHealth').style.width = '100%';
  $('btnEnd').textContent = '退出对局';
  $('btnPauseEnd').textContent = '退出对局';
  pvpLockHostControlledPauseSettings();
  state.startTime = performance.now();
  audio.init();
  audio.setVolume(audio.volume);
  updatePlayerActiveSkillHud();
  renderPlayerConsumables();
  renderBossStamina();
  renderHp();
  pvpCreateRemoteActor();
  setPvpStatus('已进入默认考场。保安持续刷新，Boss 与分身技能会在没有实体的情况下持续释放。', 'success');
  toast('联机 PVP 开始！WASD 移动，左键出拳，Shift 疾跑。', 3200);
  requestLock();
  pvpSendLocalState(true);
}

function pvpCreateRemoteActor(){
  if (pvpSession.remoteActor) pvpDisposeRemoteActor();
  const shirtColor = pvpSession.role === 'host' ? 0x46a5ff : 0xff6381;
  pvpSession.remoteActor = buildPerson(0, 0, shirtColor, 0, 'stand');
  pvpSession.remoteActor.group.scale.set(0.94, 0.94, 0.94);
  pvpSession.remoteActor.hitFlashMeshes = [];
  pvpSession.remoteActor.group.traverse(object => {
    if (!object.isMesh) return;
    const originalMaterials = Array.isArray(object.material)
      ? object.material : [object.material];
    const flashMaterials = originalMaterials.map(material => {
      const flashMaterial = material.clone();
      if (flashMaterial.color) flashMaterial.color.setHex(0xff1717);
      if (flashMaterial.emissive){
        flashMaterial.emissive.setHex(0x9b0000);
        flashMaterial.emissiveIntensity = 1;
      }
      return flashMaterial;
    });
    pvpSession.remoteActor.hitFlashMeshes.push({
      mesh: object,
      originalMaterials: object.material,
      flashMaterials: Array.isArray(object.material)
        ? flashMaterials : flashMaterials[0]
    });
  });
  pvpSession.remote = {
    x: pvpSession.role === 'host' ? 2.25 : -2.25,
    y: 1.65,
    z: 0.25,
    yaw: pvpSession.role === 'host' ? Math.PI / 2 : -Math.PI / 2,
    pitch: 0,
    invisible: false,
    moveSpeed: 0,
    randRemaining: 0,
    o3Remaining: 0,
    blackHole: null,
    hp: pvpSession.settings.initialHp,
    hpMax: pvpSession.settings.initialHp,
    hitFlashId: 0,
    stateSequence: -1,
    updatedAt: performance.now()
  };
  pvpUpdateRemoteActor();
  pvpUpdateOpponentHud();
}

function pvpFlashRemoteActor(){
  const actor = pvpSession.remoteActor;
  if (!actor || lowFpsHitEffectsDisabled) return;
  clearTimeout(actor.hitFlashTimeout);
  for (const entry of actor.hitFlashMeshes){
    entry.mesh.material = entry.flashMaterials;
  }
  actor.hitFlashTimeout = setTimeout(() => {
    if (pvpSession.remoteActor !== actor) return;
    for (const entry of actor.hitFlashMeshes){
      entry.mesh.material = entry.originalMaterials;
    }
    actor.hitFlashTimeout = null;
  }, 220);
}

function pvpClearRemoteHitFlash(){
  const actor = pvpSession.remoteActor;
  if (!actor) return;
  clearTimeout(actor.hitFlashTimeout);
  for (const entry of actor.hitFlashMeshes || []){
    entry.mesh.material = entry.originalMaterials;
  }
  actor.hitFlashTimeout = null;
}

function pvpDisposeRemoteActor(){
  const actor = pvpSession.remoteActor;
  if (!actor) return;
  clearTimeout(actor.hitFlashTimeout);
  for (const entry of actor.hitFlashMeshes || []){
    entry.mesh.material = entry.originalMaterials;
    for (const material of Array.isArray(entry.flashMaterials)
      ? entry.flashMaterials : [entry.flashMaterials]){
      material.dispose();
    }
  }
  scene.remove(actor.group);
}

function pvpUpdateRemoteActor(){
  const remote = pvpSession.remote;
  const actor = pvpSession.remoteActor;
  if (!remote || !actor) return;
  const group = actor.group;
  group.position.x += (remote.x - group.position.x) * 0.82;
  group.position.y += (Math.max(0, remote.y - 1.65) - group.position.y) * 0.82;
  group.position.z += (remote.z - group.position.z) * 0.82;
  group.rotation.y = remote.yaw;
  actor.head.rotation.x = clamp(remote.pitch, -1.35, 1.35) * 0.35;
}

function pvpUpdateOpponentHud(){
  if (!pvpSession.remote) return;
  const health = $('pvpOpponentHealth');
  if (health){
    const ratio = pvpSession.remote.hpMax > 0
      ? clamp(pvpSession.remote.hp / pvpSession.remote.hpMax, 0, 1) : 0;
    health.style.width = `${ratio * 100}%`;
  }
}

function pvpGetRemoteGuardTargetPosition(){
  const remote = pvpSession.remote;
  if (!isPvpGameActive() || pvpSession.role !== 'host' || !remote ||
      remote.hp <= 0 || performance.now() - remote.updatedAt > 1200){
    return null;
  }
  return { x: remote.x, y: remote.y, z: remote.z };
}

function pvpDamageRemotePlayer(amount = 1){
  if (!Number.isSafeInteger(amount) || amount < 1 || amount > 4 ||
      !pvpGetRemoteGuardTargetPosition()){
    return false;
  }
  const now = performance.now();
  if (now - pvpSession.lastRemoteGuardHitAt < 300) return false;
  pvpSession.lastRemoteGuardHitAt = now;
  return pvpSend({ type: 'guard-hit', amount });
}

function pvpAssignGuardId(guard){
  if (!guard.userData.pvpId){
    guard.userData.pvpId = `g${pvpSession.nextGuardId++}`;
  }
  return guard.userData.pvpId;
}

function pvpPackGuard(
  guard,
  protectedByFlag = isGuardProtectedByBossFlag(guard)
){
  const data = guard.userData || {};
  return {
    id: pvpAssignGuardId(guard),
    x: guard.group.position.x,
    y: guard.group.position.y,
    z: guard.group.position.z,
    yaw: guard.group.rotation.y,
    alive: !!data.alive,
    speed: Number(data.speed) || GUARD_SPEED_BASE,
    bossElite: !!data.bossElite,
    bossFlagger: !!data.bossFlagger,
    bossCannon: !!data.bossCannon,
    pharmacist: !!data.pharmacist,
    charmedByPlayer: !!data.charmedByPlayer,
    charmedByRole: data.charmedByRole === 'host' ||
      data.charmedByRole === 'guest' ? data.charmedByRole : '',
    protectedByFlag: !!data.alive && protectedByFlag,
    eliteHp: Number(data.eliteHp) || 0,
    eliteHpMax: Number(data.eliteHpMax) || 0,
    pharmacistHp: Number(data.pharmacistHp) || 0,
    pharmacistHpMax: Number(data.pharmacistHpMax) || 0,
    pharmacistCooldown: Number(data.pharmacistCooldown) || 0,
    pharmacistCooldownDuration: Number(data.pharmacistCooldownDuration) || 0,
    cannonCooldown: Number(data.cannonCooldown) || 0,
    cannonCooldownDuration: Number(data.cannonCooldownDuration) || 0,
    cannonFlashTime: Number(data.cannonFlashTime) || 0,
    cannonPitch: guard.cannon ? guard.cannon.rotation.x : 0,
    healFlashTime: Number(data.healFlashTime) || 0
  };
}

function pvpPackGuards(){
  const flaggers = securityGuards.filter(guard =>
    guard.userData.alive && guard.userData.bossFlagger
  );
  return securityGuards.map(guard =>
    pvpPackGuard(guard, isGuardProtectedByBossFlag(guard, flaggers))
  );
}

function pvpSendGuardDebris(guard, speed){
  if (pvpSession.role !== 'host' || !isPvpGameActive()) return false;
  return pvpSend({
    type: 'guard-debris',
    guard: pvpPackGuard(guard),
    speed
  });
}

function pvpSendGuardProjectile(kind, origin, velocity, bottleType = ''){
  if (pvpSession.role !== 'host' || !isPvpGameActive()) return false;
  return pvpSend({
    type: 'guard-projectile',
    kind,
    x: origin.x,
    y: origin.y,
    z: origin.z,
    vx: velocity.x,
    vy: velocity.y,
    vz: velocity.z,
    bottleType
  });
}

function pvpReceiveGuardProjectile(message){
  const values = [message.x, message.y, message.z,
    message.vx, message.vy, message.vz];
  if (pvpSession.role !== 'guest' || !isPvpGameActive() ||
      !values.every(Number.isFinite) ||
      values.some(value => Math.abs(value) > 100) ||
      (message.kind !== 'cannon' && message.kind !== 'bottle') ||
      (message.kind === 'bottle' &&
       typeof message.bottleType !== 'string')){
    return;
  }
  pvpSpawnReplicatedGuardProjectile(message);
}

function pvpSendLocalState(forceGuards = false){
  if (!isPvpGameActive()) return;
  const now = performance.now();
  const message = {
    type: 'state',
    seq: pvpSession.nextStateSequence++,
    x: state.pos.x,
    y: state.pos.y,
    z: state.pos.z,
    yaw: state.yaw,
    pitch: state.pitch,
    invisible: playerIsInvisible(),
    moveSpeed: Number.isFinite(actualPlayerMoveSpeed)
      ? clamp(actualPlayerMoveSpeed, 0, 20) : 0,
    randRemaining: clamp(playerRandRemaining, 0,
      PLAYER_ACTIVE_SKILL_DURATION.rand),
    o3Remaining: clamp(playerO3Remaining, 0,
      PLAYER_ACTIVE_SKILL_DURATION.o3Optimization),
    blackHole: playerBlackHole && playerBlackHoleRemaining > 0
      ? {
        x: playerBlackHole.group.position.x,
        z: playerBlackHole.group.position.z,
        remaining: playerBlackHoleRemaining
      }
      : null,
    hp: state.hp,
    hpMax: state.hpMax,
    hitFlashId: pvpSession.receivedHitCount,
    stamina: bossStamina,
    staminaMax: bossStaminaMax
  };
  if (pvpSession.role === 'host' &&
      (forceGuards ||
       now - pvpSession.lastGuardSyncAt >= PVP_GUARD_SYNC_INTERVAL_MS)){
    pvpSession.lastGuardSyncAt = now;
    message.guards = pvpPackGuards();
  }
  pvpSendRealtime(message);
}

function pvpReceiveState(message){
  const coordinates = [message.x, message.y, message.z, message.yaw];
  if (!coordinates.every(Number.isFinite) ||
      !Number.isFinite(message.hp) || !Number.isFinite(message.hpMax)){
    return;
  }
  if (!pvpSession.remote) return;
  if (Number.isSafeInteger(message.seq)){
    if (message.seq <= pvpSession.remote.stateSequence) return;
    pvpSession.remote.stateSequence = message.seq;
  }
  const tookDamage = message.hp < pvpSession.remote.hp;
  const hitFlashId = Number.isSafeInteger(message.hitFlashId) &&
    message.hitFlashId >= 0
    ? message.hitFlashId : pvpSession.remote.hitFlashId;
  const tookHit = hitFlashId > pvpSession.remote.hitFlashId;
  pvpSession.remote.x = clamp(message.x, -7.5, 7.5);
  pvpSession.remote.y = clamp(message.y, 0.2, 3.5);
  pvpSession.remote.z = clamp(message.z, -6.5, 6.5);
  pvpSession.remote.yaw = message.yaw;
  pvpSession.remote.pitch = Number.isFinite(message.pitch)
    ? clamp(message.pitch, -1.35, 1.35) : pvpSession.remote.pitch;
  pvpSession.remote.invisible = message.invisible === true;
  pvpSession.remote.moveSpeed = Number.isFinite(message.moveSpeed)
    ? clamp(message.moveSpeed, 0, 20) : 0;
  pvpSession.remote.randRemaining = Number.isFinite(message.randRemaining)
    ? clamp(message.randRemaining, 0, PLAYER_ACTIVE_SKILL_DURATION.rand) : 0;
  pvpSession.remote.o3Remaining = Number.isFinite(message.o3Remaining)
    ? clamp(
      message.o3Remaining, 0,
      PLAYER_ACTIVE_SKILL_DURATION.o3Optimization
    ) : 0;
  const blackHole = message.blackHole;
  pvpSession.remote.blackHole = blackHole &&
    Number.isFinite(blackHole.x) && Number.isFinite(blackHole.z) &&
    Number.isFinite(blackHole.remaining) &&
    blackHole.x >= -ROOM_W / 2 && blackHole.x <= ROOM_W / 2 &&
    blackHole.z >= -ROOM_D / 2 && blackHole.z <= ROOM_D / 2 &&
    blackHole.remaining > 0 &&
    blackHole.remaining <= PLAYER_ACTIVE_SKILL_DURATION.blackHole
    ? {
      x: blackHole.x,
      y: 0.025,
      z: blackHole.z,
      remaining: blackHole.remaining
    }
    : null;
  pvpSession.remote.hpMax = Math.round(clamp(message.hpMax, HP_MIN, HP_MAX));
  pvpSession.remote.hp = Math.round(clamp(
    message.hp, 0, pvpSession.remote.hpMax
  ));
  pvpSession.remote.hitFlashId = hitFlashId;
  pvpSession.remote.updatedAt = performance.now();
  if (tookDamage || tookHit) pvpFlashRemoteActor();
  pvpUpdateRemoteActor();
  pvpUpdateOpponentHud();
  if (pvpSession.role === 'guest' && Array.isArray(message.guards)){
    pvpSyncReplicatedGuards(message.guards);
  }
}

function pvpReceiveEightToneChord(){
  if (!isPvpGameActive() || pvpSession.role !== 'host') return;
  const remoteSkills = pvpSession.remoteSkills;
  const remoteSkill = remoteSkills &&
    (remoteSkills.activeSkill === 'researchBase'
      ? remoteSkills.researchBaseSkill : remoteSkills.activeSkill);
  if (remoteSkill !== 'eightToneChord'){
    pvpSend({
      type: 'eight-tone-chord-result',
      accepted: false,
      converted: 0
    });
    return;
  }

  const cooldownMultiplier = remoteSkills.activeSkill === 'researchBase'
    ? PLAYER_RESEARCH_BASE_SKILL_COOLDOWN_MULTIPLIER : 1;
  const now = performance.now();
  const cooldownMs =
    PLAYER_ACTIVE_SKILL_COOLDOWN.eightToneChord *
    cooldownMultiplier * 1000;
  if (now - pvpSession.lastGuestEightToneChordAt < cooldownMs){
    pvpSend({
      type: 'eight-tone-chord-result',
      accepted: false,
      converted: 0
    });
    return;
  }
  const remote = pvpGetRemoteGuardTargetPosition();
  if (!remote){
    pvpSend({
      type: 'eight-tone-chord-result',
      accepted: false,
      converted: 0
    });
    return;
  }

  pvpSession.lastGuestEightToneChordAt = now;
  const converted = applyEightToneChordAt(
    remote, remote.y - 1.65, 'guest'
  );
  pvpSend({
    type: 'eight-tone-chord-result',
    accepted: true,
    converted
  });
  pvpSendLocalState(true);
}

function pvpReceiveEightToneChordResult(message){
  if (!isPvpGameActive() || pvpSession.role !== 'guest') return;
  if (message.accepted !== true ||
      !Number.isSafeInteger(message.converted) || message.converted < 0){
    toast('房主未确认八音和弦效果，请检查技能配置或等待冷却。', 1800);
    return;
  }
  toast(message.converted
    ? `八音和弦奏响！${message.converted} 名范围内保安已加入己方。`
    : '八音和弦奏响，但对手附近没有可转化的保安。',
  2200);
}

function pvpApplyReplicatedGuardVisuals(guard){
  const data = guard.userData;
  if (data.charmedByPlayer && !data.factionTintMaterials){
    tintPlayerFriendlyGuard(guard);
  }
  if (data.bossFlagger && !guard.pvpFlagVisual){
    addBossEliteFlag(guard.group);
    guard.pvpFlagVisual = true;
  }
  if (data.bossCannon && !guard.cannon){
    const cannon = addBossEliteCannon(guard.group);
    guard.cannon = cannon;
    guard.cannonMuzzle = cannon.userData.muzzle;
  }
  if ((data.bossCannon || data.pharmacist) && !guard.cooldownDisplay){
    createEliteCooldownDisplay(guard);
  }
  if (data.pharmacist) addPharmacistGuardVisuals(guard);
}

function pvpReceiveGuardDebris(message){
  const guardState = message.guard;
  if (!isPvpGameActive() || pvpSession.role !== 'guest' ||
      !guardState || guardState.alive !== false ||
      typeof guardState.id !== 'string' ||
      !Number.isFinite(guardState.x) ||
      !Number.isFinite(guardState.y) ||
      !Number.isFinite(guardState.z) ||
      !Number.isFinite(message.speed)){
    return;
  }
  pvpSyncReplicatedGuards([guardState], false);
  const guard = securityGuards.find(
    candidate => candidate.userData.pvpId === guardState.id
  );
  if (!guard || guard.userData.pvpDebrisSpawned) return;
  guard.group.position.set(guardState.x, guardState.y, guardState.z);
  if (Number.isFinite(guardState.yaw)){
    guard.group.rotation.y = guardState.yaw;
  }
  guard.userData.pvpDebrisSpawned = true;
  disposeHitCooldownOutline(guard.group);
  spawnBodyDebris(guard.group, { speed: clamp(message.speed, 1, 6) });
  scene.remove(guard.group);
}

function pvpReceiveGuardHitEffect(message){
  const guardState = message.guard;
  if (!isPvpGameActive() || pvpSession.role !== 'guest' ||
      !guardState || guardState.alive !== true ||
      typeof guardState.id !== 'string' ||
      !Number.isFinite(guardState.x) ||
      !Number.isFinite(guardState.y) ||
      !Number.isFinite(guardState.z)){
    return;
  }
  pvpSyncReplicatedGuards([guardState], false);
  const guard = securityGuards.find(
    candidate => candidate.userData.pvpId === guardState.id
  );
  if (!guard) return;
  guard.userData.pvpProtectedByFlag = !!guardState.protectedByFlag;
  if (guard.eliteShield){
    guard.eliteShield.visible = guard.userData.pvpProtectedByFlag;
  }
  if (guard.userData.pvpProtectedByFlag){
    toast('旗手保安的号令挡住了这次攻击！', 1400);
    return;
  }
  if (!guard.userData.bossElite && !guard.userData.pharmacist) return;
  guard.userData.pvpHitFlashUntil = performance.now() +
    clamp(Number(message.duration) || 0.35, 0.15, 1.5) * 1000;
  showHitCooldownOutline(guard.group);
  toast(
    guard.userData.pharmacist
      ? `药剂师保安受击！剩余 ${guard.userData.pharmacistHp} 点生命。`
      : `精英保安受击！剩余 ${guard.userData.eliteHp} 次命中。`,
    900
  );
}

function pvpSyncReplicatedGuards(guardStates, pruneMissing = true){
  const validStates = guardStates.filter(guard =>
    guard && typeof guard.id === 'string' &&
    Number.isFinite(guard.x) && Number.isFinite(guard.z)
  );
  const guardsById = new Map();
  for (const guard of securityGuards){
    if (typeof guard.userData.pvpId === 'string'){
      guardsById.set(guard.userData.pvpId, guard);
    }
  }
  const seen = new Set();
  for (const guardState of validStates){
    seen.add(guardState.id);
    let guard = guardsById.get(guardState.id);
    if (!guard){
      guard = buildSecurityGuard(guardState.x, guardState.z);
      guard.userData = { alive: false, speed: GUARD_SPEED_BASE };
      guard.userData.pvpId = guardState.id;
      guard.userData.pvpTarget = {
        x: guardState.x,
        z: guardState.z,
        y: Number.isFinite(guardState.y) ? guardState.y : guard.group.position.y,
        yaw: Number(guardState.yaw) || 0
      };
      securityGuards.push(guard);
      guardsById.set(guardState.id, guard);
    }
    if (!guard.userData.pvpTarget) guard.userData.pvpTarget = {};
    Object.assign(guard.userData.pvpTarget, {
      x: guardState.x,
      z: guardState.z,
      y: Number.isFinite(guardState.y) ? guardState.y : guard.group.position.y,
      yaw: Number(guardState.yaw) || 0
    });
    Object.assign(guard.userData, {
      alive: !!guardState.alive,
      speed: clamp(Number(guardState.speed) || GUARD_SPEED_BASE, 0, 5),
      bossElite: !!guardState.bossElite,
      bossFlagger: !!guardState.bossFlagger,
      bossCannon: !!guardState.bossCannon,
      pharmacist: !!guardState.pharmacist,
      charmedByPlayer: !!guardState.charmedByPlayer,
      charmedByRole: guardState.charmedByRole === 'host' ||
        guardState.charmedByRole === 'guest'
        ? guardState.charmedByRole : '',
      pvpProtectedByFlag: !!guardState.protectedByFlag,
      eliteHp: Math.max(0, Number(guardState.eliteHp) || 0),
      eliteHpMax: Math.max(0, Number(guardState.eliteHpMax) || 0),
      pharmacistHp: Math.max(0, Number(guardState.pharmacistHp) || 0),
      pharmacistHpMax: Math.max(0, Number(guardState.pharmacistHpMax) || 0),
      pharmacistCooldown: Math.max(0, Number(guardState.pharmacistCooldown) || 0),
      pharmacistCooldownDuration: Math.max(
        0, Number(guardState.pharmacistCooldownDuration) || 0
      ),
      cannonCooldown: Math.max(0, Number(guardState.cannonCooldown) || 0),
      cannonCooldownDuration: Math.max(
        0, Number(guardState.cannonCooldownDuration) || 0
      ),
      cannonFlashTime: Math.max(0, Number(guardState.cannonFlashTime) || 0),
      healFlashTime: Math.max(0, Number(guardState.healFlashTime) || 0)
    });
    pvpApplyReplicatedGuardVisuals(guard);
    guard.group.visible = !!guardState.alive;
    if (guard.eliteShield){
      guard.eliteShield.visible = !!guardState.alive &&
        !!guardState.protectedByFlag;
    }
  }
  if (pruneMissing){
    for (let index = securityGuards.length - 1; index >= 0; index--){
      const guard = securityGuards[index];
      if (!guard.userData.pvpId || seen.has(guard.userData.pvpId)) continue;
      scene.remove(guard.group);
      securityGuards.splice(index, 1);
    }
  }
}

function pvpUpdateReplicatedGuards(dt){
  if (!isPvpGuest() || dt <= 0) return;
  const blend = 1 - Math.exp(-24 * dt);
  const animationTime = performance.now() / 1000;
  for (const guard of securityGuards){
    const target = guard.userData.pvpTarget;
    if (!target) continue;
    const position = guard.group.position;
    position.x += (target.x - position.x) * blend;
    position.y += (target.y - position.y) * blend;
    position.z += (target.z - position.z) * blend;
    const yawDelta = Math.atan2(
      Math.sin(target.yaw - guard.group.rotation.y),
      Math.cos(target.yaw - guard.group.rotation.y)
    );
    guard.group.rotation.y += yawDelta * blend;
    const phase = guard.phase || 0;
    const swing = Math.sin(animationTime * 3.5 + phase) * 0.25;
    guard.armL.rotation.x = -0.25 + swing;
    guard.armR.rotation.x = -0.25 - swing;
    guard.head.rotation.y = Math.sin(animationTime * 2 + phase) * 0.25;
    const blink = 0.5 + 0.5 * Math.sin(animationTime * 6 + phase);
    if (guard.warnLight){
      guard.warnLight.material.color.setRGB(1, blink * 0.4, blink * 0.4);
    }
    if (guard.glow){
      guard.glow.material.opacity = 0.16 + 0.42 * blink;
      guard.glow.scale.setScalar(1 + 0.5 * blink);
    }
    if (guard.cannon){
      guard.cannon.rotation.x = guard.userData.cannonPitch || 0;
    }
    if (guard.cannonMuzzle){
      guard.cannonMuzzle.visible = guard.userData.cannonFlashTime > 0;
    }
    if (guard.eliteShield){
      guard.eliteShield.visible = guard.userData.pvpProtectedByFlag === true;
    }
    const outline = guard.group.userData.hitCooldownOutline;
    if (outline){
      const active = performance.now() <
        (guard.userData.pvpHitFlashUntil || 0);
      for (const line of outline.lines) line.visible = active;
      if (!active) disposeHitCooldownOutline(guard.group);
    }
    updateEliteCooldownDisplay(guard);
  }
}

function pvpWithinAttackArc(originX, originZ, yaw, targetX, targetZ, range, arc){
  const dx = targetX - originX;
  const dz = targetZ - originZ;
  const distance = Math.hypot(dx, dz);
  if (distance > range) return false;
  if (distance < 1e-4) return true;
  const fx = -Math.sin(yaw);
  const fz = -Math.cos(yaw);
  return (fx * dx + fz * dz) / distance > Math.cos(arc);
}

function pvpCanPunchOpponent(){
  const remote = pvpSession.remote;
  return isPvpGameActive() && remote &&
    performance.now() - remote.updatedAt < 1200 &&
    pvpWithinAttackArc(
      state.pos.x, state.pos.z, state.yaw,
      remote.x, remote.z, PVP_PLAYER_PUNCH_RANGE, PVP_PLAYER_PUNCH_ARC
    );
}

function pvpTryPunchOpponent(){
  const now = performance.now();
  if (state.frozen || !pvpCanPunchOpponent()){
    toast('对手不在拳击范围内。', 900);
    return;
  }
  if (now - pvpSession.lastLocalAttackAt < 450) return;
  pvpSession.lastLocalAttackAt = now;
  audio.punch();
  pvpSend({ type: 'attack' });
}

function pvpReceiveAttack(){
  const now = performance.now();
  const remote = pvpSession.remote;
  if (!isPvpGameActive() || !remote ||
      now - remote.updatedAt > 1200 ||
      now - pvpSession.lastRemotePlayerAttackAt < 450 ||
      playerInvulnerable(state.worldTime)){
    return;
  }
  if (!pvpWithinAttackArc(
    remote.x, remote.z, remote.yaw,
    state.pos.x, state.pos.z,
    PVP_PLAYER_PUNCH_RANGE, PVP_PLAYER_PUNCH_ARC
  )){
    return;
  }
  pvpSession.lastRemotePlayerAttackAt = now;
  pvpSession.receivedHitCount++;
  state.hpVisible = true;
  state.lastDamageAt = state.worldTime;
  const survived = damagePlayer(null, state.worldTime, '被对手击中！');
  if (!survived){
    state.hp = 0;
    renderHp();
  }
  pvpSendLocalState();
  if (!survived){
    pvpEndGame('defeat', '你的血量归零。');
  }
}

function pvpReceiveGuardHit(message){
  const amount = message.amount;
  if (!isPvpGameActive() || pvpSession.role !== 'guest' ||
      !Number.isSafeInteger(amount) || amount < 1 || amount > 4 ||
      playerInvulnerable(state.worldTime)){
    return;
  }
  pvpSession.receivedHitCount++;
  state.hpVisible = true;
  state.lastDamageAt = state.worldTime;
  const survived = damagePlayer(
    null, state.worldTime,
    message.source === 'bluebird'
      ? `青鸟俯冲命中！受到 ${amount} 格伤害。`
      : amount > 1 ? '被精英保安击中！' : '你被保安击中！',
    amount
  );
  if (!survived){
    state.hp = 0;
    renderHp();
  }
  pvpSendLocalState();
  if (!survived){
    pvpEndGame(
      'defeat',
      message.source === 'bluebird'
        ? '你被青鸟击倒。' : '你的血量被保安或精英保安耗尽。'
    );
  }
}

function pvpReceiveTimeStop(message){
  if (!isPvpGameActive() || !Number.isFinite(message.duration) ||
      message.duration <= 0) return;
  const duration = clamp(
    message.duration, 0, PLAYER_ACTIVE_SKILL_DURATION.while1
  );
  if (duration <= 0) return;
  const now = performance.now();
  if (!pvpSession.opponentTimeStopUntil ||
      now >= pvpSession.opponentTimeStopUntil){
    pvpSession.frozenBeforeTimeStop = state.frozen;
  }
  pvpSession.opponentTimeStopUntil = Math.max(
    pvpSession.opponentTimeStopUntil,
    now + duration * 1000
  );
  state.frozen = true;
  state.keys = {};
  if (typeof stopAutoClicking === 'function') stopAutoClicking();
  toast(`被对手的 while(1) 时停 ${Math.ceil(duration)} 秒！`, 1800);
}

function pvpUpdateIncomingTimeStop(now){
  if (!pvpSession.opponentTimeStopUntil ||
      now < pvpSession.opponentTimeStopUntil) return;
  pvpSession.opponentTimeStopUntil = 0;
  if (!pvpSession.resultShown){
    state.frozen = pvpSession.frozenBeforeTimeStop;
    toast('对手的时停结束了。', 1400);
  }
  pvpSession.frozenBeforeTimeStop = false;
}

function pvpReceiveGuardAttack(message = {}){
  const remote = pvpSession.remote;
  const now = performance.now();
  if (!remote || now - remote.updatedAt > 1200 ||
      !isPvpGameActive() ||
      now - pvpSession.lastRemoteGuardAttackAt < 450){
    return;
  }
  if (!Array.isArray(message.ids) || message.ids.length > 32 ||
      message.ids.some(id => typeof id !== 'string' ||
        !/^g\d{1,12}$/.test(id))){
    console.warn('Ignoring PVP guard attack with an invalid target list.');
    return;
  }
  pvpSession.lastRemoteGuardAttackAt = now;
  const requestedIds = new Set(message.ids);
  const victims = securityGuards.filter(guard =>
    guard.userData.alive &&
    !isPlayerFriendlyGuard(guard) &&
    requestedIds.has(guard.userData.pvpId) &&
    pvpWithinAttackArc(
      remote.x, remote.z, remote.yaw,
      guard.group.position.x, guard.group.position.z,
      GUARD_PUNCH_RANGE + 0.65,
      PVP_PLAYER_PUNCH_ARC
    )
  );
  let hits = 0;
  let blocked = 0;
  for (const guard of victims){
    const wasProtected = isGuardProtectedByBossFlag(guard);
    const hitResult = { damaged: false };
    killGuard(guard, 1, hitResult, false, false, 'guest');
    if (wasProtected){
      blocked++;
      pvpSend({
        type: 'guard-hit-effect',
        guard: pvpPackGuard(guard),
        duration: 0.35
      });
    } else if (hitResult.damaged){
      hits++;
      if (guard.userData.alive &&
          (guard.userData.bossElite || guard.userData.pharmacist)){
        pvpSend({
          type: 'guard-hit-effect',
          guard: pvpPackGuard(guard),
          duration: Math.max(
            0.35, playerBossHitIntervalForRole(
              ELITE_DAMAGE_INTERVAL, 'guest'
            ) * 2
          )
        });
      }
    }
    if (state.ended) break;
  }
  pvpSend({ type: 'guard-attack-result', hits, blocked });
  pvpSendLocalState(true);
}

function pvpReceiveGuardAttackResult(message = {}){
  if (!isPvpGameActive() || pvpSession.role !== 'guest') return;
  const hits = Number.isSafeInteger(message.hits)
    ? Math.max(0, message.hits) : 0;
  const blocked = Number.isSafeInteger(message.blocked)
    ? Math.max(0, message.blocked) : 0;
  if (hits > 0){
    kickView(0.06, (Math.random() - 0.5) * 0.06);
    hitStop = Math.max(hitStop, 0.09 + Math.min(0.06, hits * 0.02));
  }
  if (hits > 0 || blocked > 0) return;
  toast('这次没有击中保安。', 900);
}

function pvpReceiveCannonExplosion(message = {}){
  if (!isPvpGameActive() || pvpSession.role !== 'host' || state.frozen ||
      ![message.x, message.y, message.z].every(Number.isFinite) ||
      message.x < -ROOM_W / 2 || message.x > ROOM_W / 2 ||
      message.y < 0 || message.y > ROOM_H ||
      message.z < -ROOM_D / 2 || message.z > ROOM_D / 2 ||
      !pvpGetRemoteGuardTargetPosition()){
    return;
  }
  const minimumInterval = pvpSession.remoteSkills &&
    pvpSession.remoteSkills.passiveSkill === 'o2Optimization'
    ? 150 : PLAYER_CANNON_FIRE_INTERVAL * 1000;
  const now = performance.now();
  if (now - pvpSession.lastGuestCannonExplosionAt < minimumInterval) return;
  pvpSession.lastGuestCannonExplosionAt = now;
  damageBossCannonExplosionTargets(
    new THREE.Vector3(message.x, message.y, message.z), 'guest'
  );
}

function pvpUpdateSpawnTimers(){
  if (!isPvpGameActive() || pvpSession.role !== 'host' ||
      state.frozen || state.view !== 'world') return;
  const now = performance.now();
  const rate = pvpSession.settings.normalGuardRate;
  if (rate > 0 && now >= pvpSession.nextRegularSpawnAt){
    spawnTwoGuards();
    pvpSession.nextRegularSpawnAt = now + 120000 / rate;
  }
  if (now >= pvpSession.nextEliteRollAt){
    pvpSession.nextEliteRollAt = now + 1000;
    const chance = pvpSession.settings.eliteChancePercent / 100;
    if (Math.random() < chance){
      const summon = Math.random();
      if (summon < 0.34) summonBossEliteGuard();
      else if (summon < 0.67) summonBossCannonGuard();
      else summonBossPharmacist();
    }
  }
}

function pvpTick(){
  if (!isPvpGameActive()) return;
  const now = performance.now();
  pvpUpdateIncomingTimeStop(now);
  pvpUpdateRemoteActor();
  pvpUpdateSpawnTimers();
  pvpSendLatencyPing(now);
  pvpSendLocalState();
}

function pvpShowResult(title, message, outcome = 'neutral'){
  if (pvpSession.resultShown) return;
  clearTimeout(pvpSession.disconnectTimeout);
  pvpSession.disconnectTimeout = null;
  pvpSession.resultShown = true;
  state.ended = true;
  state.frozen = true;
  state.keys = {};
  if (typeof stopAutoClicking === 'function') stopAutoClicking();
  for (const guard of securityGuards){
    disposeHitCooldownOutline(guard.group);
    delete guard.userData.pvpHitFlashUntil;
  }
  $('pvpResultTitle').textContent = title;
  $('pvpResultMessage').textContent = message;
  $('pvpResult').dataset.outcome = outcome;
  $('pvpResult').classList.remove('hidden');
  renderBossStamina();
  if (pvpSession.active){
    setPvpStatus('本局已结束。', 'success');
  }
}

function pvpEndGame(outcome, reason){
  if (!pvpSession.resultShown){
    const winner = pvpSession.role === 'host' ? 'guest' : 'host';
    pvpSend({ type: 'result', winner, reason });
  }
  pvpShowResult(
    outcome === 'victory' ? '胜利！' : '失败！',
    reason,
    outcome === 'victory' ? 'victory' : 'defeat'
  );
}

function pvpSurrender(){
  if (!isPvpGameActive()) return;
  pvpEndGame('defeat', '你退出了本局，对手获胜。');
}

function pvpLockHostControlledPauseSettings(){
  const settingIds = [
    'bossChallengeToggle', 'preBossEliteToggle', 'bossHealthSlider',
    'bossStaminaSlider', 'bossEliteCountSlider', 'bossEliteChanceSlider',
    'initialHpSlider', 'startAtBossToggle'
  ];
  for (const id of settingIds){
    const element = $(id);
    if (!element) continue;
    const row = element.closest('.setting-row');
    if (row) row.classList.add('challenge-locked');
    element.disabled = true;
  }
}

function pvpReturnToMenu(){
  if (pvpSession.channel && typeof pvpSession.channel.close === 'function'){
    pvpSession.channel.close();
  }
  if (pvpSession.pc && typeof pvpSession.pc.close === 'function'){
    pvpSession.pc.close();
  }
  location.reload();
}

function initializePvpUI(){
  initializePvpSettings();
  document.querySelectorAll('[data-start-mode-tab]').forEach(button => {
    button.addEventListener('click', () =>
      setPvpStartMode(button.dataset.startModeTab)
    );
  });
  $('pvpCreateOffer').addEventListener('click', pvpGenerateOffer);
  $('pvpCopyOffer').addEventListener('click', () =>
    pvpCopyTextarea('pvpOfferCode', '创建码')
  );
  $('pvpAcceptAnswer').addEventListener('click', pvpAcceptAnswer);
  $('pvpCreateAnswer').addEventListener('click', pvpGenerateAnswer);
  $('pvpCopyAnswer').addEventListener('click', () =>
    pvpCopyTextarea('pvpConnectAnswerCode', '回应码')
  );
  $('pvpReturnToMenu').addEventListener('click', pvpReturnToMenu);
  $('pvpAcceptAnswer').disabled = true;
  $('pvpNormalSpawnRate').addEventListener('change', () => {
    if (pvpSession.pc && pvpSession.role === 'host' && !pvpSession.started){
      setPvpStatus('房间设置已更新；确认连接时将应用当前设置。');
    }
  });
}

window.addEventListener('beforeunload', () => {
  if (pvpSession.channel && typeof pvpSession.channel.close === 'function'){
    pvpSession.channel.close();
  }
  if (pvpSession.pc && typeof pvpSession.pc.close === 'function'){
    pvpSession.pc.close();
  }
});

setInterval(pvpTick, PVP_STATE_INTERVAL_MS);

if (document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', initializePvpUI, { once: true });
} else {
  initializePvpUI();
}
