// ===========================
//  CSS LAYOUT BUILDER — JS
// ===========================

let CANVAS_W = 2000;
let CANVAS_H = 1200;
const SNAP_SIZE = 10;

let boxes = [];
let selectedId = null;
let dragState = null;
let snapEnabled = true;
let activeTab = "html";
let boxCounter = 0;
let currentScale = 1;

const TYPE_COLORS = {
  div: "#e8edf4",
  header: "#cce3ff",
  nav: "#c8f0e4",
  main: "#fff8d6",
  section: "#ede5ff",
  aside: "#ffd6d6",
  footer: "#d6ffd6",
  article: "#fff0d6",
  button: "#d6eeff",
};

// ===========================
// DOM REFS
// ===========================
const canvas = document.getElementById("canvas");
const canvasWrapper = document.getElementById("canvas-wrapper");
const canvasScroll = document.getElementById("canvas-scroll");
const propForm = document.getElementById("props-form");
const noSelection = document.getElementById("no-selection");
const layersList = document.getElementById("layers-list");
const layersCount = document.getElementById("layers-count");
const codeOutput = document.getElementById("code-output");
const toast = document.getElementById("toast");
const toastMsg = document.getElementById("toast-msg");
const modalOverlay = document.getElementById("modal-overlay");

const inp = {
  name: document.getElementById("prop-name"),
  type: document.getElementById("prop-type"),
  width: document.getElementById("prop-width"),
  widthNum: document.getElementById("prop-width-num"),
  height: document.getElementById("prop-height"),
  heightNum: document.getElementById("prop-height-num"),
  x: document.getElementById("prop-x"),
  xNum: document.getElementById("prop-x-num"),
  y: document.getElementById("prop-y"),
  yNum: document.getElementById("prop-y-num"),
  bg: document.getElementById("prop-bg"),
  bgText: document.getElementById("prop-bg-text"),
  bgSwatch: document.getElementById("bg-swatch"),
  radius: document.getElementById("prop-radius"),
  radiusNum: document.getElementById("prop-radius-num"),
  opacity: document.getElementById("prop-opacity"),
  opacityNum: document.getElementById("prop-opacity-num"),
  zindex: document.getElementById("prop-zindex"),
  zindexNum: document.getElementById("prop-zindex-num"),
  bw: document.getElementById("prop-bw"),
  bwNum: document.getElementById("prop-bw-num"),
  bstyle: document.getElementById("prop-bstyle"),
  bc: document.getElementById("prop-bc"),
  bcText: document.getElementById("prop-bc-text"),
  bcSwatch: document.getElementById("bc-swatch"),
  label: document.getElementById("prop-label"),
};

// ===========================
// BOX FACTORY
// ===========================
function createBox(overrides = {}) {
  boxCounter++;
  const type = document.getElementById("element-type").value;
  const offset = (boxCounter % 8) * 15;
  return {
    id: `box-${boxCounter}`,
    name: `${type}-${boxCounter}`,
    type,
    x: 60 + offset,
    y: 60 + offset,
    width: 220,
    height: 110,
    bgColor: TYPE_COLORS[type] || "#e8edf4",
    borderRadius: 0,
    opacity: 100,
    zIndex: boxCounter,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#bbccdd",
    label: type.charAt(0).toUpperCase() + type.slice(1),
    ...overrides,
  };
}

// ===========================
// CANVAS SCALE
// ===========================
function applyScale() {
  const pw = canvasScroll.clientWidth - 48;
  const ph = canvasScroll.clientHeight - 48;
  const sx = pw / CANVAS_W;
  const sy = ph / CANVAS_H;
  currentScale = Math.min(sx, sy, 1);
  canvas.style.transform = `scale(${currentScale})`;
  canvasWrapper.style.width = CANVAS_W * currentScale + "px";
  canvasWrapper.style.height = CANVAS_H * currentScale + "px";
}

window.addEventListener("resize", applyScale);

// ===========================
// RENDER BOXES
// ===========================
function renderBoxes() {
  canvas.querySelectorAll(".box-el").forEach((el) => el.remove());

  // Sort by z-index
  const sorted = [...boxes].sort((a, b) => a.zIndex - b.zIndex);

  sorted.forEach((box) => {
    const el = document.createElement("div");
    el.className = "box-el" + (box.id === selectedId ? " selected" : "");
    el.dataset.id = box.id;
    applyBoxStyle(el, box);

    // Label
    const lbl = document.createElement("span");
    lbl.className = "box-label";
    lbl.textContent = box.label || box.name;
    el.appendChild(lbl);

    // Badge
    const bdg = document.createElement("span");
    bdg.className = "box-badge";
    bdg.textContent = `<${box.type}>`;
    el.appendChild(bdg);

    // Resize handles (only when selected)
    if (box.id === selectedId) {
      ["nw", "n", "ne", "e", "se", "s", "sw", "w"].forEach((dir) => {
        const h = document.createElement("div");
        h.className = `resize-handle handle-${dir}`;
        h.dataset.handle = dir;
        h.dataset.boxId = box.id;
        el.appendChild(h);
      });
    }

    canvas.appendChild(el);
  });

  renderLayers();
  updateCode();
}

function applyBoxStyle(el, box) {
  el.style.left = box.x + "px";
  el.style.top = box.y + "px";
  el.style.width = box.width + "px";
  el.style.height = box.height + "px";
  el.style.backgroundColor = box.bgColor;
  el.style.borderRadius = box.borderRadius + "px";
  el.style.opacity = box.opacity / 100;
  el.style.zIndex = box.zIndex;
  el.style.border = `${box.borderWidth}px ${box.borderStyle} ${box.borderColor}`;
}

// ===========================
// SELECTION
// ===========================
function selectBox(id) {
  selectedId = id;
  renderBoxes();
  if (id) {
    const box = getBox(id);
    if (box) loadForm(box);
    propForm.classList.remove("hidden");
    noSelection.classList.add("hidden");
  } else {
    propForm.classList.add("hidden");
    noSelection.classList.remove("hidden");
  }
}

function getBox(id) {
  return boxes.find((b) => b.id === id);
}

function getSelected() {
  return getBox(selectedId);
}

function updateSelected(props) {
  const box = getSelected();
  if (!box) return;
  Object.assign(box, props);
  // Update DOM directly for live feel
  const el = canvas.querySelector(`[data-id="${box.id}"]`);
  if (el) applyBoxStyle(el, box);
  // Update label/badge
  if (el) {
    const lbl = el.querySelector(".box-label");
    const bdg = el.querySelector(".box-badge");
    if (lbl) lbl.textContent = box.label || box.name;
    if (bdg) bdg.textContent = `<${box.type}>`;
  }
  renderLayers();
  updateCode();
}

// ===========================
// LOAD FORM
// ===========================
function loadForm(box) {
  inp.name.value = box.name;
  inp.type.value = box.type;
  inp.width.value = inp.widthNum.value = box.width;
  inp.height.value = inp.heightNum.value = box.height;
  inp.x.value = inp.xNum.value = box.x;
  inp.y.value = inp.yNum.value = box.y;
  inp.bg.value = box.bgColor;
  inp.bgText.value = box.bgColor;
  inp.bgSwatch.style.background = box.bgColor;
  inp.radius.value = inp.radiusNum.value = box.borderRadius;
  inp.opacity.value = inp.opacityNum.value = box.opacity;
  inp.zindex.value = inp.zindexNum.value = box.zIndex;
  inp.bw.value = inp.bwNum.value = box.borderWidth;
  inp.bstyle.value = box.borderStyle;
  inp.bc.value = box.borderColor;
  inp.bcText.value = box.borderColor;
  inp.bcSwatch.style.background = box.borderColor;
  inp.label.value = box.label || "";
  updateAllTracks();
}

// ===========================
// SLIDER ↔ NUM PAIRING
// ===========================
function pairSliderNum(slider, num, prop, min, max) {
  slider.addEventListener("input", () => {
    const v = clamp(parseInt(slider.value), min, max);
    num.value = v;
    updateSliderTrack(slider);
    updateSelected({ [prop]: v });
  });
  num.addEventListener("input", () => {
    const v = clamp(parseInt(num.value) || 0, min, max);
    slider.value = num.value = v;
    updateSliderTrack(slider);
    updateSelected({ [prop]: v });
  });
}

pairSliderNum(inp.width, inp.widthNum, "width", 20, 2000);
pairSliderNum(inp.height, inp.heightNum, "height", 20, 1200);
pairSliderNum(inp.x, inp.xNum, "x", 0, 1980);
pairSliderNum(inp.y, inp.yNum, "y", 0, 1180);
pairSliderNum(inp.radius, inp.radiusNum, "borderRadius", 0, 60);
pairSliderNum(inp.opacity, inp.opacityNum, "opacity", 10, 100);
pairSliderNum(inp.zindex, inp.zindexNum, "zIndex", 1, 20);
pairSliderNum(inp.bw, inp.bwNum, "borderWidth", 0, 10);

inp.name.addEventListener("input", () =>
  updateSelected({ name: inp.name.value }),
);
inp.type.addEventListener("change", () =>
  updateSelected({ type: inp.type.value }),
);
inp.label.addEventListener("input", () =>
  updateSelected({ label: inp.label.value }),
);
inp.bstyle.addEventListener("change", () =>
  updateSelected({ borderStyle: inp.bstyle.value }),
);

inp.bg.addEventListener("input", () => {
  inp.bgText.value = inp.bg.value;
  inp.bgSwatch.style.background = inp.bg.value;
  updateSelected({ bgColor: inp.bg.value });
});
inp.bgText.addEventListener("change", () => {
  if (/^#[0-9a-f]{6}$/i.test(inp.bgText.value)) {
    inp.bg.value = inp.bgText.value;
    inp.bgSwatch.style.background = inp.bgText.value;
    updateSelected({ bgColor: inp.bgText.value });
  }
});

inp.bc.addEventListener("input", () => {
  inp.bcText.value = inp.bc.value;
  inp.bcSwatch.style.background = inp.bc.value;
  updateSelected({ borderColor: inp.bc.value });
});
inp.bcText.addEventListener("change", () => {
  if (/^#[0-9a-f]{6}$/i.test(inp.bcText.value)) {
    inp.bc.value = inp.bcText.value;
    inp.bcSwatch.style.background = inp.bcText.value;
    updateSelected({ borderColor: inp.bcText.value });
  }
});

// ===========================
// CANVAS MOUSE EVENTS
// ===========================
canvas.addEventListener("mousedown", (e) => {
  const handle = e.target.closest(".resize-handle");
  const boxEl = e.target.closest(".box-el");

  if (handle) {
    e.preventDefault();
    e.stopPropagation();
    const id = handle.dataset.boxId;
    const box = getBox(id);
    if (!box) return;
    dragState = {
      type: "resize",
      handle: handle.dataset.handle,
      startX: e.clientX,
      startY: e.clientY,
      origBox: { ...box },
    };
    return;
  }

  if (boxEl) {
    e.preventDefault();
    const id = boxEl.dataset.id;
    selectBox(id);
    const box = getBox(id);
    if (!box) return;
    dragState = {
      type: "move",
      startX: e.clientX,
      startY: e.clientY,
      origBox: { ...box },
    };
    return;
  }

  // Clic sur canvas vide → désélectionner
  selectBox(null);
});

document.addEventListener("mousemove", (e) => {
  if (!dragState) return;
  const dx = (e.clientX - dragState.startX) / currentScale;
  const dy = (e.clientY - dragState.startY) / currentScale;
  const box = getSelected();
  if (!box) return;

  if (dragState.type === "move") {
    let nx = dragState.origBox.x + dx;
    let ny = dragState.origBox.y + dy;
    if (snapEnabled) {
      nx = Math.round(nx / SNAP_SIZE) * SNAP_SIZE;
      ny = Math.round(ny / SNAP_SIZE) * SNAP_SIZE;
    }
    nx = clamp(Math.round(nx), 0, CANVAS_W - box.width);
    ny = clamp(Math.round(ny), 0, CANVAS_H - box.height);
    box.x = nx;
    box.y = ny;

    const el = canvas.querySelector(`[data-id="${box.id}"]`);
    if (el) {
      el.style.left = nx + "px";
      el.style.top = ny + "px";
    }
    syncInputs({ x: nx, y: ny });
  }

  if (dragState.type === "resize") {
    const o = dragState.origBox;
    const h = dragState.handle;
    let { x, y, width, height } = o;

    if (h.includes("e")) width = Math.max(20, o.width + dx);
    if (h.includes("s")) height = Math.max(20, o.height + dy);
    if (h.includes("w")) {
      width = Math.max(20, o.width - dx);
      x = o.x + (o.width - width);
    }
    if (h.includes("n")) {
      height = Math.max(20, o.height - dy);
      y = o.y + (o.height - height);
    }

    if (snapEnabled) {
      width = Math.round(width / SNAP_SIZE) * SNAP_SIZE;
      height = Math.round(height / SNAP_SIZE) * SNAP_SIZE;
      x = Math.round(x / SNAP_SIZE) * SNAP_SIZE;
      y = Math.round(y / SNAP_SIZE) * SNAP_SIZE;
    }

    box.x = Math.round(x);
    box.y = Math.round(y);
    box.width = Math.round(width);
    box.height = Math.round(height);

    const el = canvas.querySelector(`[data-id="${box.id}"]`);
    if (el) {
      el.style.left = box.x + "px";
      el.style.top = box.y + "px";
      el.style.width = box.width + "px";
      el.style.height = box.height + "px";
    }
    syncInputs({ x: box.x, y: box.y, width: box.width, height: box.height });
  }

  updateCode();
});

document.addEventListener("mouseup", () => {
  if (dragState) {
    dragState = null;
    renderLayers();
    updateCode();
  }
});

function syncInputs(props) {
  if ("x" in props) {
    inp.x.value = inp.xNum.value = props.x;
    updateSliderTrack(inp.x);
  }
  if ("y" in props) {
    inp.y.value = inp.yNum.value = props.y;
    updateSliderTrack(inp.y);
  }
  if ("width" in props) {
    inp.width.value = inp.widthNum.value = props.width;
    updateSliderTrack(inp.width);
  }
  if ("height" in props) {
    inp.height.value = inp.heightNum.value = props.height;
    updateSliderTrack(inp.height);
  }
}

// ===========================
// ADD / DELETE / DUPLICATE
// ===========================
document.getElementById("btn-add-box").addEventListener("click", () => {
  const box = createBox();
  boxes.push(box);
  selectBox(box.id);
  renderBoxes();
});

document
  .getElementById("btn-delete-box")
  .addEventListener("click", deleteSelected);
document.getElementById("btn-duplicate").addEventListener("click", () => {
  const box = getSelected();
  if (!box) return;
  boxCounter++;
  const nb = {
    ...box,
    id: `box-${boxCounter}`,
    name: `${box.name}-copie`,
    x: box.x + 20,
    y: box.y + 20,
    zIndex: boxCounter,
  };
  boxes.push(nb);
  selectBox(nb.id);
  renderBoxes();
});

function deleteSelected() {
  if (!selectedId) return;
  boxes = boxes.filter((b) => b.id !== selectedId);
  selectedId = null;
  propForm.classList.add("hidden");
  noSelection.classList.remove("hidden");
  renderBoxes();
}

// ===========================
// CLEAR CANVAS
// ===========================
document.getElementById("btn-clear").addEventListener("click", () => {
  document.getElementById("modal-message").textContent =
    "Êtes-vous sûr de vouloir vider le canvas ?";
  modalOverlay.classList.add("open");
  document.getElementById("modal-confirm").onclick = () => {
    boxes = [];
    selectedId = null;
    boxCounter = 0;
    propForm.classList.add("hidden");
    noSelection.classList.remove("hidden");
    renderBoxes();
    modalOverlay.classList.remove("open");
  };
  document.getElementById("modal-cancel").onclick = () =>
    modalOverlay.classList.remove("open");
});
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) modalOverlay.classList.remove("open");
});

// ===========================
// SNAP GRID & GRID VISIBILITY
// ===========================
document.getElementById("snap-grid").addEventListener("change", (e) => {
  snapEnabled = e.target.checked;
});

document.getElementById("show-grid").addEventListener("change", (e) => {
  canvas.classList.toggle("grid-hidden", !e.target.checked);
});

// ===========================
// CANVAS DIMENSIONS
// ===========================
function setCanvasSize(w, h) {
  CANVAS_W = clamp(w, 200, 8000);
  CANVAS_H = clamp(h, 200, 8000);
  canvas.style.width = CANVAS_W + "px";
  canvas.style.height = CANVAS_H + "px";
  // Update slider max values
  inp.width.max = inp.widthNum.max = CANVAS_W;
  inp.height.max = inp.heightNum.max = CANVAS_H;
  inp.x.max = inp.xNum.max = Math.max(0, CANVAS_W - 20);
  inp.y.max = inp.yNum.max = Math.max(0, CANVAS_H - 20);
  // Sync inputs display
  document.getElementById("canvas-w-input").value = CANVAS_W;
  document.getElementById("canvas-h-input").value = CANVAS_H;
  applyScale();
  updateCode();
  showToast(`Canvas : ${CANVAS_W} × ${CANVAS_H} px`);
}

document.getElementById("btn-canvas-apply").addEventListener("click", () => {
  const w =
    parseInt(document.getElementById("canvas-w-input").value) || CANVAS_W;
  const h =
    parseInt(document.getElementById("canvas-h-input").value) || CANVAS_H;
  setCanvasSize(w, h);
});

["canvas-w-input", "canvas-h-input"].forEach((id) => {
  document.getElementById(id).addEventListener("keydown", (e) => {
    if (e.key === "Enter") document.getElementById("btn-canvas-apply").click();
  });
});

// ===========================
// CODE GENERATION
// ===========================
function generateHTML() {
  if (!boxes.length) return "<!-- Ajoutez des éléments sur le canvas -->";
  const sorted = [...boxes].sort((a, b) => a.zIndex - b.zIndex);
  const inner = sorted
    .map(
      (b) =>
        `  <${b.type} class="${b.name}" id="${b.name}">${b.label || ""}</${b.type}>`,
    )
    .join("\n");
  return `<div class="layout-container">\n${inner}\n</div>`;
}

function generateCSS() {
  if (!boxes.length) return "/* Ajoutez des éléments sur le canvas */";
  const sorted = [...boxes].sort((a, b) => a.zIndex - b.zIndex);
  let css = `.layout-container {\n  position: relative;\n  width: ${CANVAS_W}px;\n  height: ${CANVAS_H}px;\n}\n\n`;
  sorted.forEach((b) => {
    css += `.${b.name} {\n`;
    css += `  position: absolute;\n`;
    css += `  left: ${b.x}px;\n`;
    css += `  top: ${b.y}px;\n`;
    css += `  width: ${b.width}px;\n`;
    css += `  height: ${b.height}px;\n`;
    css += `  background-color: ${b.bgColor};\n`;
    if (b.borderRadius > 0) css += `  border-radius: ${b.borderRadius}px;\n`;
    if (b.opacity < 100) css += `  opacity: ${(b.opacity / 100).toFixed(2)};\n`;
    css += `  z-index: ${b.zIndex};\n`;
    if (b.borderWidth > 0 && b.borderStyle !== "none")
      css += `  border: ${b.borderWidth}px ${b.borderStyle} ${b.borderColor};\n`;
    css += `}\n\n`;
  });
  return css.trim();
}

function updateCode() {
  if (activeTab === "html") {
    codeOutput.innerHTML = syntaxHTML(generateHTML());
  } else {
    codeOutput.innerHTML = syntaxCSS(generateCSS());
  }
}

// ===========================
// SYNTAX HIGHLIGHT
// ===========================
function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function syntaxHTML(code) {
  return esc(code)
    .replace(
      /(&lt;\/?)([\w-]+)/g,
      '<span class="tag">$1</span><span class="fn">$2</span>',
    )
    .replace(
      /(class|id)="([^"]*?)"/g,
      '<span class="attr">$1</span><span class="sep">="</span><span class="str">$2</span><span class="sep">"</span>',
    )
    .replace(/&gt;([^&<\n]+?)&lt;/g, '&gt;<span class="val">$1</span>&lt;');
}

function syntaxCSS(code) {
  return esc(code)
    .replace(/(\/\*[^*]*\*\/)/g, '<span class="cm">$1</span>')
    .replace(
      /(\.[\w-]+)\s*\{/g,
      '<span class="fn">$1</span> <span class="sep">{</span>',
    )
    .replace(
      /([\w-]+)(\s*:\s*)/g,
      '<span class="prop">$1</span><span class="sep">$2</span>',
    )
    .replace(
      /(-?\d+(?:\.\d+)?)(px|em|rem|%)/g,
      '<span class="num">$1</span><span class="pct">$2</span>',
    )
    .replace(/(#[0-9a-fA-F]{3,6})\b/g, '<span class="val">$1</span>')
    .replace(/\}/g, '<span class="sep">}</span>');
}

// Code tabs
document.querySelectorAll(".code-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document
      .querySelectorAll(".code-tab")
      .forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    activeTab = tab.dataset.tab;
    updateCode();
  });
});

// ===========================
// COPY CODE
// ===========================
document.getElementById("btn-copy-code").addEventListener("click", () => {
  const txt = activeTab === "html" ? generateHTML() : generateCSS();
  navigator.clipboard.writeText(txt).then(() => showToast("Code copié !"));
});

// ===========================
// DOWNLOAD
// ===========================
function downloadFile(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`${filename} téléchargé !`);
}

function fullHTML() {
  return `<!DOCTYPE html>\n<html lang="fr">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>Mon Layout</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n\n${generateHTML()}\n\n</body>\n</html>`;
}

document
  .getElementById("btn-dl-html")
  .addEventListener("click", () =>
    downloadFile(fullHTML(), "index.html", "text/html"),
  );
document
  .getElementById("btn-dl-css")
  .addEventListener("click", () =>
    downloadFile(generateCSS(), "style.css", "text/css"),
  );
document.getElementById("btn-dl-both").addEventListener("click", () => {
  downloadFile(fullHTML(), "index.html", "text/html");
  setTimeout(() => downloadFile(generateCSS(), "style.css", "text/css"), 300);
});
document
  .getElementById("btn-download-html")
  .addEventListener("click", () =>
    document.getElementById("btn-dl-html").click(),
  );
document
  .getElementById("btn-download-css")
  .addEventListener("click", () =>
    document.getElementById("btn-dl-css").click(),
  );

// ===========================
// LAYERS PANEL
// ===========================
function renderLayers() {
  layersCount.textContent = boxes.length;
  layersList.innerHTML = "";
  [...boxes].reverse().forEach((box) => {
    const item = document.createElement("div");
    item.className = "layer-item" + (box.id === selectedId ? " active" : "");
    item.innerHTML = `
      <span class="layer-icon" style="background:${box.bgColor};border:1px solid ${box.borderColor}"></span>
      <span class="layer-type">&lt;${box.type}&gt;</span>
      <span class="layer-name">${box.name}</span>
    `;
    item.addEventListener("click", () => selectBox(box.id));
    layersList.appendChild(item);
  });
}

// ===========================
// SLIDER UTILITIES
// ===========================
function updateSliderTrack(slider) {
  const min = parseFloat(slider.min),
    max = parseFloat(slider.max),
    val = parseFloat(slider.value);
  const pct = ((val - min) / (max - min)) * 100;
  slider.style.background = `linear-gradient(to right, var(--accent) ${pct}%, var(--border) ${pct}%)`;
}

function updateAllTracks() {
  [
    inp.width,
    inp.height,
    inp.x,
    inp.y,
    inp.radius,
    inp.opacity,
    inp.zindex,
    inp.bw,
  ].forEach(updateSliderTrack);
}

function clamp(v, min, max) {
  return Math.min(Math.max(v, min), max);
}

// ===========================
// TOAST
// ===========================
let toastTimer;
function showToast(msg = "Copié !") {
  toastMsg.textContent = msg;
  clearTimeout(toastTimer);
  toast.classList.add("show");
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
}

// ===========================
// KEYBOARD SHORTCUTS
// ===========================
document.addEventListener("keydown", (e) => {
  const tag = document.activeElement.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

  if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
    deleteSelected();
    return;
  }
  if (e.key === "Escape") {
    selectBox(null);
    return;
  }

  if (
    selectedId &&
    ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)
  ) {
    e.preventDefault();
    const box = getSelected();
    if (!box) return;
    const step = e.shiftKey ? 10 : 1;
    if (e.key === "ArrowUp")
      box.y = clamp(box.y - step, 0, CANVAS_H - box.height);
    if (e.key === "ArrowDown")
      box.y = clamp(box.y + step, 0, CANVAS_H - box.height);
    if (e.key === "ArrowLeft")
      box.x = clamp(box.x - step, 0, CANVAS_W - box.width);
    if (e.key === "ArrowRight")
      box.x = clamp(box.x + step, 0, CANVAS_W - box.width);
    const el = canvas.querySelector(`[data-id="${box.id}"]`);
    if (el) {
      el.style.left = box.x + "px";
      el.style.top = box.y + "px";
    }
    syncInputs({ x: box.x, y: box.y });
    updateCode();
  }

  // Ctrl+D = duplicate
  if (e.ctrlKey && e.key === "d" && selectedId) {
    e.preventDefault();
    document.getElementById("btn-duplicate").click();
  }
});

// ===========================
// TEMPLATES
// ===========================
const TEMPLATES = [
  {
    name: "Blog",
    icon: "fa-newspaper",
    boxes: [
      {
        name: "header",
        type: "header",
        x: 0,
        y: 0,
        width: 2000,
        height: 120,
        bgColor: "#cce3ff",
        borderColor: "#99c7ff",
        label: "Header",
      },
      {
        name: "nav",
        type: "nav",
        x: 0,
        y: 120,
        width: 2000,
        height: 75,
        bgColor: "#c8f0e4",
        borderColor: "#90dfc5",
        label: "Nav",
      },
      {
        name: "article",
        type: "article",
        x: 0,
        y: 195,
        width: 1366,
        height: 840,
        bgColor: "#fff8d6",
        borderColor: "#e8dfa0",
        label: "Article",
      },
      {
        name: "sidebar",
        type: "aside",
        x: 1366,
        y: 195,
        width: 634,
        height: 840,
        bgColor: "#ffd6d6",
        borderColor: "#ffaaaa",
        label: "Sidebar",
      },
      {
        name: "footer",
        type: "footer",
        x: 0,
        y: 1035,
        width: 2000,
        height: 165,
        bgColor: "#d6ffd6",
        borderColor: "#90e090",
        label: "Footer",
      },
    ],
  },
  {
    name: "Dashboard",
    icon: "fa-chart-pie",
    boxes: [
      {
        name: "sidebar",
        type: "nav",
        x: 0,
        y: 0,
        width: 380,
        height: 1200,
        bgColor: "#cce3ff",
        borderColor: "#99c7ff",
        label: "Sidebar",
      },
      {
        name: "topbar",
        type: "header",
        x: 380,
        y: 0,
        width: 1620,
        height: 90,
        bgColor: "#ede5ff",
        borderColor: "#c9b8f0",
        label: "Topbar",
      },
      {
        name: "stat-1",
        type: "section",
        x: 410,
        y: 120,
        width: 350,
        height: 135,
        bgColor: "#fff8d6",
        borderColor: "#e8dfa0",
        label: "Stats 1",
      },
      {
        name: "stat-2",
        type: "section",
        x: 800,
        y: 120,
        width: 350,
        height: 135,
        bgColor: "#fff8d6",
        borderColor: "#e8dfa0",
        label: "Stats 2",
      },
      {
        name: "stat-3",
        type: "section",
        x: 1190,
        y: 120,
        width: 350,
        height: 135,
        bgColor: "#fff8d6",
        borderColor: "#e8dfa0",
        label: "Stats 3",
      },
      {
        name: "chart",
        type: "main",
        x: 410,
        y: 285,
        width: 1080,
        height: 555,
        bgColor: "#e8edf4",
        borderColor: "#b8c8d8",
        label: "Graphique",
      },
      {
        name: "list",
        type: "aside",
        x: 1530,
        y: 285,
        width: 440,
        height: 555,
        bgColor: "#ffd6d6",
        borderColor: "#ffaaaa",
        label: "Liste",
      },
    ],
  },
  {
    name: "Landing",
    icon: "fa-rocket",
    boxes: [
      {
        name: "navbar",
        type: "nav",
        x: 0,
        y: 0,
        width: 2000,
        height: 100,
        bgColor: "#1c2333",
        borderColor: "#30363d",
        label: "Navbar",
      },
      {
        name: "hero",
        type: "section",
        x: 0,
        y: 100,
        width: 2000,
        height: 540,
        bgColor: "#cce3ff",
        borderColor: "#99c7ff",
        label: "Hero",
      },
      {
        name: "feature-1",
        type: "article",
        x: 80,
        y: 690,
        width: 560,
        height: 225,
        bgColor: "#ede5ff",
        borderColor: "#c9b8f0",
        label: "Feature 1",
      },
      {
        name: "feature-2",
        type: "article",
        x: 720,
        y: 690,
        width: 560,
        height: 225,
        bgColor: "#fff8d6",
        borderColor: "#e8dfa0",
        label: "Feature 2",
      },
      {
        name: "feature-3",
        type: "article",
        x: 1360,
        y: 690,
        width: 560,
        height: 225,
        bgColor: "#c8f0e4",
        borderColor: "#90dfc5",
        label: "Feature 3",
      },
      {
        name: "footer",
        type: "footer",
        x: 0,
        y: 970,
        width: 2000,
        height: 230,
        bgColor: "#1c2333",
        borderColor: "#30363d",
        label: "Footer",
      },
    ],
  },
  {
    name: "Portfolio",
    icon: "fa-images",
    boxes: [
      {
        name: "header",
        type: "header",
        x: 0,
        y: 0,
        width: 2000,
        height: 135,
        bgColor: "#1c2333",
        borderColor: "#30363d",
        label: "Header",
      },
      {
        name: "about",
        type: "section",
        x: 0,
        y: 135,
        width: 870,
        height: 420,
        bgColor: "#cce3ff",
        borderColor: "#99c7ff",
        label: "À propos",
      },
      {
        name: "skills",
        type: "aside",
        x: 870,
        y: 135,
        width: 1130,
        height: 420,
        bgColor: "#ede5ff",
        borderColor: "#c9b8f0",
        label: "Compétences",
      },
      {
        name: "work-1",
        type: "article",
        x: 0,
        y: 585,
        width: 620,
        height: 360,
        bgColor: "#fff8d6",
        borderColor: "#e8dfa0",
        label: "Projet 1",
      },
      {
        name: "work-2",
        type: "article",
        x: 690,
        y: 585,
        width: 620,
        height: 360,
        bgColor: "#c8f0e4",
        borderColor: "#90dfc5",
        label: "Projet 2",
      },
      {
        name: "work-3",
        type: "article",
        x: 1380,
        y: 585,
        width: 620,
        height: 360,
        bgColor: "#ffd6d6",
        borderColor: "#ffaaaa",
        label: "Projet 3",
      },
      {
        name: "contact",
        type: "section",
        x: 0,
        y: 945,
        width: 2000,
        height: 255,
        bgColor: "#e8edf4",
        borderColor: "#b8c8d8",
        label: "Contact",
      },
    ],
  },
];

function buildTemplates() {
  const grid = document.getElementById("templates-grid");
  TEMPLATES.forEach((tpl) => {
    const card = document.createElement("div");
    card.className = "template-card";
    card.innerHTML = `<i class="fa-solid ${tpl.icon}"></i><span>${tpl.name}</span>`;
    card.addEventListener("click", () => {
      boxes = [];
      boxCounter = 0;
      tpl.boxes.forEach((bd, i) => {
        boxCounter++;
        boxes.push({
          id: `box-${boxCounter}`,
          zIndex: i + 1,
          borderRadius: 0,
          borderWidth: 1,
          borderStyle: "solid",
          opacity: 100,
          ...bd,
        });
      });
      selectedId = null;
      propForm.classList.add("hidden");
      noSelection.classList.remove("hidden");
      renderBoxes();
    });
    grid.appendChild(card);
  });
}

// ===========================
// INIT
// ===========================
buildTemplates();
applyScale();
updateCode();
renderLayers();
