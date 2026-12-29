'use strict';
/* =========================================================
   core —— 工具函数 / 全局状态 / 几何材质缓存 / 音频 / DOM 引用 / 视角设置
   （自 index.html 内联脚本拆出）
   ========================================================= */
/* =========================================================
   VR OI 考场 · 模拟器
   ========================================================= */

/* ---------- 工具函数 ---------- */
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

function fmtTime(sec){
  sec = Math.max(0, Math.floor(sec));
  const h = String(Math.floor(sec / 3600)).padStart(2, '0');
  const m = String(Math.floor(sec % 3600 / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

/* 确定性随机：用代码 hash 作为种子，避免反复提交刷分 */
function hashStr(s){
  let h = 2166136261;
  for (let i = 0; i < s.length; i++){
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function mulberry32(seed){
  return function(){
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* ---------- 全局状态 ---------- */
const CONTEST_LEN = 4 * 3600;

const state = {
  started: false, ended: false, frozen: false,
  view: 'world',
  elapsed: 0,
  actualElapsed: 0,
  yaw: 0, pitch: 0,
  pos: new THREE.Vector3(0, 1.65, -1.72),
  keys: {},
  code: {}, score: {}, curProb: '', totalScore: 0,
  problems: [],
  npcProbId: '',       // 本局所有 NPC 展示的题目 id
  bob: 0,
  warnCount: 0, wanderTimer: 0,
  teacherWarnActive: false, bathroomApproved: false,
  teacherDown: false,             // 是否已打倒监考（决定同学可否被攻击）
  hp: 3, hpMax: 3, hpVisible: false, shields: 0, // 血条与额外护盾
  flaggerInvulnerableUntil: 0,
  doorOpen: false, bossActive: false, dreamWorldActive: false,
  dreamWorldPending: false, // Boss 终局门后白色世界
  dreamWorldDialogueActive: false,
  lastDamageAt: -999,             // 玩家上次受击时间（世界时钟；-999 = 还没挨过打）
  worldTime: 0,                   // 世界时钟（秒）：只累计 worldDt，慢放时同比例变慢
  guardKills: 0, regularGuardKills: 0, eliteGuardKills: 0,
  bossBattleGuardKills: 0, submitCount: {}, achievements: new Set(),
  guardsSpawned: 0,
  defiance: 0,                // 违抗保安通报的次数（推高紧张值）
  startTime: 0,
  wanderCount: 0,              // 离开座位触发警告的次数
  wanderPenaltyApplied: false  // 是否已触发"时间锁定"惩罚
};

/* ---------- 性能：几何 / 材质缓存 ---------- */
const geoCache = new Map();
const matCache = new Map();
const cachedGeometries = new WeakSet();
const cachedMaterials = new WeakSet();

function getBoxGeo(w, h, d){
  const k = `${w}|${h}|${d}`;
  let g = geoCache.get(k);
  if (!g){
    g = new THREE.BoxGeometry(w, h, d);
    geoCache.set(k, g);
    cachedGeometries.add(g);
  }
  return g;
}
function getSphereGeo(r, sw, sh){
  const k = `s${r}|${sw}|${sh}`;
  let g = geoCache.get(k);
  if (!g){
    g = new THREE.SphereGeometry(r, sw, sh);
    geoCache.set(k, g);
    cachedGeometries.add(g);
  }
  return g;
}
function mat(color, opts){
  const k = color + '|' + JSON.stringify(opts || {});
  let m = matCache.get(k);
  if (!m){
    m = new THREE.MeshStandardMaterial(Object.assign(
      { color, roughness: 0.88, metalness: 0.04 }, opts || {}));
    matCache.set(k, m);
    cachedMaterials.add(m);
  }
  return m;
}
function box(w, h, d, color, x, y, z, parent, opts){
  const m = new THREE.Mesh(getBoxGeo(w, h, d), mat(color, opts));
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

/* ---------- 碰撞障碍 ---------- */
const obstacles = []; // {x, z, hw, hd}
const terrainPatches = [];
const TERRAIN_CELL_SIZE = 1;
const TERRAIN_GRID_COLUMNS = 16;
const TERRAIN_GRID_ROWS = 14;
const terrainPatchByCell = new Array(
  TERRAIN_GRID_COLUMNS * TERRAIN_GRID_ROWS
).fill(null);
let terrainCellHeights = new Array(
  TERRAIN_GRID_COLUMNS * TERRAIN_GRID_ROWS
).fill(0);

function terrainCellCoordinates(x, z){
  const column = Math.floor(
    (x + TERRAIN_GRID_COLUMNS * TERRAIN_CELL_SIZE / 2) / TERRAIN_CELL_SIZE
  );
  const row = Math.floor(
    (z + TERRAIN_GRID_ROWS * TERRAIN_CELL_SIZE / 2) / TERRAIN_CELL_SIZE
  );
  if (column < 0 || column >= TERRAIN_GRID_COLUMNS ||
      row < 0 || row >= TERRAIN_GRID_ROWS) return null;
  return {
    column,
    row,
    index: row * TERRAIN_GRID_COLUMNS + column
  };
}

function terrainCellCenter(column, row){
  return {
    x: (column + 0.5) * TERRAIN_CELL_SIZE -
      TERRAIN_GRID_COLUMNS * TERRAIN_CELL_SIZE / 2,
    z: (row + 0.5) * TERRAIN_CELL_SIZE -
      TERRAIN_GRID_ROWS * TERRAIN_CELL_SIZE / 2
  };
}

function addObstacle(x, z, hw, hd){
  const obstacle = { x, z, hw, hd };
  obstacles.push(obstacle);
  return obstacle;
}

function terrainHeightAt(x, z){
  const cell = terrainCellCoordinates(x, z);
  return cell ? terrainCellHeights[cell.index] : 0;
}

function terrainCellRange(x, z, halfWidth, halfDepth, margin = 0){
  const columnMin = Math.max(0, Math.floor(
    (x - halfWidth - margin +
      TERRAIN_GRID_COLUMNS * TERRAIN_CELL_SIZE / 2) / TERRAIN_CELL_SIZE
  ));
  const columnMax = Math.min(TERRAIN_GRID_COLUMNS - 1, Math.floor(
    (x + halfWidth + margin +
      TERRAIN_GRID_COLUMNS * TERRAIN_CELL_SIZE / 2) / TERRAIN_CELL_SIZE
  ));
  const rowMin = Math.max(0, Math.floor(
    (z - halfDepth - margin +
      TERRAIN_GRID_ROWS * TERRAIN_CELL_SIZE / 2) / TERRAIN_CELL_SIZE
  ));
  const rowMax = Math.min(TERRAIN_GRID_ROWS - 1, Math.floor(
    (z + halfDepth + margin +
      TERRAIN_GRID_ROWS * TERRAIN_CELL_SIZE / 2) / TERRAIN_CELL_SIZE
  ));
  return { columnMin, columnMax, rowMin, rowMax };
}

function terrainNavigationRectangles(){
  const visited = new Uint8Array(terrainPatchByCell.length);
  const rectangles = [];
  for (let row = 0; row < TERRAIN_GRID_ROWS; row++){
    for (let column = 0; column < TERRAIN_GRID_COLUMNS; column++){
      const startIndex = row * TERRAIN_GRID_COLUMNS + column;
      const startPatch = terrainPatchByCell[startIndex];
      if (visited[startIndex] || !startPatch || !startPatch.blocksNavigation){
        continue;
      }
      let width = 1;
      while (column + width < TERRAIN_GRID_COLUMNS){
        const index = row * TERRAIN_GRID_COLUMNS + column + width;
        const patch = terrainPatchByCell[index];
        if (visited[index] || !patch || !patch.blocksNavigation) break;
        width++;
      }
      let depth = 1;
      while (row + depth < TERRAIN_GRID_ROWS){
        let completeRow = true;
        for (let offset = 0; offset < width; offset++){
          const index = (row + depth) * TERRAIN_GRID_COLUMNS +
            column + offset;
          const patch = terrainPatchByCell[index];
          if (visited[index] || !patch || !patch.blocksNavigation){
            completeRow = false;
            break;
          }
        }
        if (!completeRow) break;
        depth++;
      }
      for (let rowOffset = 0; rowOffset < depth; rowOffset++){
        for (let columnOffset = 0; columnOffset < width; columnOffset++){
          visited[(row + rowOffset) * TERRAIN_GRID_COLUMNS +
            column + columnOffset] = 1;
        }
      }
      const center = terrainCellCenter(
        column + (width - 1) / 2,
        row + (depth - 1) / 2
      );
      rectangles.push({
        x: center.x,
        z: center.z,
        hw: width * TERRAIN_CELL_SIZE / 2,
        hd: depth * TERRAIN_CELL_SIZE / 2
      });
    }
  }
  return rectangles;
}

function terrainOverlapsRect(x, z, hw, hd, margin = 0){
  const range = terrainCellRange(x, z, hw, hd, margin);
  for (let row = range.rowMin; row <= range.rowMax; row++){
    for (let column = range.columnMin; column <= range.columnMax; column++){
      const patch = terrainPatchByCell[row * TERRAIN_GRID_COLUMNS + column];
      if (patch &&
          Math.abs(x - patch.x) < hw + patch.hw + margin &&
          Math.abs(z - patch.z) < hd + patch.hd + margin) return true;
    }
  }
  return false;
}

function collides(x, z, r, feetHeight = null, allowTerrainEdgeExit = false){
  for (let i = 0; i < obstacles.length; i++){
    const o = obstacles[i];
    if (Math.abs(x - o.x) < o.hw + r && Math.abs(z - o.z) < o.hd + r) return true;
  }
  const terrainMargin = allowTerrainEdgeExit ? 0 : r;
  const range = terrainCellRange(x, z, r, r);
  for (let row = range.rowMin; row <= range.rowMax; row++){
    for (let column = range.columnMin; column <= range.columnMax; column++){
      const patch = terrainPatchByCell[row * TERRAIN_GRID_COLUMNS + column];
      if (!patch || !patch.blocksNavigation) continue;
      if (feetHeight !== null && feetHeight >= patch.height - 0.04) continue;
      if (Math.abs(x - patch.x) < patch.hw + terrainMargin &&
          Math.abs(z - patch.z) < patch.hd + terrainMargin) return true;
    }
  }
  return false;
}

function terrainBlocksSegment(start, end){
  const direction = end.clone().sub(start);
  let enter = 0;
  let exit = 1;
  const intersectAxis = (origin, delta, min, max) => {
    if (Math.abs(delta) < 1e-9) return origin >= min && origin <= max;
    const first = (min - origin) / delta;
    const second = (max - origin) / delta;
    enter = Math.max(enter, Math.min(first, second));
    exit = Math.min(exit, Math.max(first, second));
    return enter <= exit;
  };

  const range = terrainCellRange(
    (start.x + end.x) * 0.5,
    (start.z + end.z) * 0.5,
    Math.abs(end.x - start.x) * 0.5,
    Math.abs(end.z - start.z) * 0.5
  );
  for (let row = range.rowMin; row <= range.rowMax; row++){
    for (let column = range.columnMin; column <= range.columnMax; column++){
      const patch = terrainPatchByCell[row * TERRAIN_GRID_COLUMNS + column];
      if (!patch) continue;
      enter = 0;
      exit = 1;
      if (!intersectAxis(
        start.x, direction.x,
        patch.x - patch.hw + 0.01, patch.x + patch.hw - 0.01
      )) continue;
      if (!intersectAxis(
        start.y, direction.y, 0, patch.height
      )) continue;
      if (!intersectAxis(
        start.z, direction.z,
        patch.z - patch.hd + 0.01, patch.z + patch.hd - 0.01
      )) continue;
      if (exit >= 0 && enter <= 1) return true;
    }
  }
  return false;
}

function navigationPositionIsClear(x, z, radius){
  return x >= -7.5 + radius && x <= 7.5 - radius &&
    z >= -6.5 + radius && z <= 6.5 - radius &&
    !collides(x, z, radius);
}

function navigationSegmentIsClear(x1, z1, x2, z2, radius){
  if (!navigationPositionIsClear(x1, z1, radius) ||
      !navigationPositionIsClear(x2, z2, radius)) return false;
  const dx = x2 - x1;
  const dz = z2 - z1;
  const intersectsExpandedRect = (x, z, hw, hd) => {
    const minX = x - hw - radius;
    const maxX = x + hw + radius;
    const minZ = z - hd - radius;
    const maxZ = z + hd + radius;
    let enter = 0;
    let exit = 1;
    if (Math.abs(dx) < 1e-9){
      if (x1 <= minX || x1 >= maxX) return false;
    } else {
      const a = (minX - x1) / dx;
      const b = (maxX - x1) / dx;
      enter = Math.max(enter, Math.min(a, b));
      exit = Math.min(exit, Math.max(a, b));
    }
    if (Math.abs(dz) < 1e-9){
      if (z1 <= minZ || z1 >= maxZ) return false;
    } else {
      const a = (minZ - z1) / dz;
      const b = (maxZ - z1) / dz;
      enter = Math.max(enter, Math.min(a, b));
      exit = Math.min(exit, Math.max(a, b));
    }
    return enter < exit && enter < 1 && exit > 0;
  };
  for (const obstacle of obstacles){
    if (intersectsExpandedRect(obstacle.x, obstacle.z, obstacle.hw, obstacle.hd)){
      return false;
    }
  }
  const range = terrainCellRange(
    (x1 + x2) * 0.5,
    (z1 + z2) * 0.5,
    Math.abs(x2 - x1) * 0.5,
    Math.abs(z2 - z1) * 0.5,
    radius
  );
  for (let row = range.rowMin; row <= range.rowMax; row++){
    for (let column = range.columnMin; column <= range.columnMax; column++){
      const patch = terrainPatchByCell[row * TERRAIN_GRID_COLUMNS + column];
      if (patch && patch.blocksNavigation &&
          intersectsExpandedRect(patch.x, patch.z, patch.hw, patch.hd)){
        return false;
      }
    }
  }
  return true;
}

function recoverNavigationPosition(position, radius, navigation){
  if (navigationPositionIsClear(position.x, position.z, radius)) return true;
  if (navigation.recoveryRetryAt > state.worldTime) return false;
  navigation.path = null;
  navigation.index = 0;
  navigation.invalid = true;
  navigation.retryAt = undefined;

  for (let distance = 0.08; distance <= 1.6; distance += 0.08){
    for (let direction = 0; direction < 32; direction++){
      const angle = direction * Math.PI / 16;
      const x = position.x + Math.cos(angle) * distance;
      const z = position.z + Math.sin(angle) * distance;
      if (!navigationPositionIsClear(x, z, radius)) continue;
      position.x = x;
      position.z = z;
      navigation.recoveryRetryAt = 0;
      return true;
    }
  }
  navigation.recoveryRetryAt = state.worldTime + 0.5;
  return false;
}

function findObstacleAvoidancePath(startX, startZ, targetX, targetZ, radius){
  const nodes = [{ x: startX, z: startZ }];
  const goalIndices = [];
  const addNode = (x, z, isGoal = false) => {
    if (!navigationPositionIsClear(x, z, radius)) return;
    let index = nodes.findIndex(node =>
      Math.hypot(node.x - x, node.z - z) < 0.04
    );
    if (index < 0){
      index = nodes.length;
      nodes.push({ x, z });
    }
    if (isGoal && !goalIndices.includes(index)) goalIndices.push(index);
  };

  if (navigationPositionIsClear(targetX, targetZ, radius)){
    addNode(targetX, targetZ, true);
  } else {
    for (let ring = 0; ring < 4; ring++){
      const distance = 0.45 + ring * 0.35;
      for (let direction = 0; direction < 16; direction++){
        const angle = direction * Math.PI / 8;
        addNode(
          targetX + Math.cos(angle) * distance,
          targetZ + Math.sin(angle) * distance,
          true
        );
      }
    }
  }

  const clearance = radius + 0.14;
  for (const obstacle of obstacles){
    const left = obstacle.x - obstacle.hw - clearance;
    const right = obstacle.x + obstacle.hw + clearance;
    const top = obstacle.z - obstacle.hd - clearance;
    const bottom = obstacle.z + obstacle.hd + clearance;
    addNode(left, top);
    addNode(left, bottom);
    addNode(right, top);
    addNode(right, bottom);
  }
  for (const rectangle of terrainNavigationRectangles()){
    const left = rectangle.x - rectangle.hw - clearance;
    const right = rectangle.x + rectangle.hw + clearance;
    const top = rectangle.z - rectangle.hd - clearance;
    const bottom = rectangle.z + rectangle.hd + clearance;
    addNode(left, top);
    addNode(left, bottom);
    addNode(right, top);
    addNode(right, bottom);
  }
  if (!goalIndices.length) return null;

  const edges = nodes.map(() => []);
  for (let i = 0; i < nodes.length; i++){
    for (let j = i + 1; j < nodes.length; j++){
      const a = nodes[i], b = nodes[j];
      if (!navigationSegmentIsClear(a.x, a.z, b.x, b.z, radius)) continue;
      const distance = Math.hypot(b.x - a.x, b.z - a.z);
      edges[i].push({ index: j, distance });
      edges[j].push({ index: i, distance });
    }
  }

  const distances = nodes.map(() => Infinity);
  const previous = nodes.map(() => -1);
  const visited = nodes.map(() => false);
  distances[0] = 0;
  for (let count = 0; count < nodes.length; count++){
    let current = -1;
    for (let i = 0; i < nodes.length; i++){
      if (!visited[i] &&
          (current < 0 || distances[i] < distances[current])) current = i;
    }
    if (current < 0 || !Number.isFinite(distances[current])) break;
    if (goalIndices.includes(current)) break;
    visited[current] = true;
    for (const edge of edges[current]){
      const candidate = distances[current] + edge.distance;
      if (candidate < distances[edge.index]){
        distances[edge.index] = candidate;
        previous[edge.index] = current;
      }
    }
  }

  let goal = -1;
  for (const index of goalIndices){
    if (goal < 0 || distances[index] < distances[goal]) goal = index;
  }
  if (goal < 0 || !Number.isFinite(distances[goal])) return null;
  const path = [];
  for (let index = goal; index > 0; index = previous[index]){
    if (index < 0) return null;
    path.push(nodes[index]);
  }
  path.reverse();
  return path;
}

function moveWithObstacleAvoidance(position, targetX, targetZ, maxDistance,
                                   radius, navigation){
  if (maxDistance <= 0) return false;
  if (!recoverNavigationPosition(position, radius, navigation)) return false;
  const dx = targetX - position.x;
  const dz = targetZ - position.z;
  const distance = Math.hypot(dx, dz);
  if (distance <= 0.001) return false;
  const step = Math.min(maxDistance, distance);
  const directX = position.x + dx / distance * step;
  const directZ = position.z + dz / distance * step;

  if (navigationSegmentIsClear(position.x, position.z, targetX, targetZ, radius)){
    navigation.path = null;
    navigation.invalid = false;
    navigation.retryAt = undefined;
    position.x = directX;
    position.z = directZ;
    return true;
  }

  const hasPath = !!(navigation.path && navigation.path.length);
  const targetMoved = hasPath &&
    Math.hypot(targetX - navigation.targetX, targetZ - navigation.targetZ) > 0.7;
  const retryFailedPath = !hasPath &&
    (navigation.retryAt === undefined || navigation.retryAt <= state.worldTime);
  if (navigation.invalid || targetMoved || retryFailedPath){
    navigation.path = findObstacleAvoidancePath(
      position.x, position.z, targetX, targetZ, radius
    );
    navigation.invalid = false;
    navigation.index = 0;
    navigation.targetX = targetX;
    navigation.targetZ = targetZ;
    navigation.retryAt = state.worldTime + 0.55;
  }
  if (!navigation.path || !navigation.path.length) return false;

  while (navigation.index < navigation.path.length){
    const waypoint = navigation.path[navigation.index];
    const waypointDistance = Math.hypot(
      waypoint.x - position.x, waypoint.z - position.z
    );
    if (waypointDistance <= Math.max(0.12, step * 0.8)){
      navigation.index++;
      continue;
    }
    if (!navigationSegmentIsClear(
      position.x, position.z, waypoint.x, waypoint.z, radius
    )){
      navigation.invalid = true;
      return false;
    }
    const travel = Math.min(step, waypointDistance);
    position.x += (waypoint.x - position.x) / waypointDistance * travel;
    position.z += (waypoint.z - position.z) / waypointDistance * travel;
    return true;
  }

  navigation.path = null;
  return false;
}

/* ---------- 音频 ---------- */
const audio = {
  ctx: null, master: null, muted: false, volume: 0.6,
  init(){
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : this.volume;
      this.master.connect(this.ctx.destination);
    } catch(e){}
  },
  setVolume(v){
    this.volume = clamp(v, 0, 1);
    if (this.master) this.master.gain.value = this.muted ? 0 : this.volume;
  },
  setMuted(m){
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : this.volume;
  },
  key(){
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'square';
    o.frequency.value = 1400 + Math.random() * 900;
    g.gain.setValueAtTime(0.012, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + 0.04);
  },
  step(){
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const buf = this.ctx.createBuffer(1, 1024, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = this.ctx.createBufferSource(); s.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 800;
    const g = this.ctx.createGain(); g.gain.value = 0.05;
    s.connect(f); f.connect(g); g.connect(this.master);
    s.start(t);
  },
  beep(freq, dur, vol, type){
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  },
  punch(){
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const buf = this.ctx.createBuffer(1, 4096, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 700);
    const s = this.ctx.createBufferSource(); s.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
    const g = this.ctx.createGain(); g.gain.value = 0.5;
    s.connect(f); f.connect(g); g.connect(this.master);
    s.start(t);
    const o = this.ctx.createOscillator(), g2 = this.ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.25);
    g2.gain.setValueAtTime(0.4, t);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g2); g2.connect(this.master);
    o.start(t); o.stop(t + 0.32);
  }
};

/* ---------- 全局引用 ---------- */
let scene, camera, renderer, clock;
const raycaster = new THREE.Raycaster();
raycaster.layers.enable(1);   // 准星射线也要能命中 UI 层（3D 弹窗按钮）
const CENTER = new THREE.Vector2(0, 0);
let interactables = [];
const deskScreens = [];   // 每台显示器的 { ctx, tex }，用于后续刷新
let actionE = null;       // E 键动作：交互（电脑/水杯/草稿纸/出口）
let actionF = null;       // V 键动作：干扰同学
let actionSpace = null;   // 准星指向目标时可用的攻击动作
let npcs = [], teacher = null;
let achTimer = null;

const hud = $('hud'), promptEl = $('prompt'), crosshair = $('crosshair');
const hudTimer = $('hudTimer'), hudScore = $('hudScore'), hudProbs = $('hudProbs');
const codeUI = $('codeUI'), codeArea = $('codeArea'), verdictEl = $('verdict');
const paperUI = $('paperUI'), paperCanvas = $('paperCanvas');
const corridorUI = $('corridorUI'), corrBar = $('corrBar');
const bathroomUI = $('bathroomUI'), bathBar = $('bathBar'),
      bathStepText = $('bathStepText'), bathHint = $('bathHint'),
      bathSub = $('bathSub'), bathDots = $('bathDots');
const endingUI = $('ending');
const toastStack = $('toastStack');
const spawnToastStack = $('spawnToastStack');
const pauseMenu = $('pauseMenu'), npcComputerUI = $('npcComputerUI');
const redFlash = $('redFlash');   // 受击闪红（出拳不再闪，只保留这一处）
const minimapWrap = $('minimapWrap');
const minimap = $('minimap'), mmCtx = minimap.getContext('2d');
const achNotify = $('achNotify');

/* ---------- 视角参数（FPS：指针锁定 + 鼠标视角） ---------- */
const SENS_MIN = 0.35, SENS_MAX = 3.5;   // 灵敏度档位（对应滑条 1~20）
const SENS_SCALE = 0.0011;               // 档位 → 弧度 / 像素
let mouseSens = 1.925, smoothAmount = 0.35, timeScale = 15;
let shakeEnabled = true;          // 紧张态镜头抖动（晕动症友好开关）
let guardWarningsEnabled = true;  // 保安队通报弹窗
let teacherWarningDialogsEnabled = true; // 监考老师警告弹窗
let finalVictoryPromptEnabled = true;     // 击倒全部保安后的提示弹窗
let bossChallengeEnabled = true;
let preBossEliteEnabled = false;
let bossBlindPromptEnabled = false;
let showFpsEnabled = true;
let autoDisableHitEffectsEnabled = true;
let lowFpsHitEffectsDisabled = false;
let bossTerrainSkillEnabled = true;
const BOSS_CHALLENGE_PRESETS = {
  easy: {
    checkerDifficulty: 0, initialHp: 10, bossHealth: 10,
    bossStaminaMax: 15, bossDifficulty: 'easy',
    bossEliteCountLimit: 2, bossEliteMaxChancePercent: 5
  },
  medium: {
    checkerDifficulty: 1, initialHp: 10, bossHealth: 20,
    bossStaminaMax: 10, bossDifficulty: 'normal',
    bossEliteCountLimit: 3, bossEliteMaxChancePercent: 7.5
  },
  hard: {
    checkerDifficulty: 2, initialHp: 10, bossHealth: 30,
    bossStaminaMax: 5, bossDifficulty: 'hard',
    bossEliteCountLimit: 5, bossEliteMaxChancePercent: 10
  },
  impossible: {
    checkerDifficulty: 3, initialHp: 5, bossHealth: 30,
    bossStaminaMax: 5, bossDifficulty: 'hard',
    bossEliteCountLimit: 5, bossEliteMaxChancePercent: 10
  },
  unbalanced: {
    checkerDifficulty: 4, initialHp: 5, bossHealth: 50,
    bossStaminaMax: 5, bossDifficulty: 'hard',
    bossEliteCountLimit: 5, bossEliteMaxChancePercent: 10
  }
};
let selectedBossChallengeMode = 'custom';
let bossChallengeVictory = false;
let customBossChallengeSettings = null;
let startAtBossEnabled = false;           // 开考时直接进入最终 Boss 战
let combatComputerClickGuardEnabled = false;
let eliteCooldownBarsEnabled = true;
let eliteCooldownCountdownEnabled = false;
let autoJumpEnabled = true;
let autoClickerEnabled = false;   // 按住左键时自动重复攻击
let autoClickIntervalMs = 50;     // 连点间隔（毫秒）
let motionBlurEnabled = true;     // 后期动态模糊（拖影）
const TOAST_MAX_PER_SIDE_MIN = 1, TOAST_MAX_PER_SIDE_MAX = 16,
  TOAST_MAX_PER_SIDE_DEFAULT = 8;
let toastMaxPerSide = TOAST_MAX_PER_SIDE_DEFAULT;
const BOSS_STAMINA_MIN = 1, BOSS_STAMINA_MAX = 30, BOSS_STAMINA_DEFAULT = 5;
let bossStaminaMax = BOSS_STAMINA_DEFAULT;
let bossStamina = BOSS_STAMINA_DEFAULT;
let bossStaminaRegenDelay = 0;
let bossStaminaExhausted = false;
const BOSS_ELITE_COUNT_MIN = 1, BOSS_ELITE_COUNT_MAX = 5, BOSS_ELITE_COUNT_DEFAULT = 1;
let bossEliteCountLimit = BOSS_ELITE_COUNT_DEFAULT;
const BOSS_ELITE_CHANCE_MIN = 0, BOSS_ELITE_CHANCE_MAX = 10, BOSS_ELITE_CHANCE_DEFAULT = 3;
let bossEliteMaxChancePercent = BOSS_ELITE_CHANCE_DEFAULT;
let yawTarget = 0, pitchTarget = 0;

function sliderToSens(v){ return SENS_MIN + ((v - 1) / 19) * (SENS_MAX - SENS_MIN); }
function sensToSlider(s){
  return Math.round(clamp((s - SENS_MIN) / (SENS_MAX - SENS_MIN), 0, 1) * 19) + 1;
}

const SETTINGS_KEY = 'oi_view_v8';
function normalizeCustomBossChallengeSettings(settings){
  if (!settings || typeof settings !== 'object') return null;
  if (typeof settings.initialHp !== 'number' ||
      typeof settings.bossHealth !== 'number' ||
      typeof settings.bossStaminaMax !== 'number' ||
      !['easy', 'normal', 'hard'].includes(settings.bossDifficulty) ||
      typeof settings.bossChallengeEnabled !== 'boolean' ||
      typeof settings.autoClickerEnabled !== 'boolean') return null;
  return {
    initialHp: Math.round(clamp(settings.initialHp, HP_MIN, HP_MAX)),
    bossHealth: Math.round(clamp(settings.bossHealth, BOSS_HP_MIN, BOSS_HP_MAX)),
    bossStaminaMax: Math.round(clamp(
      settings.bossStaminaMax, BOSS_STAMINA_MIN, BOSS_STAMINA_MAX
    )),
    bossDifficulty: settings.bossDifficulty,
    bossChallengeEnabled: settings.bossChallengeEnabled,
    autoClickerEnabled: settings.autoClickerEnabled,
    startAtBossEnabled: typeof settings.startAtBossEnabled === 'boolean'
      ? settings.startAtBossEnabled : startAtBossEnabled,
    bossEliteCountLimit: Math.round(clamp(
      typeof settings.bossEliteCountLimit === 'number'
        ? settings.bossEliteCountLimit : bossEliteCountLimit,
      BOSS_ELITE_COUNT_MIN, BOSS_ELITE_COUNT_MAX
    )),
    bossEliteMaxChancePercent: clamp(
      typeof settings.bossEliteMaxChancePercent === 'number'
        ? settings.bossEliteMaxChancePercent : bossEliteMaxChancePercent,
      BOSS_ELITE_CHANCE_MIN, BOSS_ELITE_CHANCE_MAX
    )
  };
}

function loadViewSettings(){
  try {
    const o = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    if (o.bossChallengeMode === 'custom' ||
        Object.prototype.hasOwnProperty.call(
          BOSS_CHALLENGE_PRESETS, o.bossChallengeMode
        )){
      selectedBossChallengeMode = o.bossChallengeMode;
    }
    if (typeof o.sens === 'number')      mouseSens = clamp(o.sens, SENS_MIN, SENS_MAX);
    /* 兼容旧存档：turn 字段当时存的是滑条位置 */
    else if (typeof o.turn === 'number') mouseSens = sliderToSens(clamp(o.turn, 1, 20));
    if (typeof o.smooth === 'number') smoothAmount = clamp(o.smooth, 0, 0.9);
    if (typeof o.time === 'number')   timeScale    = clamp(o.time, 1, 60);
    if (typeof o.shake === 'boolean') shakeEnabled = o.shake;
    if (typeof o.guardWarnings === 'boolean') guardWarningsEnabled = o.guardWarnings;
    if (typeof o.teacherWarningDialogs === 'boolean') teacherWarningDialogsEnabled = o.teacherWarningDialogs;
    if (typeof o.finalVictoryPrompt === 'boolean') finalVictoryPromptEnabled = o.finalVictoryPrompt;
    if (typeof o.bossChallengeEnabled === 'boolean') bossChallengeEnabled = o.bossChallengeEnabled;
    if (typeof o.preBossEliteEnabled === 'boolean') preBossEliteEnabled = o.preBossEliteEnabled;
    if (typeof o.bossBlindPromptEnabled === 'boolean') bossBlindPromptEnabled = o.bossBlindPromptEnabled;
    if (typeof o.showFpsEnabled === 'boolean') showFpsEnabled = o.showFpsEnabled;
    if (typeof o.autoDisableHitEffectsEnabled === 'boolean'){
      autoDisableHitEffectsEnabled = o.autoDisableHitEffectsEnabled;
    }
    if (typeof o.bossTerrainSkillEnabled === 'boolean'){
      bossTerrainSkillEnabled = o.bossTerrainSkillEnabled;
    }
    if (typeof o.startAtBoss === 'boolean') startAtBossEnabled = o.startAtBoss;
    if (typeof o.combatComputerClickGuard === 'boolean'){
      combatComputerClickGuardEnabled = o.combatComputerClickGuard;
    }
    if (typeof o.eliteCooldownBarsEnabled === 'boolean'){
      eliteCooldownBarsEnabled = o.eliteCooldownBarsEnabled;
    }
    if (typeof o.eliteCooldownCountdownEnabled === 'boolean'){
      eliteCooldownCountdownEnabled = o.eliteCooldownCountdownEnabled;
    }
    if (typeof o.autoJumpEnabled === 'boolean'){
      autoJumpEnabled = o.autoJumpEnabled;
    }
    if (typeof o.autoClicker === 'boolean') autoClickerEnabled = o.autoClicker;
    if (typeof o.autoClickIntervalMs === 'number'){
      autoClickIntervalMs = Math.round(clamp(o.autoClickIntervalMs, 1, 100));
    }
    if (typeof o.motionBlur === 'boolean') motionBlurEnabled = o.motionBlur;
    if (typeof o.toastMaxPerSide === 'number'){
      toastMaxPerSide = Math.round(clamp(
        o.toastMaxPerSide, TOAST_MAX_PER_SIDE_MIN, TOAST_MAX_PER_SIDE_MAX
      ));
    }
    if (o.activeSkill === 'researchBase'){
      researchBaseEnabled = true;
      selectedActiveSkill = Object.prototype.hasOwnProperty.call(
        PLAYER_ACTIVE_SKILL_COOLDOWN, o.researchBaseSkill
      ) ? o.researchBaseSkill : 'none';
    } else if (o.activeSkill === 'none' ||
        Object.prototype.hasOwnProperty.call(
          PLAYER_ACTIVE_SKILL_COOLDOWN, o.activeSkill
        )){
      researchBaseEnabled = false;
      selectedActiveSkill = o.activeSkill;
    }
    if (o.passiveSkill === 'mysteryGreedy' ||
        o.passiveSkill === 'simulationAnger' ||
        o.passiveSkill === 'energyCrystal' ||
        (o.passiveSkill === 'o2Optimization' &&
         selectedActiveSkill !== 'o3Optimization')){
      selectedPassiveSkill = o.passiveSkill;
    }
    if (typeof o.bossHealth === 'number'){
      bossHealthSetting = Math.round(clamp(o.bossHealth, BOSS_HP_MIN, BOSS_HP_MAX));
    }
    if (typeof o.bossStaminaMax === 'number'){
      bossStaminaMax = Math.round(clamp(o.bossStaminaMax, BOSS_STAMINA_MIN, BOSS_STAMINA_MAX));
      bossStamina = bossStaminaMax;
    }
    if (typeof o.bossEliteCountLimit === 'number'){
      bossEliteCountLimit = Math.round(clamp(
        o.bossEliteCountLimit, BOSS_ELITE_COUNT_MIN, BOSS_ELITE_COUNT_MAX
      ));
    }
    if (typeof o.bossEliteMaxChancePercent === 'number'){
      bossEliteMaxChancePercent = clamp(
        o.bossEliteMaxChancePercent, BOSS_ELITE_CHANCE_MIN, BOSS_ELITE_CHANCE_MAX
      );
    }
    if (['easy', 'normal', 'hard'].includes(o.bossDifficulty)){
      bossDifficulty = o.bossDifficulty;
    }
    if (typeof o.initialHp === 'number'){
      initialHp = Math.round(clamp(o.initialHp, HP_MIN, HP_MAX));
    }
    customBossChallengeSettings =
      normalizeCustomBossChallengeSettings(o.customBossChallengeSettings);
    if (typeof o.vol === 'number')    audio.volume = clamp(o.vol, 0, 1);
    if (typeof o.muted === 'boolean') audio.muted  = o.muted;
  } catch(e){}
}
function saveViewSettings(){
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({
      sens: mouseSens, smooth: smoothAmount, time: timeScale,
      vol: audio.volume, muted: audio.muted, shake: shakeEnabled,
      guardWarnings: guardWarningsEnabled,
      teacherWarningDialogs: teacherWarningDialogsEnabled,
      finalVictoryPrompt: finalVictoryPromptEnabled, startAtBoss: startAtBossEnabled,
      bossChallengeEnabled, preBossEliteEnabled, bossBlindPromptEnabled,
      showFpsEnabled, autoDisableHitEffectsEnabled,
      bossTerrainSkillEnabled,
      bossChallengeMode: selectedBossChallengeMode,
      customBossChallengeSettings,
      combatComputerClickGuard: combatComputerClickGuardEnabled,
      eliteCooldownBarsEnabled, eliteCooldownCountdownEnabled,
      autoJumpEnabled,
      autoClicker: autoClickerEnabled,
      autoClickIntervalMs, initialHp, motionBlur: motionBlurEnabled,
      toastMaxPerSide,
      bossHealth: bossHealthSetting, bossDifficulty, bossStaminaMax,
      bossEliteCountLimit, bossEliteMaxChancePercent,
      activeSkill: researchBaseEnabled ? 'researchBase' : selectedActiveSkill,
      researchBaseSkill: selectedActiveSkill,
      passiveSkill: selectedPassiveSkill
    }));
  } catch(e){}
}
function setBossStaminaMax(value){
  bossStaminaMax = Math.round(clamp(value, BOSS_STAMINA_MIN, BOSS_STAMINA_MAX));
  bossStamina = Math.min(bossStamina, bossStaminaMax);
  renderBossStamina();
}
/* 防抖：拖动滑块时避免每次 input 都同步写 localStorage */
let saveSettingsTimer = null;
function scheduleSaveViewSettings(){
  if (saveSettingsTimer) return;
  saveSettingsTimer = setTimeout(() => {
    saveSettingsTimer = null;
    saveViewSettings();
  }, 400);
}

function syncBossChallengeModeUI(){
  const isChallengeMode = selectedBossChallengeMode !== 'custom';
  const leaderboardButton = $('btnOpenLeaderboard');
  if (leaderboardButton){
    leaderboardButton.style.display = isChallengeMode ? 'block' : 'none';
  }
  const tabs = Array.from(
    document.querySelectorAll('[data-boss-challenge-mode]')
  );
  tabs.forEach(button => {
    const selected = button.dataset.bossChallengeMode === selectedBossChallengeMode;
    button.setAttribute('aria-selected', String(selected));
  });
  const selectedTab = tabs.find(button =>
    button.dataset.bossChallengeMode === selectedBossChallengeMode
  );
  const panel = $('startSettingsPanel');
  if (selectedTab && panel) panel.setAttribute('aria-labelledby', selectedTab.id);
  const lockedControls = [
    'bossChallengeToggleStart', 'bossChallengeToggle',
    'autoClickerToggleStart', 'autoClickerToggle',
    'initialHpSliderStart', 'initialHpNumberStart',
    'initialHpSlider', 'initialHpNumber',
    'bossHealthSliderStart', 'bossHealthNumberStart',
    'bossHealthSlider', 'bossHealthNumber',
    'bossStaminaSliderStart', 'bossStaminaNumberStart',
    'bossStaminaSlider', 'bossStaminaNumber',
    'bossDifficultyStart', 'bossDifficulty',
    'startAtBossToggleStart', 'startAtBossToggle',
    'bossEliteCountSliderStart', 'bossEliteCountSlider',
    'bossEliteChanceSliderStart', 'bossEliteChanceSlider'
  ];
  for (const id of lockedControls){
    const control = $(id);
    if (!control) continue;
    const row = control.closest('.setting-row');
    if (row) row.classList.toggle('challenge-locked', isChallengeMode);
    if ('disabled' in control) control.disabled = isChallengeMode;
    if (control.classList.contains('toggle')){
      control.setAttribute('aria-disabled', String(isChallengeMode));
    }
  }
}

function syncViewUI(){
  const tv = sensToSlider(mouseSens);
  const smv = Math.round(smoothAmount * 100);
  const volv = Math.round(audio.volume * 100);
  ['turnSliderStart', 'turnSlider'].forEach(id => { const e = $(id); if (e) e.value = tv; });
  ['turnValueStart', 'turnValue'].forEach(id => { const e = $(id); if (e) e.textContent = mouseSens.toFixed(1); });
  ['smoothSliderStart', 'smoothSlider'].forEach(id => { const e = $(id); if (e) e.value = smv; });
  ['smoothValueStart', 'smoothValue'].forEach(id => { const e = $(id); if (e) e.textContent = smv + '%'; });
  ['timeSliderStart', 'timeSlider'].forEach(id => { const e = $(id); if (e) e.value = timeScale; });
  ['timeValueStart', 'timeValue'].forEach(id => { const e = $(id); if (e) e.textContent = Math.round(timeScale) + '×'; });
  ['volSliderStart', 'volSlider'].forEach(id => { const e = $(id); if (e) e.value = volv; });
  ['volValueStart', 'volValue'].forEach(id => { const e = $(id); if (e) e.textContent = volv + '%'; });
  const mt = $('muteToggle');
  if (mt) mt.classList.toggle('on', !audio.muted);
  const st = $('shakeToggle');
  if (st) st.classList.toggle('on', shakeEnabled);
  const st2 = $('shakeToggleStart');
  if (st2) st2.classList.toggle('on', shakeEnabled);
  ['guardWarningsToggle', 'guardWarningsToggleStart'].forEach(id => {
    const e = $(id);
    if (e) e.classList.toggle('on', guardWarningsEnabled);
  });
  ['teacherWarningToggle', 'teacherWarningToggleStart'].forEach(id => {
    const e = $(id);
    if (e) e.classList.toggle('on', teacherWarningDialogsEnabled);
  });
  ['finalVictoryPromptToggle', 'finalVictoryPromptToggleStart'].forEach(id => {
    const e = $(id);
    if (e) e.classList.toggle('on', finalVictoryPromptEnabled);
  });
  ['startAtBossToggle', 'startAtBossToggleStart'].forEach(id => {
    const e = $(id);
    if (e) e.classList.toggle('on', startAtBossEnabled);
  });
  ['bossChallengeToggle', 'bossChallengeToggleStart'].forEach(id => {
    const e = $(id);
    if (e) e.classList.toggle('on', bossChallengeEnabled);
  });
  ['preBossEliteToggle', 'preBossEliteToggleStart'].forEach(id => {
    const e = $(id);
    if (e) e.classList.toggle('on', preBossEliteEnabled);
  });
  ['bossBlindPromptToggle', 'bossBlindPromptToggleStart'].forEach(id => {
    const e = $(id);
    if (e) e.classList.toggle('on', bossBlindPromptEnabled);
  });
  const showFpsToggle = $('showFpsToggleStart');
  if (showFpsToggle) showFpsToggle.classList.toggle('on', showFpsEnabled);
  const autoDisableHitEffectsToggle = $('autoDisableHitEffectsToggleStart');
  if (autoDisableHitEffectsToggle){
    autoDisableHitEffectsToggle.classList.toggle(
      'on', autoDisableHitEffectsEnabled
    );
  }
  const playerFps = $('playerFps');
  if (playerFps) playerFps.classList.toggle('hidden', !showFpsEnabled);
  ['bossTerrainSkillToggle', 'bossTerrainSkillToggleStart'].forEach(id => {
    const e = $(id);
    if (e) e.classList.toggle('on', bossTerrainSkillEnabled);
  });
  const combatComputerClickGuardToggle = $('combatComputerClickGuardToggleStart');
  if (combatComputerClickGuardToggle){
    combatComputerClickGuardToggle.classList.toggle('on', combatComputerClickGuardEnabled);
  }
  const eliteCooldownBarsToggle = $('eliteCooldownBarsToggleStart');
  if (eliteCooldownBarsToggle){
    eliteCooldownBarsToggle.classList.toggle('on', eliteCooldownBarsEnabled);
  }
  const eliteCooldownCountdownToggle = $('eliteCooldownCountdownToggleStart');
  if (eliteCooldownCountdownToggle){
    eliteCooldownCountdownToggle.classList.toggle('on', eliteCooldownCountdownEnabled);
  }
  const autoJumpToggle = $('autoJumpToggleStart');
  if (autoJumpToggle) autoJumpToggle.classList.toggle('on', autoJumpEnabled);
  ['bossHealthSliderStart', 'bossHealthSlider'].forEach(id => {
    const e = $(id);
    if (e) e.value = bossHealthSetting;
  });
  ['bossHealthNumberStart', 'bossHealthNumber'].forEach(id => {
    const e = $(id);
    if (e) e.value = bossHealthSetting;
  });
  ['bossStaminaSliderStart', 'bossStaminaSlider'].forEach(id => {
    const e = $(id);
    if (e) e.value = bossStaminaMax;
  });
  ['bossStaminaNumberStart', 'bossStaminaNumber'].forEach(id => {
    const e = $(id);
    if (e) e.value = bossStaminaMax;
  });
  ['bossEliteCountSliderStart', 'bossEliteCountSlider'].forEach(id => {
    const e = $(id);
    if (e) e.value = bossEliteCountLimit;
  });
  ['bossEliteCountValueStart', 'bossEliteCountValue'].forEach(id => {
    const e = $(id);
    if (e) e.textContent = `${bossEliteCountLimit} 只`;
  });
  ['bossEliteChanceSliderStart', 'bossEliteChanceSlider'].forEach(id => {
    const e = $(id);
    if (e) e.value = bossEliteMaxChancePercent;
  });
  ['bossEliteChanceValueStart', 'bossEliteChanceValue'].forEach(id => {
    const e = $(id);
    if (e) e.textContent = `${bossEliteMaxChancePercent.toFixed(1)}%/秒`;
  });
  const toastMaxPerSideSlider = $('toastMaxPerSideSliderStart');
  if (toastMaxPerSideSlider) toastMaxPerSideSlider.value = toastMaxPerSide;
  const toastMaxPerSideValue = $('toastMaxPerSideValueStart');
  if (toastMaxPerSideValue){
    toastMaxPerSideValue.textContent = `${toastMaxPerSide} 个/侧`;
  }
  ['bossDifficultyStart', 'bossDifficulty'].forEach(id => {
    const e = $(id);
    if (e) e.value = bossDifficulty;
  });
  const activeSkillStart = $('activeSkillStart');
  if (activeSkillStart){
    activeSkillStart.value = researchBaseEnabled
      ? 'researchBase' : selectedActiveSkill;
  }
  const researchBaseSkillRow = $('researchBaseSkillRow');
  if (researchBaseSkillRow){
    researchBaseSkillRow.classList.toggle('hidden', !researchBaseEnabled);
  }
  const researchBaseSkillStart = $('researchBaseSkillStart');
  if (researchBaseSkillStart){
    researchBaseSkillStart.value = selectedActiveSkill;
  }
  const passiveSkillStart = $('passiveSkillStart');
  if (passiveSkillStart) passiveSkillStart.value = selectedPassiveSkill;
  ['autoClickerToggle', 'autoClickerToggleStart'].forEach(id => {
    const e = $(id);
    if (e) e.classList.toggle('on', autoClickerEnabled);
  });
  ['motionBlurToggle', 'motionBlurToggleStart'].forEach(id => {
    const e = $(id);
    if (e) e.classList.toggle('on', motionBlurEnabled);
  });
  ['autoClickIntervalStart', 'autoClickInterval'].forEach(id => {
    const e = $(id);
    if (e) e.value = autoClickIntervalMs;
  });
  ['autoClickIntervalNumberStart', 'autoClickIntervalNumber'].forEach(id => {
    const e = $(id);
    if (e) e.value = autoClickIntervalMs;
  });
  ['initialHpSliderStart', 'initialHpSlider'].forEach(id => {
    const e = $(id);
    if (e) e.value = initialHp;
  });
  ['initialHpNumberStart', 'initialHpNumber'].forEach(id => {
    const e = $(id);
    if (e) e.value = initialHp;
  });
  syncBossChallengeModeUI();
}
