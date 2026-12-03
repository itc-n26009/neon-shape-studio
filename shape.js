// ========================================
// NEON SHAPE STUDIO - GALAXY EDITION
// ========================================

const $ = (id) => document.getElementById(id);

const canvas = $("canvas");
const ctx = canvas.getContext("2d");

const W = canvas.width;
const H = canvas.height;

let shapes = [];
let currentShape = "circle";
let mode = "draw";

const colors = [
  "#a855f7",
  "#22d3ee",
  "#f472b6",
  "#34d399",
  "#facc15",
  "#ffffff",
];

const types = [
  "circle",
  "rectangle",
  "triangle",
  "star",
  "hexagon",
  "heart",
];

// ========================================
// 基本クラス
// ========================================

class Shape {
  #size;
  #opacity;

  constructor(x, y, size, color, opacity, rotation, glow) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.color = color;
    this.opacity = opacity;
    this.rotation = rotation;
    this.glow = glow;

    this.vx = (Math.random() - 0.5) * 3;
    this.vy = (Math.random() - 0.5) * 3;
  }

  get size() {
    return this.#size;
  }

  set size(value) {
    this.#size = Math.max(10, Math.min(120, value));
  }

  get opacity() {
    return this.#opacity;
  }

  set opacity(value) {
    this.#opacity = Math.max(0.1, Math.min(1, value));
  }

  move(dx, dy) {
    this.x += dx;
    this.y += dy;
  }

  static randomColor() {
    return colors[Math.floor(Math.random() * colors.length)];
  }

  static randomSize() {
    return 20 + Math.random() * 40;
  }

  path(ctx) {
    // 子クラスでオーバーライド
  }

  draw(ctx) {
    ctx.save();

    ctx.translate(this.x, this.y);
    ctx.rotate((this.rotation * Math.PI) / 180);

    ctx.shadowColor = this.color;
    ctx.shadowBlur = this.glow;
    ctx.strokeStyle = this.color;
    ctx.fillStyle = this.color;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = "round";

    ctx.beginPath();
    this.path(ctx);

    ctx.globalAlpha = this.opacity * 0.18;
    ctx.fill();

    ctx.globalAlpha = this.opacity;
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.globalAlpha = this.opacity * 0.65;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 0.7;
    ctx.stroke();

    ctx.restore();
  }
}

// ========================================
// 円
// ========================================

class Circle extends Shape {
  static randomRadius() {
    return 10 + Math.floor(Math.random() * 31);
  }

  path(ctx) {
    ctx.arc(0, 0, this.size, 0, Math.PI * 2);
  }
}

// ========================================
// 四角
// ========================================

class Rectangle extends Shape {
  path(ctx) {
    const s = this.size;

    ctx.rect(-s, -s, s * 2, s * 2);
  }
}

// ========================================
// 三角
// ========================================

class Triangle extends Shape {
  path(ctx) {
    const s = this.size;

    ctx.moveTo(0, -s);
    ctx.lineTo(s * 0.866, s * 0.5);
    ctx.lineTo(-s * 0.866, s * 0.5);
    ctx.closePath();
  }
}

// ========================================
// 星
// ========================================

class Star extends Shape {
  path(ctx) {
    for (let i = 0; i < 10; i++) {
      const angle = (i * Math.PI) / 5 - Math.PI / 2;
      const radius = i % 2 === 0
        ? this.size
        : this.size * 0.42;

      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }

    ctx.closePath();
  }
}

// ========================================
// 六角形
// ========================================

class Hexagon extends Shape {
  path(ctx) {
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3;
      const x = Math.cos(angle) * this.size;
      const y = Math.sin(angle) * this.size;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }

    ctx.closePath();
  }
}

// ========================================
// ハート
// ========================================

class Heart extends Shape {
  path(ctx) {
    const s = this.size;

    ctx.moveTo(0, s * 0.85);

    ctx.bezierCurveTo(
      -s * 2, -s * 0.4,
      -s * 0.65, -s * 1.6,
      0, -s * 0.45
    );

    ctx.bezierCurveTo(
      s * 0.65, -s * 1.6,
      s * 2, -s * 0.4,
      0, s * 0.85
    );

    ctx.closePath();
  }
}

// ========================================
// 図形生成
// ========================================

const shapeClasses = {
  circle: Circle,
  rectangle: Rectangle,
  triangle: Triangle,
  star: Star,
  hexagon: Hexagon,
  heart: Heart,
};

function createShape(type, x, y, options = {}) {
  const ShapeClass = shapeClasses[type];

  return new ShapeClass(
    x,
    y,
    options.size ?? Number($("size").value),
    options.color ?? $("color").value,
    options.opacity ?? Number($("opacity").value) / 100,
    options.rotation ?? Number($("rotation").value),
    options.glow ?? Number($("glow").value)
  );
}

// ========================================
// 星空生成
// ========================================

const stars = Array.from({ length: 240 }, () => ({
  x: Math.random() * W,
  y: Math.random() * H,
  radius: Math.random() * 1.5 + 0.2,
  alpha: Math.random() * 0.7 + 0.2,
  phase: Math.random() * Math.PI * 2,
}));

// ========================================
// 背景描画
// ========================================

function drawBackground(time) {
  const background = $("background").value;

  const themes = {
    galaxy: ["#30134d", "#101c38", "#07050f"],
    cyberpunk: ["#451047", "#06364a", "#090611"],
    midnight: ["#101e40", "#0b1530", "#030712"],
    void: ["#101010", "#080808", "#000000"],
  };

  const theme = themes[background];

  ctx.fillStyle = theme[2];
  ctx.fillRect(0, 0, W, H);

  const gradient1 = ctx.createRadialGradient(
    W * 0.25, H * 0.25, 0,
    W * 0.25, H * 0.25, W * 0.65
  );

  gradient1.addColorStop(0, theme[0]);
  gradient1.addColorStop(1, "transparent");

  ctx.fillStyle = gradient1;
  ctx.fillRect(0, 0, W, H);

  const gradient2 = ctx.createRadialGradient(
    W * 0.85, H * 0.8, 0,
    W * 0.85, H * 0.8, W * 0.5
  );

  gradient2.addColorStop(0, theme[1]);
  gradient2.addColorStop(1, "transparent");

  ctx.fillStyle = gradient2;
  ctx.fillRect(0, 0, W, H);

  if (background !== "void") {
    stars.forEach((star) => {
      ctx.beginPath();

      ctx.globalAlpha =
        star.alpha *
        (0.75 + Math.sin(time * 0.001 + star.phase) * 0.25);

      ctx.fillStyle = "#e9d5ff";

      ctx.arc(
        star.x,
        star.y,
        star.radius,
        0,
        Math.PI * 2
      );

      ctx.fill();
    });

    ctx.globalAlpha = 1;
  }

  if ($("grid").checked) {
    drawGrid();
  }
}

function drawGrid() {
  ctx.save();

  ctx.strokeStyle = "rgba(168, 85, 247, 0.09)";
  ctx.lineWidth = 1;
  ctx.beginPath();

  for (let x = 0; x <= W; x += 40) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
  }

  for (let y = 0; y <= H; y += 40) {
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
  }

  ctx.stroke();
  ctx.restore();
}

// ========================================
// 図形選択ボタン
// ========================================

document.querySelectorAll(".shape-btn").forEach((button) => {
  button.addEventListener("click", () => {
    currentShape = button.dataset.shape;

    document.querySelectorAll(".shape-btn").forEach((b) => {
      b.classList.toggle("active", b === button);
    });

    setMode("draw");
  });
});

// ========================================
// カラーパレット
// ========================================

document.querySelectorAll("[data-color]").forEach((button) => {
  button.addEventListener("click", () => {
    $("color").value = button.dataset.color;
  });
});

// ========================================
// スライダー
// ========================================

const controls = [
  ["size", "sizeValue", ""],
  ["opacity", "opacityValue", "%"],
  ["rotation", "rotationValue", "°"],
  ["glow", "glowValue", ""],
];

controls.forEach(([id, output, suffix]) => {
  $(id).addEventListener("input", () => {
    $(output).textContent = $(id).value + suffix;
  });
});

// ========================================
// モード切り替え
// ========================================

function setMode(value) {
  mode = value;

  $("drawMode").classList.toggle("active", mode === "draw");
  $("selectMode").classList.toggle("active", mode === "select");

  $("modeStatus").textContent =
    mode === "draw" ? "DRAW MODE" : "SELECT MODE";

  canvas.style.cursor =
    mode === "draw" ? "crosshair" : "grab";
}

$("drawMode").onclick = () => setMode("draw");
$("selectMode").onclick = () => setMode("select");

// ========================================
// マウス座標
// ========================================

function getPosition(event) {
  const rect = canvas.getBoundingClientRect();

  return {
    x: (event.clientX - rect.left) * W / rect.width,
    y: (event.clientY - rect.top) * H / rect.height,
  };
}

canvas.addEventListener("pointermove", (event) => {
  const { x, y } = getPosition(event);

  $("coordinates").textContent =
    `X: ${Math.round(x)} / Y: ${Math.round(y)}`;
});

canvas.addEventListener("pointerdown", (event) => {
  if (mode !== "draw" || event.button !== 0) return;

  const { x, y } = getPosition(event);

  shapes.push(createShape(currentShape, x, y));
});

// ========================================
// ランダム生成
// ========================================

$("random").addEventListener("click", () => {
  for (let i = 0; i < 10; i++) {
    const type = types[Math.floor(Math.random() * types.length)];

    shapes.push(
      createShape(
        type,
        80 + Math.random() * (W - 160),
        80 + Math.random() * (H - 160),
        {
          size: type === "circle"
            ? Circle.randomRadius()
            : Shape.randomSize(),
          color: Shape.randomColor(),
          rotation: Math.random() * 360,
          opacity: 0.8,
          glow: 25,
        }
      )
    );
  }
});

// ========================================
// 全消去
// ========================================

$("clear").addEventListener("click", () => {
  shapes = [];
});

// ========================================
// 初期図形
// ========================================

types.forEach((type, i) => {
  shapes.push(
    createShape(
      type,
      200 + (i % 3) * 300,
      200 + Math.floor(i / 3) * 300,
      {
        size: 65,
        color: colors[i],
        opacity: 0.9,
        rotation: type === "rectangle" ? 15 : 0,
        glow: 25,
      }
    )
  );
});

// ========================================
// 描画ループ・FPS計測
// ========================================

let frames = 0;
let lastFpsTime = performance.now();

function animate(time) {
  drawBackground(time);

  shapes.forEach((shape) => {
    shape.draw(ctx);
  });

  $("objectCount").textContent =
    String(shapes.length).padStart(2, "0");

  frames++;

  if (time - lastFpsTime >= 1000) {
    $("fps").textContent = Math.round(
      frames * 1000 / (time - lastFpsTime)
    );

    frames = 0;
    lastFpsTime = time;
  }

  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);

// ========================================
// STEP 4 - EDITING ENGINE
// ========================================

let selectedShape = null;
let dragging = false;
let dragPosition = null;
let dragPointer = null;

const undoStack = [];
const redoStack = [];

const HISTORY_LIMIT = 50;

// ========================================
// 履歴管理
// ========================================

function snapshot() {
  return JSON.stringify(
    shapes.map((shape) => ({
      type: types.find(
        (type) => shape.constructor === shapeClasses[type]
      ),
      x: shape.x,
      y: shape.y,
      size: shape.size,
      color: shape.color,
      opacity: shape.opacity,
      rotation: shape.rotation,
      glow: shape.glow,
      vx: shape.vx,
      vy: shape.vy,
    }))
  );
}

let lastSnapshot = snapshot();

function commitHistory() {
  const current = snapshot();

  if (current === lastSnapshot) return;

  undoStack.push(lastSnapshot);

  if (undoStack.length > HISTORY_LIMIT) {
    undoStack.shift();
  }

  redoStack.length = 0;
  lastSnapshot = current;

  updateHistoryButtons();
}

function restoreSnapshot(data) {
  shapes = JSON.parse(data).map((item) => {
    const shape = createShape(
      item.type,
      item.x,
      item.y,
      item
    );

    shape.vx = item.vx;
    shape.vy = item.vy;

    return shape;
  });

  selectedShape = null;
  dragging = false;
  dragPointer = null;

  lastSnapshot = snapshot();

  updateHistoryButtons();
}

function updateHistoryButtons() {
  $("undo").disabled = undoStack.length === 0;
  $("redo").disabled = redoStack.length === 0;
}

function undo() {
  commitHistory();

  if (!undoStack.length) return;

  redoStack.push(snapshot());

  restoreSnapshot(undoStack.pop());
}

function redo() {
  if (!redoStack.length) return;

  undoStack.push(snapshot());

  restoreSnapshot(redoStack.pop());
}

$("undo").onclick = undo;
$("redo").onclick = redo;

// ========================================
// 図形の当たり判定
// ========================================

function hitTest(shape, x, y) {
  ctx.save();

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.translate(shape.x, shape.y);
  ctx.rotate(shape.rotation * Math.PI / 180);

  ctx.beginPath();

  shape.path(ctx);

  ctx.lineWidth = 12;

  const hit =
    ctx.isPointInPath(x, y) ||
    ctx.isPointInStroke(x, y);

  ctx.restore();

  return hit;
}

function findShape(x, y) {
  for (let i = shapes.length - 1; i >= 0; i--) {
    if (hitTest(shapes[i], x, y)) {
      return shapes[i];
    }
  }

  return null;
}

// ========================================
// 選択した図形の情報を表示
// ========================================

function syncProperties() {
  if (!selectedShape) return;

  $("color").value = selectedShape.color;
  $("size").value = Math.round(selectedShape.size);

  $("opacity").value =
    Math.round(selectedShape.opacity * 100);

  $("rotation").value =
    Math.round(
      (selectedShape.rotation % 360 + 360) % 360
    );

  $("glow").value = selectedShape.glow;

  controls.forEach(([id, output, suffix]) => {
    $(output).textContent = $(id).value + suffix;
  });
}

function selectShape(shape) {
  selectedShape = shape;

  syncProperties();

  $("modeStatus").textContent = shape
    ? `SELECTED: ${shape.constructor.name.toUpperCase()}`
    : "SELECT MODE";
}

// ========================================
// ドラッグ操作
// ========================================

canvas.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;

  if (mode === "draw") {
    selectedShape = null;
    commitHistory();
    return;
  }

  const { x, y } = getPosition(event);

  selectShape(findShape(x, y));

  if (!selectedShape) return;

  dragging = true;
  dragPosition = { x, y };
  dragPointer = event.pointerId;

  canvas.setPointerCapture(event.pointerId);

  canvas.style.cursor = "grabbing";
});

canvas.addEventListener("pointermove", (event) => {
  if (mode !== "select") return;

  const { x, y } = getPosition(event);

  if (dragging && selectedShape) {
    if (event.pointerId !== dragPointer) return;

    selectedShape.move(
      x - dragPosition.x,
      y - dragPosition.y
    );

    dragPosition = { x, y };

    return;
  }

  canvas.style.cursor = findShape(x, y)
    ? "grab"
    : "default";
});

function finishDrag(event) {
  if (!dragging) return;
  if (event.pointerId !== dragPointer) return;

  dragging = false;
  dragPosition = null;
  dragPointer = null;

  canvas.style.cursor =
    mode === "select" ? "grab" : "crosshair";

  commitHistory();
}

canvas.addEventListener("pointerup", finishDrag);
canvas.addEventListener("pointercancel", finishDrag);
canvas.addEventListener("lostpointercapture", finishDrag);

// ========================================
// 選択済み図形のプロパティ変更
// ========================================

function updateSelectedProperty(id) {
  if (mode !== "select" || !selectedShape) return;

  switch (id) {
    case "color":
      selectedShape.color = $("color").value;
      break;

    case "size":
      selectedShape.size = Number($("size").value);
      break;

    case "opacity":
      selectedShape.opacity =
        Number($("opacity").value) / 100;
      break;

    case "rotation":
      selectedShape.rotation =
        Number($("rotation").value);
      break;

    case "glow":
      selectedShape.glow = Number($("glow").value);
      break;
  }
}

["color", "size", "opacity", "rotation", "glow"]
  .forEach((id) => {
    $(id).addEventListener("input", () => {
      updateSelectedProperty(id);
    });

    $(id).addEventListener("change", commitHistory);
  });

document.querySelectorAll("[data-color]")
  .forEach((button) => {
    button.addEventListener("click", () => {
      updateSelectedProperty("color");
      commitHistory();
    });
  });

// ========================================
// ホイールで拡大・縮小
// ========================================

canvas.addEventListener("wheel", (event) => {
  if (mode !== "select" || !selectedShape) return;

  event.preventDefault();

  selectedShape.size += event.deltaY < 0 ? 5 : -5;

  syncProperties();

  commitHistory();
}, { passive: false });

// ========================================
// 選択した図形の削除
// ========================================

function deleteSelected() {
  if (!selectedShape) return;

  shapes = shapes.filter(
    (shape) => shape !== selectedShape
  );

  selectedShape = null;

  $("modeStatus").textContent = "SELECT MODE";

  commitHistory();
}

$("delete").onclick = deleteSelected;

// ========================================
// ランダム生成・全消去の履歴
// ========================================

$("random").addEventListener("click", commitHistory);

$("clear").addEventListener("click", () => {
  selectedShape = null;
  commitHistory();
});

// ========================================
// モード切り替えの拡張
// ========================================

const originalSetMode = setMode;

setMode = function (value) {
  originalSetMode(value);

  if (value === "draw") {
    selectedShape = null;
  }
};

// ========================================
// 選択枠の描画
// ========================================

function drawSelection(shape) {
  ctx.save();

  ctx.translate(shape.x, shape.y);
  ctx.rotate(shape.rotation * Math.PI / 180);

  const padding = shape.size * 1.2 + 10;

  ctx.strokeStyle = "#22d3ee";
  ctx.lineWidth = 1.5;
  ctx.shadowColor = "#22d3ee";
  ctx.shadowBlur = 8;

  ctx.setLineDash([6, 5]);

  ctx.strokeRect(
    -padding,
    -padding,
    padding * 2,
    padding * 2
  );

  ctx.setLineDash([]);

  ctx.fillStyle = "#22d3ee";

  [
    [-padding, -padding],
    [padding, -padding],
    [-padding, padding],
    [padding, padding],
  ].forEach(([x, y]) => {
    ctx.fillRect(x - 3, y - 3, 6, 6);
  });

  ctx.restore();

  ctx.save();

  ctx.fillStyle = "#67e8f9";
  ctx.font = "12px monospace";
  ctx.textAlign = "center";

  ctx.fillText(
    shape.constructor.name.toUpperCase(),
    shape.x,
    shape.y - padding - 18
  );

  ctx.restore();
}

// ========================================
// 描画エンジンに選択枠を追加
// ========================================

const originalDraw = Shape.prototype.draw;

Shape.prototype.draw = function (ctx) {
  originalDraw.call(this, ctx);

  if (this === selectedShape && mode === "select") {
    drawSelection(this);
  }
};

// ========================================
// キーボードショートカット
// ========================================

document.addEventListener("keydown", (event) => {
  if (
    ["INPUT", "TEXTAREA", "SELECT", "BUTTON"]
      .includes(event.target.tagName) ||
    event.target.isContentEditable
  ) {
    return;
  }

  const key = event.key.toLowerCase();

  if (event.ctrlKey || event.metaKey) {
    if (key === "z") {
      event.preventDefault();

      event.shiftKey ? redo() : undo();
    }

    if (key === "y") {
      event.preventDefault();
      redo();
    }

    return;
  }

  if (key === "d") setMode("draw");
  if (key === "v") setMode("select");

  if (key === "delete" || key === "backspace") {
    event.preventDefault();
    deleteSelected();
  }

  if (key === "escape") {
    selectedShape = null;
    setMode("select");
  }

  if (!selectedShape) return;

  const step = event.shiftKey ? 10 : 2;

  const moves = {
    arrowup: [0, -step],
    arrowdown: [0, step],
    arrowleft: [-step, 0],
    arrowright: [step, 0],
  };

  if (moves[key]) {
    event.preventDefault();

    selectedShape.move(...moves[key]);

    commitHistory();
  }
});

updateHistoryButtons();

// ========================================
// STEP 5 - GALAXY PHYSICS ENGINE
// ========================================

const particles = [];
const trails = [];

const MAX_PARTICLES = 500;
const MAX_TRAILS = 40;

let lastPhysicsTime = 0;

// ========================================
// パーティクルクラス
// ========================================

class Particle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.color = color;

    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * 5;

    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;

    this.life = 1;
    this.decay = 0.015 + Math.random() * 0.025;
    this.radius = 1 + Math.random() * 3;
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    this.vx *= Math.pow(0.98, dt);
    this.vy *= Math.pow(0.98, dt);

    this.life -= this.decay * dt;
  }

  draw(ctx) {
    ctx.save();

    ctx.globalAlpha = Math.max(0, this.life);
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 12;

    ctx.beginPath();

    ctx.arc(
      this.x,
      this.y,
      this.radius,
      0,
      Math.PI * 2
    );

    ctx.fill();
    ctx.restore();
  }
}

function burst(x, y, color, count = 20) {
  if (!$("particles").checked) return;

  for (let i = 0; i < count; i++) {
    if (particles.length >= MAX_PARTICLES) {
      particles.shift();
    }

    particles.push(new Particle(x, y, color));
  }
}

function updateParticles(dt) {
  if (!$("particles").checked) {
    particles.length = 0;
    return;
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update(dt);

    if (particles[i].life <= 0) {
      particles.splice(i, 1);
    }
  }
}

function drawParticles() {
  particles.forEach((particle) => {
    particle.draw(ctx);
  });
}

// ========================================
// カーソルの光の残像
// ========================================

canvas.addEventListener("pointermove", (event) => {
  if (!$("trail").checked) return;

  const { x, y } = getPosition(event);

  trails.push({
    x,
    y,
    color: $("color").value,
    life: 1,
  });

  if (trails.length > MAX_TRAILS) {
    trails.shift();
  }
});

function updateTrails(dt) {
  if (!$("trail").checked) {
    trails.length = 0;
    return;
  }

  for (let i = trails.length - 1; i >= 0; i--) {
    trails[i].life -= 0.045 * dt;

    if (trails[i].life <= 0) {
      trails.splice(i, 1);
    }
  }
}

function drawTrails() {
  ctx.save();

  trails.forEach((trail, i) => {
    if (i === 0) return;

    const previous = trails[i - 1];

    const distance = Math.hypot(
      trail.x - previous.x,
      trail.y - previous.y
    );

    if (distance > 100) return;

    ctx.globalAlpha = trail.life * 0.75;
    ctx.strokeStyle = trail.color;
    ctx.shadowColor = trail.color;
    ctx.shadowBlur = 18;
    ctx.lineWidth = Math.max(1, trail.life * 7);
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(previous.x, previous.y);
    ctx.lineTo(trail.x, trail.y);
    ctx.stroke();
  });

  ctx.restore();
}

// ========================================
// 衝突判定用の半径
// ========================================

function collisionRadius(shape) {
  if (shape instanceof Rectangle) {
    return shape.size * Math.SQRT2;
  }

  if (shape instanceof Heart) {
    return shape.size * 1.25;
  }

  return shape.size;
}

// ========================================
// 壁との衝突
// ========================================

function bounceWalls(shape) {
  const radius = collisionRadius(shape);

  let bounced = false;

  if (shape.x - radius < 0) {
    shape.x = radius;
    shape.vx = Math.abs(shape.vx);
    bounced = true;
  }

  if (shape.x + radius > W) {
    shape.x = W - radius;
    shape.vx = -Math.abs(shape.vx);
    bounced = true;
  }

  if (shape.y - radius < 0) {
    shape.y = radius;
    shape.vy = Math.abs(shape.vy);
    bounced = true;
  }

  if (shape.y + radius > H) {
    shape.y = H - radius;
    shape.vy = -Math.abs(shape.vy);
    bounced = true;
  }

  if (bounced) {
    burst(shape.x, shape.y, shape.color, 8);
  }
}

// ========================================
// 図形同士の衝突
// ========================================

function collide(a, b) {
  if (a === selectedShape || b === selectedShape) {
    return;
  }

  let dx = b.x - a.x;
  let dy = b.y - a.y;

  let distance = Math.hypot(dx, dy);

  const minimum =
    collisionRadius(a) + collisionRadius(b);

  if (distance >= minimum) return;

  if (distance < 0.001) {
    dx = 0.001;
    dy = 0;
    distance = 0.001;
  }

  const nx = dx / distance;
  const ny = dy / distance;

  const overlap = minimum - distance;

  a.move(-nx * overlap / 2, -ny * overlap / 2);
  b.move(nx * overlap / 2, ny * overlap / 2);

  const relativeVelocity =
    (b.vx - a.vx) * nx +
    (b.vy - a.vy) * ny;

  if (relativeVelocity >= 0) return;

  const restitution = 0.98;

  const impulse =
    -(1 + restitution) * relativeVelocity / 2;

  a.vx -= impulse * nx;
  a.vy -= impulse * ny;

  b.vx += impulse * nx;
  b.vy += impulse * ny;

  const x = (a.x + b.x) / 2;
  const y = (a.y + b.y) / 2;

  burst(x, y, a.color, 12);
  burst(x, y, b.color, 12);
}

// ========================================
// 物理演算
// ========================================

function updatePhysics(dt) {
  const floating = $("floating").checked;
  const physics = $("physics").checked;

  $("engineStatus").textContent =
    physics ? "ACTIVE" : floating ? "FLOAT" : "READY";

  if (!floating && !physics) return;

  shapes.forEach((shape) => {
    if (shape === selectedShape) return;

    shape.move(shape.vx * dt, shape.vy * dt);

    if (floating) {
      shape.rotation =
        (shape.rotation + 0.25 * dt) % 360;
    }

    bounceWalls(shape);
  });

  if (physics) {
    for (let i = 0; i < shapes.length; i++) {
      for (let j = i + 1; j < shapes.length; j++) {
        collide(shapes[i], shapes[j]);
      }
    }

    shapes.forEach((shape) => {
      if (shape !== selectedShape) {
        bounceWalls(shape);
      }
    });
  }
}

// ========================================
// 図形生成時のエフェクト
// ========================================

canvas.addEventListener("pointerdown", (event) => {
  if (mode !== "draw" || event.button !== 0) {
    return;
  }

  const { x, y } = getPosition(event);

  burst(x, y, $("color").value, 25);
});

$("random").addEventListener("click", () => {
  shapes.slice(-10).forEach((shape) => {
    burst(shape.x, shape.y, shape.color, 10);
  });
});

$("clear").addEventListener("click", () => {
  particles.length = 0;
  trails.length = 0;
});

// ========================================
// アニメーションと履歴の競合防止
// ========================================

const previousUndo = undo;
const previousRedo = redo;

undo = function () {
  $("floating").checked = false;
  $("physics").checked = false;

  lastSnapshot = snapshot();

  previousUndo();
};

redo = function () {
  $("floating").checked = false;
  $("physics").checked = false;

  previousRedo();
};

$("undo").onclick = undo;
$("redo").onclick = redo;

// ========================================
// 描画ループにエフェクトを統合
// ========================================

const previousDrawBackground = drawBackground;

drawBackground = function (time) {
  const dt = lastPhysicsTime
    ? Math.min((time - lastPhysicsTime) / 16.667, 2)
    : 1;

  lastPhysicsTime = time;

  updatePhysics(dt);
  updateParticles(dt);
  updateTrails(dt);

  previousDrawBackground(time);

  drawTrails();
  drawParticles();

  // 自動アニメーションは編集履歴に含めない
  if (
    ($("floating").checked || $("physics").checked)
    && !dragging
  ) {
    lastSnapshot = snapshot();
  }
};

// ========================================
// 追加キーボードショートカット
// ========================================

document.addEventListener("keydown", (event) => {
  if (
    ["INPUT", "TEXTAREA", "SELECT", "BUTTON"]
      .includes(event.target.tagName) ||
    event.target.isContentEditable ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey
  ) {
    return;
  }

  const key = event.key.toLowerCase();

  if (key === " ") {
    event.preventDefault();

    $("floating").checked =
      !$("floating").checked;

    return;
  }

  if (key === "r") {
    $("random").click();
    return;
  }

  if (!selectedShape || mode !== "select") {
    return;
  }

  switch (key) {
    case "+":
    case "=":
      selectedShape.size += 5;
      break;

    case "-":
      selectedShape.size -= 5;
      break;

    case "q":
      selectedShape.rotation =
        (selectedShape.rotation + 345) % 360;
      break;

    case "e":
      selectedShape.rotation =
        (selectedShape.rotation + 15) % 360;
      break;

    default:
      return;
  }

  event.preventDefault();

  syncProperties();
  commitHistory();
});

// ========================================
// STEP 6 - FINAL SYSTEM
// ========================================

// 通知システム

let notificationTimer;

function notify(message) {
  let toast = document.getElementById("toast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(notificationTimer);

  notificationTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

// ========================================
// PNG画像保存
// ========================================

$("save").onclick = () => {
  const previousSelection = selectedShape;

  selectedShape = null;

  try {
    previousDrawBackground(performance.now());

    shapes.forEach((shape) => {
      shape.draw(ctx);
    });

    const link = document.createElement("a");

    const timestamp = new Date()
      .toISOString()
      .replace(/[:.]/g, "-");

    link.download = `neon-galaxy-${timestamp}.png`;
    link.href = canvas.toDataURL("image/png");

    link.click();

    notify("✓ PNG DOWNLOAD STARTED");
  } catch (error) {
    notify("IMAGE EXPORT FAILED");
    console.error(error);
  } finally {
    selectedShape = previousSelection;
  }
};

// ========================================
// 全画面表示
// ========================================

async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    notify("FULLSCREEN UNAVAILABLE");
  }
}

$("fullscreen").onclick = toggleFullscreen;

document.addEventListener("fullscreenchange", () => {
  const active = Boolean(document.fullscreenElement);

  $("fullscreen").textContent = active
    ? "⛶ EXIT FULLSCREEN"
    : "⛶ FULLSCREEN";

  document.body.classList.toggle(
    "fullscreen-active",
    active
  );
});

// ========================================
// オブジェクト数の上限
// ========================================

const MAX_SHAPES = 150;

function checkCapacity(event, amount) {
  if (shapes.length + amount <= MAX_SHAPES) {
    return;
  }

  event.stopImmediatePropagation();

  notify("OBJECT LIMIT / MAX 150");
}

$("random").addEventListener("click", (event) => {
  checkCapacity(event, 10);
}, true);

canvas.addEventListener("pointerdown", (event) => {
  if (mode === "draw") {
    checkCapacity(event, 1);
  }
}, true);

// ========================================
// 履歴管理の改善
// ========================================

let propertyEditing = false;

function pauseSimulation() {
  $("floating").checked = false;
  $("physics").checked = false;

  lastSnapshot = snapshot();
}

canvas.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;

  if ($("floating").checked || $("physics").checked) {
    pauseSimulation();
  }
}, true);

["color", "size", "opacity", "rotation", "glow"]
  .forEach((id) => {
    $(id).addEventListener("pointerdown", () => {
      if (mode === "select" && selectedShape) {
        propertyEditing = true;
        pauseSimulation();
      }
    });

    $(id).addEventListener("change", () => {
      propertyEditing = false;
    });
  });

// ========================================
// 追加ショートカット
// ========================================

document.addEventListener("keydown", (event) => {
  if (
    ["INPUT", "TEXTAREA", "SELECT", "BUTTON"]
      .includes(event.target.tagName) ||
    event.target.isContentEditable ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey
  ) {
    return;
  }

  const key = event.key.toLowerCase();

  if (key === "f") {
    event.preventDefault();
    toggleFullscreen();
  }

  if (key === "s") {
    event.preventDefault();
    $("save").click();
  }

  if (key === "g") {
    $("grid").checked = !$("grid").checked;
  }

  if (key === "p") {
    $("physics").checked = !$("physics").checked;
  }

  if (key === "t") {
    $("trail").checked = !$("trail").checked;
  }
});

// ========================================
// 操作ガイド
// ========================================

document.querySelector(".help").textContent =
  "D: DRAW / V: SELECT / Q・E: ROTATE / ＋・－: SCALE / " +
  "SPACE: FLOAT / P: PHYSICS / R: RANDOM / " +
  "G: GRID / T: TRAIL / F: FULLSCREEN / S: SAVE";

// ========================================
// システム起動完了
// ========================================

console.log(
  "%c NEON SHAPE STUDIO // GALAXY EDITION ",
  "color:#c084fc;background:#100a20;font-size:18px;padding:12px;"
);

notify("✓ GALAXY ENGINE INITIALIZED");

// ========================================
// TOUCHPAD ROTATION
// ========================================

canvas.addEventListener("wheel", (event) => {
  if (
    mode !== "select" ||
    !selectedShape ||
    !event.shiftKey
  ) {
    return;
  }

  const delta = event.deltaY || event.deltaX;

  if (!delta) return;

  event.preventDefault();
  event.stopImmediatePropagation();

  selectedShape.rotation =
    (selectedShape.rotation +
      (delta > 0 ? 3 : -3) + 360) % 360;

  syncProperties();
  commitHistory();

}, {
  passive: false,
  capture: true
});


// ========================================
// RESPONSIVE FULLSCREEN SYSTEM
// ========================================

function fitFullscreenCanvas() {
  if (!document.fullscreenElement) {
    document.body.style.removeProperty("--canvas-height");
    document.body.style.removeProperty("--workspace-height");
    return;
  }

  const stage = $("stage");
  const panel = document.querySelector(".panel");
  const wrap = canvas.parentElement;

  const stageRect = stage.getBoundingClientRect();
  const wrapRect = wrap.getBoundingClientRect();

  const bottomControls = Math.max(
    0,
    stageRect.bottom - wrapRect.bottom
  );

  const availableHeight = Math.max(
    100,
    window.innerHeight -
      wrapRect.top -
      bottomControls -
      20
  );

  document.body.style.setProperty(
    "--canvas-height",
    `${availableHeight}px`
  );

  if (panel) {
    const panelTop = panel.getBoundingClientRect().top;

    document.body.style.setProperty(
      "--workspace-height",
      `${Math.max(100, window.innerHeight - panelTop - 16)}px`
    );
  }
}

document.addEventListener("fullscreenchange", () => {
  requestAnimationFrame(() => {
    requestAnimationFrame(fitFullscreenCanvas);
  });
});

window.addEventListener("resize", fitFullscreenCanvas);


// ========================================
// WIDE CANVAS LAYOUT
// ========================================

if (shapes.length === 6) {
  shapes.forEach((shape, index) => {
    shape.x = W * ((index % 3) + 0.5) / 3;
    shape.y = H * (index < 3 ? 0.28 : 0.72);
  });

  lastSnapshot = snapshot();
}
