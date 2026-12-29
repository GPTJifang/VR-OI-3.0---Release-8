'use strict';
/* =========================================================
   interact —— 准星交互判定（E / F / 左键攻击）
   （自 index.html 内联脚本拆出）
   ========================================================= */
/* =========================================================
   交互判定
   ========================================================= */
let lastInteractKey = '';

/* 干扰同学的判定半径：必须贴到"他的人"身边，而非整个座位区 */
const NPC_DISTURB_RANGE = 0.72;

function updateInteract(){
  actionE = null;
  actionF = null;
  actionSpace = null;
  promptEl.classList.add('hidden');
  if (state.view !== 'world' || !state.started || state.ended || state.frozen){
    promptEl.classList.remove('bright');
    return;
  }
  /* 准星指着门口白光时，交互提示切换浅底深字，保证可读 */
  promptEl.classList.toggle('bright', aimingAtWhiteLight());

  /* 弹窗存在期间：屏蔽场景交互提示，准星操作优先给弹窗按钮。
     放在指针锁定检查之前：弹窗期内不提示"点击画面"，避免误导 */
  if (hasDialog()){
    actionE = null; actionF = null; actionSpace = null;
    promptEl.classList.add('hidden');
    return;
  }

  if (state.dreamWorldActive){
    updateDreamWorldInteraction();
    return;
  }

  /* Boss：优先显示前方最近的可攻击目标 */
  if (state.bossActive && finalBoss && finalBoss.userData.alive){
    let target = null;
    let targetType = '';
    let targetDistance = Infinity;
    for (const clone of bossClones){
      if (!clone.userData.alive) continue;
      const distance = Math.hypot(
        state.pos.x - clone.position.x, state.pos.z - clone.position.z
      );
      if (distance <= BOSS_PUNCH_RANGE && distance < targetDistance &&
          inAttackArc(clone.position.x, clone.position.z)){
        target = clone;
        targetType = 'clone';
        targetDistance = distance;
      }
    }
    if (isFinalBossCollisionActive()){
      const bossDistance = Math.hypot(
        state.pos.x - finalBoss.position.x, state.pos.z - finalBoss.position.z
      );
      if (bossDistance <= BOSS_PUNCH_RANGE &&
          bossDistance < targetDistance &&
          inAttackArc(finalBoss.position.x, finalBoss.position.z)){
        target = finalBoss;
        targetType = 'boss';
        targetDistance = bossDistance;
      }
    }
    for (const bird of bossBluebirds){
      if (!bird.alive) continue;
      const distance = bossBluebirdHorizontalDistance(
        bird, state.pos.x, state.pos.z
      );
      const verticalGap = bird.group.position.y - playerFeetHeight();
      if (distance <= BOSS_BLUEBIRD_PUNCH_CONTACT_RANGE &&
          verticalGap >= -0.3 &&
          verticalGap <= BOSS_BLUEBIRD_PUNCH_VERTICAL_REACH &&
          distance < targetDistance &&
          inAttackArc(bird.group.position.x, bird.group.position.z)){
        target = bird;
        targetType = 'bluebird';
        targetDistance = distance;
      }
    }
    if (target){
      if (targetType === 'bluebird'){
        actionSpace = { fn: () => punchBossBluebird(target) };
      } else if (target.userData.isBossClone){
        actionSpace = { fn: () => punchBossClone(target) };
      } else {
        actionSpace = { fn: punchFinalBoss };
      }
      const txt = targetType === 'bluebird'
        ? `[ 左键 ] 攻击青鸟（${target.hp}/${target.hpMax}）`
        : target.userData.isBossClone
        ? `[ 左键 ] 攻击${bossCloneRoleLabel(target.userData.role)}分身（${target.userData.hp}/${target.userData.hpMax}）`
        : `[ 左键 ] 攻击最终 Boss（${finalBossHp} / ${bossHealthSetting}）`;
      if (lastInteractKey !== txt){ promptEl.textContent = txt; lastInteractKey = txt; }
      promptEl.classList.remove('hidden');
      return;
    }
  }

  /* 选择前方最近的可攻击保安，避免数组顺序影响命中对象。 */
  let targetGuard = null;
  let targetGuardDistance = Infinity;
  for (const guard of securityGuards){
    if (!guard.userData.alive || isPlayerFriendlyGuard(guard)) continue;
    const distance = Math.hypot(
      state.pos.x - guard.group.position.x,
      state.pos.z - guard.group.position.z
    );
    if (distance < GUARD_PUNCH_RANGE &&
        distance < targetGuardDistance &&
        inAttackArc(guard.group.position.x, guard.group.position.z)){
      targetGuard = guard;
      targetGuardDistance = distance;
    }
  }
  const canPunchOpponent =
    isPvpGameActive() && pvpCanPunchOpponent();
  const opponentDistance = canPunchOpponent
    ? Math.hypot(
        state.pos.x - pvpSession.remote.x,
        state.pos.z - pvpSession.remote.z
      )
    : Infinity;
  if (targetGuard && targetGuardDistance <= opponentDistance){
    actionSpace = { fn: punchGuardsArc };
    const txt = `[ 左键 ] 出拳（拳锋 ${GUARD_PUNCH_RANGE.toFixed(1)}m · 前方扇形）`;
    if (lastInteractKey !== txt){ promptEl.textContent = txt; lastInteractKey = txt; }
    promptEl.classList.remove('hidden');
    return;
  }
  if (canPunchOpponent){
    actionSpace = { fn: pvpTryPunchOpponent };
    const txt = '[ 左键 ] 攻击对手';
    if (lastInteractKey !== txt){
      promptEl.textContent = txt;
      lastInteractKey = txt;
    }
    promptEl.classList.remove('hidden');
    return;
  }

  if (isPvpGameActive()) return;

  /* 老师 → 左键攻击 */
  if (teacher && !teacher.userData.leaving){
    const d = Math.hypot(state.pos.x - teacher.group.position.x,
                         state.pos.z - teacher.group.position.z);
    /* 同样要求落在视角扇形窗口内 */
    if (d < 2.4 && teacher.userData.mode !== 'warn' &&
        inAttackArc(teacher.group.position.x, teacher.group.position.z)){
      actionSpace = { fn: punchTeacher };
      const txt = '[ 左键 ] 殴打监考老师（后果自负）';
      if (lastInteractKey !== txt){ promptEl.textContent = txt; lastInteractKey = txt; }
      promptEl.classList.remove('hidden');
      return;
    }
  }

  /* 其他选手：坐着的 → G 干扰；离开的 → E 用电脑 */
  for (let i = 0; i < npcs.length; i++){
    const n = npcs[i];
    const ud = n.userData;
    if (!ud) continue;
    const d = Math.hypot(state.pos.x - ud.seatX, state.pos.z - ud.seatZ);
    if (d < 2.3){
      if (ud.state === 'seated'){
        /* 监考倒台之后，同学也进入可攻击范围（此前不应有此交互） */
        if (state.teacherDown){
          const dBody = Math.hypot(state.pos.x - n.group.position.x,
                                   state.pos.z - n.group.position.z);
          if (dBody <= GUARD_PUNCH_RANGE &&
              inAttackArc(n.group.position.x, n.group.position.z)){
            actionSpace = { fn: () => downNPC(n) };
            const txt = `[ 左键 ] 殴打同学 ${ud.name}（他已经不敢告老师了）`;
            if (lastInteractKey !== txt){ promptEl.textContent = txt; lastInteractKey = txt; }
            promptEl.classList.remove('hidden');
            return;
          }
        }
        /* 干扰的判定从"座位 2.3m"收紧到"他的人"：以身体实际位置为圆心 */
        const dBody = Math.hypot(state.pos.x - n.group.position.x,
                                 state.pos.z - n.group.position.z);
        if (dBody > NPC_DISTURB_RANGE) continue;
        actionF = { fn: () => disturbNPC(i) };
        const txt = `[ G ] 干扰${ud.name}（他可能会报告老师）`;
        if (lastInteractKey !== txt){ promptEl.textContent = txt; lastInteractKey = txt; }
        promptEl.classList.remove('hidden');
        return;
      } else if (ud.state === 'walking_away' || ud.state === 'away'){
        actionE = { fn: () => useNPCComputer(i), computer: true };
        const txt = `[ E ] 使用${ud.name}的电脑`;
        if (lastInteractKey !== txt){ promptEl.textContent = txt; lastInteractKey = txt; }
        promptEl.classList.remove('hidden');
        return;
      }
    }
  }

  /* 出口 → E */
  const dDoor = Math.hypot(state.pos.x - 7.85, state.pos.z - 0);
  if (dDoor < 3.0){
    /* Boss 终局：玩家主动进入门后的白色世界 */
    if (state.doorOpen){
      if (state.dreamWorldPending){
        actionE = { fn: enterDreamWorld, dreamWorldEntry: true };
        const txt = '[ 点击门口白光 ] 进入门后的白色世界';
        if (lastInteractKey !== txt){ promptEl.textContent = txt; lastInteractKey = txt; }
        promptEl.classList.remove('hidden');
        return;
      }
      actionE = { fn: walkOutOfTheRoom };
      const txt = '[ E ] 走出去';
      if (lastInteractKey !== txt){ promptEl.textContent = txt; lastInteractKey = txt; }
      promptEl.classList.remove('hidden');
      return;
    }
    if (state.bathroomApproved){
      actionE = { fn: () => enterCorridor('toilet') };
      const txt = '[ E ] 离开考场去洗手间';
      if (lastInteractKey !== txt){ promptEl.textContent = txt; lastInteractKey = txt; }
    } else {
      const txt = '离开考场需要先按 H 举手征得老师同意';
      if (lastInteractKey !== txt){ promptEl.textContent = txt; lastInteractKey = txt; }
    }
    promptEl.classList.remove('hidden');
    return;
  }

  /* 桌上物品（射线拾取） → E */
  raycaster.setFromCamera(CENTER, camera);
  raycaster.far = 3.2;
  const hits = raycaster.intersectObjects(interactables, false);
  const hit = hits.find(candidate => {
    const interact = candidate.object.userData.interact;
    return interact && (!interact.paperAirplaneDesk ||
      interact.paperAirplaneDesk.userData.paperAirplaneAvailable);
  });
  if (hit){
    const it = hit.object.userData.interact;
    if (state.bossActive && it.paperAirplaneDesk){
      const desk = it.paperAirplaneDesk;
      if (desk.userData.paperAirplaneAvailable){
        actionSpace = { fn: () => collectPlayerPaperAirplane(desk) };
        const txt = '[ 左键 ] 拿起草稿纸（纸飞机 +1）';
        if (lastInteractKey !== txt){ promptEl.textContent = txt; lastInteractKey = txt; }
        promptEl.classList.remove('hidden');
      }
      return;
    }
    actionE = {
      fn: it.action,
      computer: !!it.computer,
      paperWriting: !!it.paperWriting
    };
    const txt = '[ E ] ' + it.label;
    if (lastInteractKey !== txt){ promptEl.textContent = txt; lastInteractKey = txt; }
    promptEl.classList.remove('hidden');
  }

  /* 兜底提示：没有任何可交互/可攻击目标时，才提醒重新捕获鼠标。
     注意动作判定不依赖指针锁定——锁定失效时 E / 左键依然能交互和出拳。 */
  if (!pointerLocked && !actionE && !actionF && !actionSpace){
    const txt = '鼠标已释放 —— 点击画面继续考试';
    if (lastInteractKey !== txt){ promptEl.textContent = txt; lastInteractKey = txt; }
    promptEl.classList.remove('hidden');
  }
}

function doInteract(key){
  if (state.view !== 'world' || state.ended || state.frozen ||
      isBossCinematicActive()) return;
  if (key === 'e' && actionE && actionE.dreamWorldEntry) return;
  if (key === 'e'     && actionE)     actionE.fn();
  if (key === 'f'     && actionF)     actionF.fn();
  if (key === 'space' && actionSpace) actionSpace.fn();
}

function drinkWater(){
  audio.beep(520, 0.08, 0.05);
  setTimeout(() => audio.beep(420, 0.1, 0.04), 110);
  const wasPoisoned = playerPoisonRemaining > 0;
  clearPlayerPoison(false);
  toast(wasPoisoned
    ? '\u{1F964} 你喝水解除了中毒。'
    : '\u{1F964} 你喝了一口水，感觉清醒了一些。', 1600);
}
