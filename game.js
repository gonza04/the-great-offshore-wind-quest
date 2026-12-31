"use strict";
/* ===== Constantes ===== */
let TW = 32, TH = 16;
const CW = 480, CH = 300, COAST = 0;  // proyección isométrica y tamaño del lienzo
const CELL_M = 200, HOURS = 730, K_WAKE = 0.06;
const TURBINE = { mw: 15, radius: 120, cost: 21 };
const MIN_DIST = 5 * 2 * TURBINE.radius / CELL_M;
const CABLES = [
  { name: "95 mm²",  cap: 30,  cost: 1.5, col: "#7bd88f" },
  { name: "240 mm²", cap: 60,  cost: 2.5, col: "#ffd23f" },
  { name: "500 mm²", cap: 100, cost: 4.0, col: "#ff8c42" }
];
const MONTHS = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
const MONTHS_EN = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function roseFrom(peaks) {
  const f = [];
  for (let s = 0; s < 12; s++) {
    let v = 0.25;
    for (const [dir, w, wd] of peaks) {
      let d = Math.abs(s * 30 - dir); d = Math.min(d, 360 - d);
      v += w * Math.exp(-(d * d) / (2 * wd * wd));
    }
    f.push(v);
  }
  const t = f.reduce((a, b) => a + b, 0);
  return f.map(v => v / t);
}

/* ===== Campañas ===== */
const LEVELS = [
  { name: "1 · Terminando Mar Azul",
    nameEn: "1 · Finishing Blue Sea",
    brief: "Añade 5 turbinas al parque, conéctalas sin sobrecargar los cables y respeta el presupuesto. Mantén 5 diámetros de separación.",
    briefEn: "Add 5 turbines to the farm, connect them without overloading cables, and stay within budget. Keep 5 rotor diameters apart.",
    poly: [[0,0],[17,0],[19,4],[18,14],[14,18],[2,18],[0,14]], zones: [], S: {x:22,y:8},
    existing: [[2,2],[14,2],[8,14]],
    neighbors: [[-7,2],[-7,8],[-7,14]],
    cables: [[0,1,1]],
    islands: [{sx:50,sy:110,r:2.8,s:1},{sx:430,sy:60,r:2.4,s:2}],
    toAdd: 5, budget: 155, maxWake: 18, minAEP: 0, rose: roseFrom([[260,1.6,35],[200,0.5,30]]) },
  { name: "2 · Rediseño contra las estelas",
    nameEn: "2 · Wake-loss redesign",
    brief: "El diseño inicial concentra turbinas en el lado oeste y genera muchas estelas. Usa Borrar para retirar turbinas existentes y colócalas más separadas; conserva 9 turbinas y reduce las pérdidas. Cada turbina colocada cuesta 21 M€.",
    briefEn: "The initial layout crowds turbines on the west side, causing heavy wake losses. Use Erase to remove existing turbines and place them farther apart; keep 9 turbines and reduce losses. Each turbine placed costs 21 M€.",
    poly: [[0,0],[23,0],[24,4],[23,14],[19,18],[2,18],[0,14]], zones: [], S: {x:28,y:8},
    existing: [[1,2],[6,5],[11,8],[16,11],[21,14],[1,9],[6,12],[11,15],[1,16]], cables: [[0,1,1]],
    neighbors: [[-7,2],[-7,8],[-7,14]],
    islands: [{sx:45,sy:200,r:2.6,s:3},{sx:450,sy:80,r:2.2,s:4}],
    redesign: "all", toAdd: 0, budget: 250, maxWake: 12, minAEP: 0, rose: roseFrom([[300,4,18]]) },
  { name: "3 · Lecho móvil",
    nameEn: "3 · Shifting Seabed",
    brief: "Un estudio del lecho marino ha detectado sedimentos móviles incompatibles con las cimentaciones estándar. Usa Borrar para retirar las turbinas de la zona roja y colócalas fuera. Conserva las 12 turbinas; cada turbina colocada cuesta 21 M€.",
    briefEn: "A seabed survey has found mobile sediment unsuitable for standard foundations. Use Erase to remove the turbines in the red zone and place them elsewhere. Keep all 12 turbines; each turbine placed costs 21 M€.",
    poly: [[0,0],[23,0],[25,5],[24,19],[19,24],[2,24],[0,19]], zones: [[11,11,17,17]], S: {x:28,y:8},
    existing: [[2,2],[8,2],[14,2],[20,2],[2,8],[20,8],[2,14],[2,20],[8,20],[20,20],[11,11],[16,16]], cables: [[0,1,1],[0,2,1]],
    neighbors: [[-7,2],[-7,8],[-7,14],[-7,20]],
    islands: [{sx:40,sy:85,r:2.3,s:5},{sx:430,sy:60,r:2.6,s:6}],
    redesign: "zone", toAdd: 0, budget: 290, maxWake: 20, minAEP: 0, rose: roseFrom([[270,1.5,28],[90,0.9,28]]) },
  { name: "4 · Sobreinstalación",
    nameEn: "4 · Overplanting",
    brief: "Añade 3 turbinas a un parque de 20 con muy poco espacio. Usa Borrar para reorganizar turbinas existentes si hace falta y vuelve a conectarlas. Mantén la pérdida por estela a no más de 2 puntos porcentuales por encima del parque inicial, con el mismo viento. Cada turbina colocada cuesta 21 M€.",
    briefEn: "Add 3 turbines to a 20-turbine farm with very little space. Use Erase to rearrange existing turbines if needed, and reconnect them. Keep wake loss within 2 percentage points of the original farm under the same wind. Each turbine placed costs 21 M€.",
    poly: [[0,0],[29,0],[29,24],[0,24]], zones: [], S: {x:34,y:12},
    existing: [[1,1],[7,1],[13,1],[19,1],[25,1],[16,6],[22,6],[1,11],[19,11],[25,11],
               [4,16],[10,16],[16,16],[22,16],[1,21],[7,21],[13,21],[19,21],[25,21],[8,9]],
    cables: [[0,5,1],[5,4,1],[4,3,1],[3,2,1],
             [0,7,1],[7,6,1],[6,20,1],[20,1,1],
             [0,10,1],[10,9,1],[9,8,1],[8,15,1],
             [0,14,1],[14,13,1],[13,12,1],[12,11,1],
             [0,19,1],[19,18,1],[18,17,1],[17,16,1]],
    neighbors: [[-7,2],[-7,8],[-7,14],[-7,20],[-7,26]],
    islands: [{sx:40,sy:190,r:2.6,s:7},{sx:450,sy:85,r:2.1,s:8}],
    redesign: "all", toAdd: 3, budget: 350, wakeIncrease: 2, minAEP: 0, rose: roseFrom([[240,1.4,25],[60,1.0,25]]) }
];

/* ===== Modelo físico ===== */
const pw = v => v < 3 ? 0 : v < 11 ? TURBINE.mw * Math.pow((v - 3) / 8, 3) : v <= 25 ? TURBINE.mw : 0;
const ct = v => v < 3 ? 0 : v <= 11 ? 0.8 : v <= 25 ? 0.8 * Math.pow(11 / v, 3) : 0;
const VB = []; for (let v = 4; v <= 24; v += 2) VB.push(v);
function weibullBins(scale) {
  const A = 10.5 * scale, k = 2.2, cdf = x => 1 - Math.exp(-Math.pow(Math.max(x, 0) / A, k));
  return VB.map(v => cdf(v + 1) - cdf(v - 1));
}
function circleOverlap(r1, r2, d) {
  if (d >= r1 + r2) return 0;
  if (d <= Math.abs(r1 - r2)) { const m = Math.min(r1, r2); return Math.PI * m * m; }
  const a = r1 * r1, b = r2 * r2;
  const x = (d * d + a - b) / (2 * d * r1), y = (d * d + b - a) / (2 * d * r2);
  return a * Math.acos(x) + b * Math.acos(y) -
    0.5 * Math.sqrt((-d + r1 + r2) * (d + r1 - r2) * (d - r1 + r2) * (d + r1 + r2));
}
// Geometry of each source wake over each rotor for a wind-from sector.
function wakeGeom(sources, deg) {
  const th = deg * Math.PI / 180, ux = -Math.sin(th), uy = Math.cos(th);
  return sources.map(dst => sources.map(src => {
    if (src === dst) return 0;
    const dx = (dst.x - src.x) * CELL_M, dy = (dst.y - src.y) * CELL_M;
    const al = dx * ux + dy * uy; if (al <= 20) return 0;
    const cr = Math.abs(dx * uy - dy * ux), sr = TURBINE.radius, dr = TURBINE.radius;
    const r = sr + K_WAKE * al;
    return (sr / r) * (sr / r) * circleOverlap(r, dr, cr) / (Math.PI * dr * dr);
  }));
}
function park2IncidentSpeeds(sources, geometry, freeSpeed, order) {
  const incident = Array(sources.length).fill(freeSpeed);
  for (let position = 0; position < order.length; position++) {
    const target = order[position];
    let deficit = 0;
    for (let upstream = 0; upstream < position; upstream++) {
      const source = order[upstream], sourceSpeed = incident[source];
      deficit += sourceSpeed * (1 - Math.sqrt(1 - ct(sourceSpeed))) * geometry[target][source];
    }
    incident[target] = Math.max(0, freeSpeed - deficit);
  }
  return incident;
}
// Simplified offshore Jensen-Park2: local incident speed and linear wake superposition.
function evaluate(ts, rose, scale, neighbors = []) {
  const w = weibullBins(scale);
  const sources = [...ts, ...neighbors];
  let free = 0, wake = 0;
  for (let s = 0; s < 12; s++) {
    const deg = s * 30, G = wakeGeom(sources, deg), th = deg * Math.PI / 180;
    const ux = -Math.sin(th), uy = Math.cos(th);
    const order = sources.map((source, i) => ({
      i,
      along: source.x * ux + source.y * uy
    })).sort((a, b) => a.along - b.along).map(entry => entry.i);
    for (let b = 0; b < VB.length; b++) {
      const v = VB[b], wt = rose[s] * w[b];
      const incident = park2IncidentSpeeds(sources, G, v, order);
      for (let i = 0; i < ts.length; i++) {
        free += wt * pw(v);
        wake += wt * pw(incident[i]);
      }
    }
  }
  return { free, wake };
}
function randomMonth(m, base) {
  const rnd = a => (Math.random() * 2 - 1) * a;
  const scale = 1 + 0.12 * Math.cos(2 * Math.PI * m / 12) + rnd(0.07);
  let f = base.map(x => x * (1 + rnd(0.35)));
  const a = rnd(0.3);
  f = f.map((x, s) => a >= 0 ? (1 - a) * x + a * f[(s + 11) % 12] : (1 + a) * x - a * f[(s + 1) % 12]);
  const t = f.reduce((p, q) => p + q, 0);
  return { rose: f.map(x => x / t), scale };
}

/* ===== Estado ===== */
const $ = id => document.getElementById(id);
const cv = $("map"), ctx = cv.getContext("2d");
const rcv = $("rose"), rctx = rcv.getContext("2d");
let L, S = null;
function storageError(error, key) {
  if (error instanceof DOMException && ["SecurityError", "QuotaExceededError"].includes(error.name)) {
    console.warn(`Could not access saved game setting "${key}".`, error);
    return;
  }
  throw error;
}
function readSetting(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (error) {
    storageError(error, key);
    return null;
  }
}
function saveSetting(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch (error) {
    storageError(error, key);
  }
}
const savedProgress = readSetting("vm_progress");
const parsedProgress = savedProgress === null ? 0 : Number(savedProgress);
let progress = Number.isInteger(parsedProgress) && parsedProgress >= 0 && parsedProgress < LEVELS.length
  ? parsedProgress
  : 0;
if (savedProgress !== null && progress !== parsedProgress) {
  console.warn("Invalid saved campaign progress; starting from the first campaign.");
}
let language = readSetting("vm_language") === "en" ? "en" : "es";
const tr = (es, en) => language === "en" ? en : es;
const monthNames = () => language === "en" ? MONTHS_EN : MONTHS;
const neighbors = () => L.neighbors.map(([x, y]) => ({ x, y, neighbor: true }));

function pointInPoly(px, py, poly) {
  let ins = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
const inZone = (x, y) => L.zones.some(z => x >= z[0] && x < z[2] && y >= z[1] && y < z[3]);
const allNodes = () => [{ id: 0, x: L.S.x, y: L.S.y, sub: true }, ...S.turbines];
const nodeById = id => allNodes().find(n => n.id === id);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const canEraseTurbine = t => !t.fixed || L.redesign === "all" || (L.redesign === "zone" && inZone(t.x, t.y));
const turbinesLeft = () => L.redesign
  ? L.existing.length + L.toAdd - S.turbines.length
  : L.toAdd - S.turbines.filter(t => !t.fixed).length;

function validTurbine(x, y) {
  if (!pointInPoly(x + 0.5, y + 0.5, L.poly)) return tr("Fuera del polígono", "Outside the boundary");
  if (inZone(x, y)) return tr("Zona de sedimentos móviles: cimentación estándar no viable", "Mobile sediment: standard foundation unsuitable");
  for (const n of [...allNodes(), ...neighbors()]) {
    if (dist(n, { x, y }) < MIN_DIST) return tr("Demasiado cerca (mín. 5 D)", "Too close (min. 5 rotor diameters)");
  }
  return null;
}

function analyze() {
  const adj = new Map(); allNodes().forEach(n => adj.set(n.id, []));
  S.cables.forEach(c => { adj.get(c.a).push(c); adj.get(c.b).push(c); });
  const seen = new Set([0]), order = [0], parent = new Map();
  for (let i = 0; i < order.length; i++) {
    for (const c of adj.get(order[i])) {
      const o = c.a === order[i] ? c.b : c.a;
      if (!seen.has(o)) { seen.add(o); order.push(o); parent.set(o, c); }
    }
  }
  const sub = new Map(), flow = new Map();
  for (let i = order.length - 1; i > 0; i--) {
    const id = order[i], n = (sub.get(id) || 0) + TURBINE.mw, pc = parent.get(id);
    flow.set(pc, n);
    const p = pc.a === id ? pc.b : pc.a; sub.set(p, (sub.get(p) || 0) + n);
  }
  const overload = S.cables.filter(c => (flow.get(c) || 0) > CABLES[c.type].cap);
  const unconnected = S.turbines.filter(t => !seen.has(t.id));
  return { flow, overload, unconnected };
}
function cableLen(c) { return dist(nodeById(c.a), nodeById(c.b)) * CELL_M / 1000; }
function newCost() {
  return S.turbines.filter(t => !t.fixed).length * TURBINE.cost +
    S.cables.filter(c => !c.fixed || c.type !== c.orig).reduce((s, c) => s + cableLen(c) * CABLES[c.type].cost, 0);
}

/* ===== Carga de nivel ===== */
function startLevel(i) {
  L = LEVELS[i];
  S = { idx: i, turbines: [], cables: [], tool: "turbine", cableType: 0, sel: null, hover: null,
        mode: "edit", month: -1, months: [], cur: null, nextId: 1, rot: 0, zoom: 1, est: null };
  L.existing.forEach(([x, y]) => S.turbines.push({ id: S.nextId++, x, y, fixed: true }));
  L.cables.forEach(([a, b, type]) => S.cables.push({ a, b, type, orig: type, fixed: true }));
  $("menu").hidden = true; $("game").hidden = false;
  $("lvlName").textContent = tr(L.name, L.nameEn); $("lvlBrief").textContent = tr(L.brief, L.briefEn);
  $("cableTypes").innerHTML = "";
  CABLES.forEach((c, k) => {
    const b = document.createElement("button");
    b.className = "btn"; b.dataset.k = k;
    b.innerHTML = `<span style="color:${c.col}">■</span> ${c.name} · ${c.cap} MW · ${c.cost} M€/km`;
    b.onclick = () => { S.cableType = k; S.tool = "cable"; S.sel = null; refresh(); };
    $("cableTypes").appendChild(b);
  });
  setHint("");
  setupScene();
  refresh();
}

/* ===== UI ===== */
function buildMenu() {
  const el = $("levelList"); el.innerHTML = "";
  LEVELS.forEach((l, i) => {
    const b = document.createElement("button");
    b.className = "btn lvl"; b.disabled = i > progress;
    const count = l.redesign && !l.toAdd ? l.existing.length : l.toAdd;
    const label = l.redesign && !l.toAdd ? tr("turbinas en total", "total turbines") : tr("turbinas nuevas", "new turbines");
    const wakeGoal = l.wakeIncrease != null
      ? `${tr("estela", "wake loss")} ≤ ${tr("inicial", "initial")} + ${l.wakeIncrease} pp`
      : `${tr("estela", "wake loss")} ≤ ${l.maxWake}%`;
    b.innerHTML = `${i > progress ? "🔒 " : ""}${tr(l.name, l.nameEn)}<small>${count} ${label} · ${tr("presupuesto", "budget")} ${l.budget} M€ · ${wakeGoal}</small>`;
    b.onclick = () => startLevel(i);
    el.appendChild(b);
  });
}
function goalsState() {
  const real = S.mode === "done" && S.final;
  const cost = newCost();
  const wl = real ? S.final.wakeLoss : null;
  const aep = real ? S.final.aep : S.est ? S.est.aep : 0;
  const placed = S.turbines.filter(t => !t.fixed).length;
  const wakeText = real
    ? `${wl.toFixed(1)}%`
    : S.est
      ? (() => {
          const low = Math.max(0, Math.floor((S.est.wakeLoss - 5) / 5) * 5);
          const high = Math.ceil((S.est.wakeLoss + 5) / 5) * 5;
          return `${low}–${high}% ${tr("estimación aproximada", "rough estimate")}`;
        })()
      : tr("sin estimación", "no estimate");
  const g = [
    L.redesign
      ? { t: `${tr("Turbinas totales", "Total turbines")}: ${S.turbines.length}/${L.existing.length + L.toAdd}`, ok: turbinesLeft() === 0 }
      : { t: `${tr("Turbinas nuevas", "New turbines")}: ${placed}/${L.toAdd}`, ok: placed === L.toAdd },
    { t: `${tr("Coste", "Cost")}: ${cost.toFixed(1)} / ${L.budget} M€`, ok: cost <= L.budget },
    L.wakeIncrease != null
      ? { t: `${tr("Pérdida por estela", "Wake loss")}: ${wakeText} (${tr("máx", "max")} ${real ? S.final.baselineWakeLoss.toFixed(1) + "%" : tr("inicial", "initial")} + ${L.wakeIncrease} pp)`, ok: real ? wl <= S.final.baselineWakeLoss + L.wakeIncrease : null }
      : { t: `${tr("Pérdida por estela", "Wake loss")}: ${wakeText} (${tr("máx", "max")} ${L.maxWake}%)`, ok: real ? wl <= L.maxWake : null },
  ];
  if (L.redesign === "zone") {
    const unsafe = S.turbines.filter(t => inZone(t.x, t.y)).length;
    g.push({ t: `${tr("Turbinas en zona de sedimentos", "Turbines in sediment zone")}: ${unsafe}`, ok: unsafe === 0 });
  }
  if (L.minAEP) g.push({ t: `${tr("Producción", "Production")}: ${aep.toFixed(0)} GWh (${tr("mín", "min")} ${L.minAEP})`, ok: aep >= L.minAEP });
  return g;
}
function refresh() {
  const an = analyze(); S.an = an;
  S.est = null;
  if (S.turbines.length) {
    const r = evaluate(S.turbines, L.rose, 1, neighbors());
    S.est = { wakeLoss: (1 - r.wake / r.free) * 100, aep: r.wake * HOURS * 12 / 1000 };
  }
  document.querySelectorAll(".tool").forEach(b => b.classList.toggle("on", b.dataset.tool === S.tool));
  document.querySelectorAll("#cableTypes .btn").forEach(b => b.classList.toggle("on", S.tool === "cable" && +b.dataset.k === S.cableType));
  $("left").textContent = `(${turbinesLeft()})`;
  $("goals").innerHTML = goalsState().map(g => `<li class="${g.ok === null ? "unknown" : g.ok ? "ok" : "bad"}">${g.ok === null ? "◌" : g.ok ? "✔" : "✖"} ${g.t}</li>`).join("") +
    `<li class="${an.overload.length ? "bad" : "ok"}">${an.overload.length ? "✖" : "✔"} ${tr("Cables sobrecargados", "Overloaded cables")}: ${an.overload.length}</li>` +
    `<li class="${an.unconnected.length ? "bad" : "ok"}">${an.unconnected.length ? "✖" : "✔"} ${tr("Turbinas sin conectar", "Unconnected turbines")}: ${an.unconnected.length}</li>`;
  $("btnPlay").disabled = S.mode === "play";
  $("btnPlay").textContent = S.mode === "play" ? tr("SIMULANDO…", "SIMULATING…") : tr("▶ SIMULAR AÑO", "▶ SIMULATE YEAR");
  drawRose();
  drawCharts();
}
function setHint(t) { $("hint").textContent = t || ""; }

function applyLanguage() {
  document.documentElement.lang = language;
  document.title = "The Great Offshore Wind Quest";
  $("language").value = language;
  document.querySelectorAll("[data-es][data-en]").forEach(el => { el.textContent = el.dataset[language]; });
  buildMenu();
  if (S) {
    $("lvlName").textContent = tr(L.name, L.nameEn);
    $("lvlBrief").textContent = tr(L.brief, L.briefEn);
    setHint("");
    refresh();
    if (!$("modal").hidden) showResults();
    buildOverlay();
  }
}
$("language").onchange = e => {
  language = e.target.value;
  saveSetting("vm_language", language);
  applyLanguage();
};

function drawCharts() {
  const charts = [
    ["chartWind", "wind", "#7fd0ff"],
    ["chartEnergy", "energy", "#5cff8a"],
    ["chartWake", "loss", "#ffd23f"]
  ];
  charts.forEach(([id, key, color]) => {
    const canvas = $(id), c = canvas.getContext("2d"), w = 300, h = 90, left = 30, top = 8, bottom = 22;
    const label = canvas.previousElementSibling.textContent;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", `${label}: ${S.months.length ? S.months.map((m, i) => `${monthNames()[i]} ${m[key].toFixed(1)}`).join(", ") : tr("sin datos", "no data")}`);
    c.clearRect(0, 0, w, h);
    const max = Math.max(1, ...S.months.map(m => m[key])) * 1.15;
    c.strokeStyle = "#1f4e8c"; c.fillStyle = "#9fc4ff"; c.font = "9px monospace"; c.textAlign = "right";
    for (let i = 0; i <= 2; i++) {
      const y = top + (h - top - bottom) * i / 2;
      c.beginPath(); c.moveTo(left, y); c.lineTo(w - 3, y); c.stroke();
      c.fillText((max * (1 - i / 2)).toFixed(1), left - 3, y + 3);
    }
    const width = (w - left - 4) / 12;
    c.textAlign = "center";
    monthNames().forEach((m, i) => {
      const x = left + width * (i + 0.5);
      c.fillStyle = "#9fc4ff"; c.fillText(m, x, h - 7);
      if (S.months[i]) {
        const bh = (h - top - bottom) * S.months[i][key] / max;
        c.fillStyle = color; c.fillRect(x - width * 0.3, h - bottom - bh, width * 0.6, bh);
      }
    });
  });
}

function drawRose() {
  const c = rctx, W = 150, cx = 75, cy = 75;
  c.clearRect(0, 0, W, W);
  c.strokeStyle = "#1f4e8c"; c.lineWidth = 1;
  [20, 40, 60].forEach(r => { c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke(); });
  c.fillStyle = "#9fc4ff"; c.font = "10px monospace"; c.textAlign = "center";
  c.fillText("N", cx, 9); c.fillText("S", cx, 146); c.fillText("E", 142, 79); c.fillText(tr("O", "W"), 8, 79);
  const bars = (rose, col, fill) => {
    const mx = 0.2;
    rose.forEach((f, s) => {
      const a = (s * 30 - 90) * Math.PI / 180, r = Math.min(60, f / mx * 60), w = 0.22;
      c.beginPath(); c.moveTo(cx, cy);
      c.arc(cx, cy, r, a - w, a + w); c.closePath();
      if (fill) { c.fillStyle = col; c.fill(); } else { c.strokeStyle = col; c.stroke(); }
    });
  };
  bars(L.rose, "#3a8cf0", true);
  if (S.cur) bars(S.cur.rose, "#ffd23f", false);
  const sec = S.showSector != null && !S.cur ? S.showSector : windNow().dom, aa = (sec * 30 - 90) * Math.PI / 180;
  c.strokeStyle = "#ff6b6b"; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(aa) * 64, cy + Math.sin(aa) * 64); c.stroke();
}

/* ===== Interacción ===== */
document.querySelectorAll(".tool").forEach(b => b.onclick = () => { S.tool = b.dataset.tool; S.sel = null; refresh(); });
$("btnMenu").onclick = () => { stopSim(); $("game").hidden = true; $("menu").hidden = false; buildMenu(); };
$("btnReset").onclick = () => { stopSim(); startLevel(S.idx); };
$("btnPlay").onclick = play;
$("rotateLeft").onclick = () => rotateView(-1);
$("rotateRight").onclick = () => rotateView(1);
const ZOOM_MIN = 0.65, ZOOM_MAX = 1.6, ZOOM_STEP = 0.15;
function setZoom(value) {
  if (!S) return;
  S.zoom = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, value));
  setupScene();
}
$("zoomOut").onclick = () => setZoom(S.zoom - ZOOM_STEP);
$("zoomIn").onclick = () => setZoom(S.zoom + ZOOM_STEP);
$("zoomReset").onclick = () => setZoom(1);
function rotateView(delta) {
  S.rot = (S.rot + delta + 4) % 4;
  S.hover = null;
  setupScene();
}
rcv.onclick = e => {
  if (!S || S.mode === "play") return;
  const r = rcv.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
  S.showSector = Math.round(((Math.atan2(dx, -dy) * 180 / Math.PI) + 360) % 360 / 30) % 12; drawRose();
};

function cellAt(e) {
  const r = cv.getBoundingClientRect();
  const px = (e.clientX - r.left - cv.clientLeft) / cv.clientWidth * cv.width;
  const py = (e.clientY - r.top - cv.clientTop) / cv.clientHeight * cv.height;
  const [wx, wy] = unproj(px, py);
  return { px, py, x: Math.floor(wx), y: Math.floor(wy) };
}
function nodeAt(p) {
  let best = null, bd = 14;
  for (const n of allNodes()) {
    const [bx, by] = cen(n.x, n.y);
    const d = Math.min(Math.hypot(p.px - bx, p.py - by), Math.hypot(p.px - bx, p.py - (by - (n.sub ? 10 : 16))));
    if (d < bd) { bd = d; best = n; }
  }
  return best;
}
function segDist(p, c) {
  const a = nodeById(c.a), b = nodeById(c.b);
  const [ax, ay] = cen(a.x, a.y), [bx, by] = cen(b.x, b.y);
  const t = Math.max(0, Math.min(1, ((p.px - ax) * (bx - ax) + (p.py - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
  return Math.hypot(p.px - (ax + t * (bx - ax)), p.py - (ay + t * (by - ay)));
}
function cableAt(p) {
  let best = null, bd = 6;
  S.cables.forEach(c => { const d = segDist(p, c); if (d < bd) { bd = d; best = c; } });
  return best;
}
function connected(a, b) { // ¿ya hay camino entre a y b? (evita lazos)
  const seen = new Set([a]), q = [a];
  for (let i = 0; i < q.length; i++) for (const c of S.cables) {
    const o = c.a === q[i] ? c.b : c.b === q[i] ? c.a : null;
    if (o !== null && !seen.has(o)) { seen.add(o); q.push(o); }
  }
  return seen.has(b);
}

cv.addEventListener("mousemove", e => { S.hover = cellAt(e); });
cv.addEventListener("mouseleave", () => { S.hover = null; });
cv.addEventListener("contextmenu", e => { e.preventDefault(); S.sel = null; });
cv.addEventListener("click", e => {
  if (!S || S.mode === "play") return;
  S.mode = S.mode === "done" ? "edit" : S.mode;
  const p = cellAt(e); S.hover = p;
  if (S.tool === "turbine") {
    if (turbinesLeft() <= 0) return setHint(tr("Ya has colocado todas las turbinas; borra una para sustituirla.", "All turbines are in place; erase one to replace it."));
    const err = validTurbine(p.x, p.y);
    if (err) return setHint("⚠ " + err);
    S.turbines.push({ id: S.nextId++, x: p.x, y: p.y, fixed: false }); setHint("");
  } else if (S.tool === "cable") {
    const n = nodeAt(p);
    if (S.sel === null) {
      if (n) { S.sel = n.id; setHint(tr("Elige el nodo destino (clic derecho para cancelar).", "Choose a destination node (right-click to cancel).")); }
      else {
        const c = cableAt(p);
        if (c) { c.type = S.cableType; setHint(c.fixed ? tr("Cable existente sustituido (se cobra el cable nuevo).", "Existing cable replaced (new cable cost applies).") : tr("Sección del cable cambiada.", "Cable size changed.")); }
      }
    } else if (n && n.id !== S.sel) {
      if (S.cables.some(c => (c.a === S.sel && c.b === n.id) || (c.b === S.sel && c.a === n.id))) setHint(tr("⚠ Ese cable ya existe.", "⚠ That cable already exists."));
      else if (connected(S.sel, n.id)) setHint(tr("⚠ Eso crearía un lazo; la red debe ser radial.", "⚠ That would create a loop; the network must be radial."));
      else { S.cables.push({ a: S.sel, b: n.id, type: S.cableType, fixed: false }); setHint(""); }
      S.sel = null;
    } else S.sel = null;
  } else if (S.tool === "erase") {
    const n = nodeAt(p);
    if (n && !n.sub && canEraseTurbine(n)) {
      S.turbines = S.turbines.filter(t => t !== n);
      S.cables = S.cables.filter(c => c.a !== n.id && c.b !== n.id);
    } else {
      const c = cableAt(p);
      if (c) S.cables = S.cables.filter(x => x !== c);
      else if (n) setHint(tr("Esta turbina no se puede borrar; los cables sí se pueden borrar.", "This turbine cannot be erased; cables can always be erased."));
    }
  }
  S.months = []; S.final = null; S.cur = null;
  refresh();
});
window.addEventListener("keydown", e => { if (e.key === "Escape" && S) S.sel = null; });

/* ===== Simulación ===== */
let timer = null;
function stopSim() { if (timer) clearInterval(timer); timer = null; if (S && S.mode === "play") S.mode = "edit"; }
function play() {
  if (!S.an) refresh();
  const left = turbinesLeft();
  if (left > 0) return setHint(tr(`⚠ Faltan ${left} turbinas por colocar.`, `⚠ Place ${left} more turbines.`));
  if (L.redesign === "zone" && S.turbines.some(t => inZone(t.x, t.y))) return setHint(tr("⚠ Retira todas las turbinas de la zona de sedimentos.", "⚠ Remove all turbines from the sediment zone."));
  if (S.an.unconnected.length) return setHint(tr("⚠ Hay turbinas sin conectar a la subestación.", "⚠ Some turbines are not connected to the substation."));
  if (S.an.overload.length) return setHint(tr("⚠ Hay cables sobrecargados (en rojo). Aumenta su sección o reparte la carga.", "⚠ Cables are overloaded (red). Increase their size or distribute the load."));
  setHint(""); S.mode = "play"; S.month = 0; S.months = []; S.cur = null; S.sum = { free: 0, wake: 0 };
  if (L.wakeIncrease != null) S.baselineSum = { free: 0, wake: 0 };
  refresh();
  const step = () => {
    if (S.month >= 12) return finish();
    const m = randomMonth(S.month, L.rose); S.cur = m;
    const r = evaluate(S.turbines, m.rose, m.scale, neighbors());
    S.sum.free += r.free * HOURS; S.sum.wake += r.wake * HOURS;
    if (S.baselineSum) {
      const baseline = evaluate(L.existing.map(([x, y]) => ({ x, y })), m.rose, m.scale, neighbors());
      S.baselineSum.free += baseline.free * HOURS; S.baselineSum.wake += baseline.wake * HOURS;
    }
    S.months.push({ wind: 10.5 * m.scale * 0.886, energy: r.wake * HOURS / 1000, loss: (1 - r.wake / r.free) * 100 });
    S.month++; drawRose(); drawCharts();
  };
  step(); timer = setInterval(step, 1000);
}
function finish() {
  clearInterval(timer); timer = null; S.mode = "done"; S.cur = null;
  S.final = { wakeLoss: (1 - S.sum.wake / S.sum.free) * 100, aep: S.sum.wake / 1000, cost: newCost() };
  if (S.baselineSum) S.final.baselineWakeLoss = (1 - S.baselineSum.wake / S.baselineSum.free) * 100;
  refresh();
  const g = goalsState(), win = g.every(x => x.ok);
  if (win && S.idx + 1 > progress && S.idx + 1 < LEVELS.length) { progress = S.idx + 1; saveSetting("vm_progress", progress); }
  showResults();
}
function showResults() {
  const g = goalsState(), win = g.every(x => x.ok);
  const capacity = S.turbines.length * TURBINE.mw;
  const cf = S.final.aep * 1000 / (capacity * 8760) * 100;
  $("mTitle").textContent = win ? tr("★ ¡CAMPAÑA SUPERADA! ★", "★ CAMPAIGN COMPLETED! ★") : tr("Objetivos no cumplidos", "Goals not met");
  const rows = [
    [tr("Campaña", "Campaign"), tr(L.name, L.nameEn)],
    [tr("Turbinas del parque", "Farm turbines"), `${S.turbines.length} (${S.turbines.filter(t => !t.fixed).length} ${tr("nuevas", "new")})`],
    [tr("Producción anual", "Annual production"), `${S.final.aep.toFixed(1)} GWh`],
    [tr("Factor de capacidad neto", "Net capacity factor"), `${cf.toFixed(1)}%`],
    [tr("Pérdida por estela", "Wake loss"), `${S.final.wakeLoss.toFixed(1)}%`],
    [tr("Coste del proyecto", "Project cost"), `${S.final.cost.toFixed(1)} M€`]
  ];
  if (L.wakeIncrease != null) rows.splice(4, 0,
    [tr("Estela del parque inicial (mismo viento)", "Initial farm wake loss (same wind)"), `${S.final.baselineWakeLoss.toFixed(1)}%`]);
  $("mBody").innerHTML = `<table class="resultTable"><caption>${tr("Resultados de la campaña", "Campaign results")}</caption><tbody>` +
    rows.map(([label, value]) => `<tr><th scope="row">${label}</th><td>${value}</td></tr>`).join("") +
    `</tbody></table>` +
    (win
      ? `<p class="sharePrompt">${tr("Haz una captura para comparar tus resultados con otros jugadores.", "Take a screenshot to compare your results with other players.")}</p>`
      : `<p>${tr("Ajusta el diseño (espaciado respecto a la dirección dominante del viento, sección de cables…) e inténtalo de nuevo.", "Adjust the design (spacing relative to the prevailing wind, cable sizes…) and try again.")}</p>`) +
    `<ul>${g.map(x => `<li class="${x.ok ? "ok" : "bad"}">${x.ok ? "✔" : "✖"} ${x.t}</li>`).join("")}</ul>`;
  $("mBtns").innerHTML = "";
  const add = (t, f) => { const b = document.createElement("button"); b.className = "btn"; b.textContent = t; b.onclick = () => { $("modal").hidden = true; f(); }; $("mBtns").appendChild(b); };
  if (win && S.idx + 1 < LEVELS.length) add(tr("Siguiente campaña ▶", "Next campaign ▶"), () => startLevel(S.idx + 1));
  if (win && S.idx + 1 >= LEVELS.length) add(tr("¡Has completado el demo! Menú", "Demo completed! Menu"), () => $("btnMenu").click());
  add(tr("Seguir editando", "Continue editing"), () => { S.mode = "edit"; refresh(); });
  add(tr("Menú", "Menu"), () => $("btnMenu").click());
  $("modal").hidden = false;
}


/* ===== Render isométrico pixel art ===== */
let cam = { ox: 0, oy: 0 };
function rotateXY(x, y, turns) {
  for (let i = 0; i < turns; i++) [x, y] = [-y, x];
  return [x, y];
}
const proj = (x, y) => {
  const [rx, ry] = rotateXY(x, y, S.rot);
  return [cam.ox + (rx - ry) * TW / 2, cam.oy + (rx + ry) * TH / 2];
};
const cen = (x, y) => proj(x + 0.5, y + 0.5);
const unproj = (sx, sy) => {
  const u = (sx - cam.ox) / (TW / 2), v = (sy - cam.oy) / (TH / 2);
  return rotateXY((u + v) / 2, (v - u) / 2, (4 - S.rot) % 4);
};
const fr = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
function hash(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >> 13)) * 1274126177 | 0; return ((h ^ (h >> 16)) >>> 0) / 4294967295; }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
const mk = () => { const c = document.createElement("canvas"); c.width = CW; c.height = CH; return c; };
const seaL = mk(), landL = mk(), ovL = mk();
let boats = [], waves = [], lastT = 0;

function diamond(b, cx, cy, col, sc = 1) {
  b.fillStyle = col; const hh = TH / 2 * sc, hw = TW / 2 * sc;
  for (let dy = -Math.round(hh); dy < Math.round(hh); dy++) {
    const w = Math.round(hw * (1 - Math.abs(dy + 0.5) / hh));
    b.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1);
  }
}
function lineOn(b, x0, y0, x1, y1, col, dash) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy, n = 0; b.fillStyle = col;
  for (;;) {
    if (!dash || n % (dash * 2) < dash) b.fillRect(x0, y0, 1, 1);
    n++; if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; }
  }
}
function scanFill(pts, cb) {
  const ys = pts.map(p => p[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
  for (let y = y0; y <= y1; y++) {
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xa, ya] = pts[i], [xb, yb] = pts[j];
      if ((ya > y + 0.5) !== (yb > y + 0.5)) xs.push(xa + (y + 0.5 - ya) * (xb - xa) / (yb - ya));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) cb(Math.round(xs[k]), Math.round(xs[k + 1]), y);
  }
}

function setupScene() {
  // cámara: centra polígono + subestación
  const g = [...L.poly, [L.S.x, L.S.y], [L.S.x + 1, L.S.y + 1], ...L.neighbors.map(([x, y]) => [x + 0.5, y + 0.5])];
  const rotated = g.map(([x, y]) => rotateXY(x, y, S.rot));
  const us = rotated.map(p => p[0] - p[1]), vs = rotated.map(p => p[0] + p[1]);
  const ur = Math.max(...us) - Math.min(...us), vr = Math.max(...vs) - Math.min(...vs);
  const fitTW = Math.max(16, Math.min(38, 2 * Math.floor(Math.min(2 * (CW - 110) / ur, 4 * (CH - COAST - 80) / vr) / 2)));
  TW = Math.max(10, Math.min(60, 2 * Math.round(fitTW * S.zoom / 2))); TH = TW / 2;
  cam = { ox: 0, oy: 0 };
  const pts = g.map(([x, y]) => proj(x, y));
  const x0 = Math.min(...pts.map(p => p[0])), x1 = Math.max(...pts.map(p => p[0]));
  const y0 = Math.min(...pts.map(p => p[1])) - 34, y1 = Math.max(...pts.map(p => p[1])) + 10;
  cam.ox = CW / 2 - (x0 + x1) / 2;
  cam.oy = (COAST + CH) / 2 + 4 - (y0 + y1) / 2;
  $("zoomLevel").textContent = `${Math.round(S.zoom * 100)}%`;
  buildSea(); buildLand(); buildOverlay(); buildBoats();
  waves = Array.from({ length: 170 }, (_, i) => ({ x: hash(i, 11) * CW, y: COAST + hash(i, 12) * (CH - COAST), ph: hash(i, 13) * 6.28, len: 4 + Math.floor(hash(i, 14) * 6) }));
}
function buildSea() {
  const b = seaL.getContext("2d"), pal = ["#14498a", "#1a5498", "#1f64b8", "#2670c4", "#2f7fd0", "#3a8cdc"];
  for (let y = 0; y < CH; y += 2) for (let x = 0; x < CW; x += 2) {
    const v = 0.45 * vnoise(x / 40 + 3, y / 18) + 0.3 * vnoise(x / 14, y / 7 + 9) + 0.25 * hash(x, y);
    b.fillStyle = pal[Math.min(5, Math.floor(v * 6))]; b.fillRect(x, y, 2, 2);
  }
}
function drawIsland(b, isl) {
  const h = 0.5, tiles = [], R2 = isl.r + 2;
  for (let x = isl.x - R2; x <= isl.x + R2; x += h) for (let y = isl.y - R2; y <= isl.y + R2; y += h) {
    const d = Math.hypot(x - isl.x, y - isl.y) + (vnoise(x * 1.7 + isl.s * 9, y * 1.7) - 0.5) * 1.8;
    if (d < isl.r) tiles.push({ x, y, d, e: d > isl.r - 0.7 ? 1 : 2 + (vnoise(x * 2, y * 2 + isl.s) > 0.65 ? 1 : 0) });
  }
  tiles.sort((p, q) => p.x + p.y - q.x - q.y);
  const pos = t => proj(t.x + h / 2, t.y + h / 2);
  tiles.forEach(t => { const [cx, cy] = pos(t); diamond(b, cx, cy + 1, "rgba(220,240,255,.4)", 0.68); });
  tiles.forEach(t => {
    const [cx, cy] = pos(t), edge = t.d > isl.r - 0.7;
    for (let k = t.e; k >= 1; k--) diamond(b, cx, cy + k, "#6a5a3c", 0.52);
    diamond(b, cx, cy, edge ? "#e8d28a" : vnoise(t.x * 3, t.y * 3) > 0.5 ? "#4c9b3f" : "#56a846", 0.52);
    if (!edge && hash(Math.round(t.x * 4), Math.round(t.y * 4)) < 0.2) {
      const ty = cy - 1;
      b.fillStyle = "#5a3d22"; b.fillRect(Math.round(cx), ty - 2, 1, 3);
      b.fillStyle = "#2f7a35"; b.fillRect(Math.round(cx) - 2, ty - 6, 5, 4); b.fillStyle = "#3f9a45"; b.fillRect(Math.round(cx) - 1, ty - 8, 3, 3);
    }
  });
}
function nearPoly(x, y, m) {
  for (const [dx, dy] of [[0, 0], [m, 0], [-m, 0], [0, m], [0, -m], [m, m], [-m, -m], [m, -m], [-m, m]]) if (pointInPoly(x + dx, y + dy, L.poly)) return true;
  return false;
}
function placeIsland(i) { // coloca la isla en su ancla de pantalla, alejándola del parque
  const [wx, wy] = unproj(i.sx, i.sy); i.x = wx; i.y = wy; i.r0 = i.r0 || i.r; i.r = i.r0;
  const cx = L.poly.reduce((a, p) => a + p[0], 0) / L.poly.length, cy = L.poly.reduce((a, p) => a + p[1], 0) / L.poly.length;
  const obstacles = [...neighbors(), L.S];
  const bad = () => nearPoly(i.x, i.y, i.r + 4) || obstacles.some(n => Math.hypot(i.x - n.x, i.y - n.y) < i.r + 2);
  for (let k = 0; k < 40 && bad(); k++) {
    const nearest = obstacles.find(n => Math.hypot(i.x - n.x, i.y - n.y) < i.r + 2);
    const ox = nearest ? nearest.x : cx, oy = nearest ? nearest.y : cy;
    const dx = i.x - ox, dy = i.y - oy, d = Math.hypot(dx, dy) || 1;
    i.x += (dx || (dy ? 0 : 1)) / d * 0.6; i.y += dy / d * 0.6;
    if (k > 8) i.r = Math.max(1.3, i.r - 0.2);
  }
  i.x = Math.round(i.x); i.y = Math.round(i.y);
}
function buildLand() {
  const b = landL.getContext("2d"); b.clearRect(0, 0, CW, CH);
  const f = (x, y, w, h, c) => { b.fillStyle = c; b.fillRect(x, y, w, h); };
  (L.islands || []).forEach(i => { placeIsland(i); drawIsland(b, i); });
}
function buildOverlay() {
  const b = ovL.getContext("2d"); b.clearRect(0, 0, CW, CH);
  const pp = L.poly.map(([x, y]) => proj(x, y));
  b.fillStyle = "rgba(255,255,255,.13)"; scanFill(pp, (xa, xb, y) => b.fillRect(xa, y, xb - xa, 1));
  const xs = L.poly.map(p => p[0]), ys = L.poly.map(p => p[1]);
  for (let x = Math.floor(Math.min(...xs)) - 2; x < Math.ceil(Math.max(...xs)) + 2; x++)
    for (let y = Math.floor(Math.min(...ys)) - 2; y < Math.ceil(Math.max(...ys)) + 2; y++) {
    if (pointInPoly(x + .5, y + .5, L.poly) && !inZone(x, y)) { const [cx, cy] = cen(x, y); b.fillStyle = "rgba(255,255,255,.35)"; b.fillRect(Math.round(cx), Math.round(cy), 1, 1); }
  }
  L.zones.forEach(z => {
    const zp = [[z[0], z[1]], [z[2], z[1]], [z[2], z[3]], [z[0], z[3]]].map(([x, y]) => proj(x, y));
    scanFill(zp, (xa, xb, y) => { b.fillStyle = "rgba(220,50,50,.3)"; b.fillRect(xa, y, xb - xa, 1);
      b.fillStyle = "rgba(255,120,120,.5)"; for (let x = xa; x < xb; x++) if ((x + y) % 6 === 0) b.fillRect(x, y, 1, 1); });
    for (let i = 0; i < 4; i++) lineOn(b, zp[i][0], zp[i][1], zp[(i + 1) % 4][0], zp[(i + 1) % 4][1], "#ff5c5c", 0);
    const c = proj((z[0] + z[2]) / 2, (z[1] + z[3]) / 2); b.fillStyle = "#fff"; b.font = "bold 8px monospace"; b.textAlign = "center"; b.fillText(tr("SEDIMENTO", "SEDIMENT"), c[0], c[1] + 3);
  });
  for (let i = 0; i < pp.length; i++) {
    const a = pp[i], c = pp[(i + 1) % pp.length];
    lineOn(b, a[0], a[1] + 1, c[0], c[1] + 1, "rgba(0,20,60,.6)", 4); lineOn(b, a[0], a[1], c[0], c[1], "#ffe35c", 4);
  }
}
function buildBoats() {
  boats = [];
  const neighborNodes = neighbors();
  const near = (x, y) => {
    if (Math.hypot(x - L.S.x, y - L.S.y) < 3) return true;
    if (neighborNodes.some(n => Math.hypot(x - n.x, y - n.y) < 2)) return true;
    if ((L.islands || []).some(i => Math.hypot(x - i.x, y - i.y) < i.r + 2)) return true;
    return nearPoly(x, y, 2);
  };
  const types = ["cargo", "service", "sail", "ferry", "sail", "service", "cargo"];
  const cand = [];
  for (const ax of ["x", "y"]) for (let c = -16; c <= 34; c += 2) {
    let best = null, run = null;
    for (let t = -50; t <= 70; t += 0.5) {
      const [wx, wy] = ax === "x" ? [t, c] : [c, t], [sx, sy] = proj(wx, wy);
      const ok = sx > -20 && sx < CW + 20 && sy > COAST + 12 && sy < CH - 6 && !near(wx, wy);
      if (ok) { if (!run) run = { lo: t, hi: t }; run.hi = t; if (!best || run.hi - run.lo > best.hi - best.lo) best = { ...run }; } else run = null;
    }
    if (best && best.hi - best.lo >= 5) cand.push({ ax, c, ...best });
  }
  cand.sort((p, q) => (q.hi - q.lo) - (p.hi - p.lo));
  const chosen = [];
  for (const cd of cand) { if (chosen.length >= 7) break; if (!chosen.some(o => o.ax === cd.ax && Math.abs(o.c - cd.c) < 4)) chosen.push(cd); }
  chosen.forEach((ln, n) => {
    const type = types[n % types.length], dir = hash(n, 5) > 0.5 ? 1 : -1;
    boats.push({ ax: ln.ax, c: ln.c, lo: ln.lo, hi: ln.hi, t: ln.lo + (ln.hi - ln.lo) * hash(n, 6), dir, type, v: type === "cargo" ? 0.35 : type === "ferry" ? 0.55 : 0.7 });
  });
}
function boatSprite(type) {
  const r = (x, y, w, h, c) => fr(x, y, w, h, c);
  if (type === "cargo") {
    r(-18, -3, 36, 5, "#2b3a4f"); r(-18, -3, 36, 1, "#c0392b"); r(-14, -8, 6, 5, "#e67e22"); r(-8, -8, 6, 5, "#3498db"); r(-2, -8, 6, 5, "#e74c3c"); r(-14, -13, 6, 5, "#2ecc71"); r(-8, -13, 6, 5, "#e67e22");
    r(8, -11, 7, 8, "#eee"); r(10, -13, 3, 2, "#aaa");
  } else if (type === "service") {
    r(-10, -2, 20, 4, "#c0392b"); r(-10, 2, 20, 1, "#7a1f16"); r(-3, -7, 8, 5, "#eee"); r(-1, -9, 3, 2, "#ccc"); r(-9, -3, 6, 1, "#ddd");
  } else if (type === "sail") {
    r(-6, -1, 12, 3, "#f5f5f5"); r(-6, 2, 12, 1, "#8aa"); r(0, -14, 1, 13, "#ddd");
    for (let i = 0; i < 11; i++) r(1, -13 + i, Math.ceil(i * 0.6) + 1, 1, "#fff");
  } else {
    r(-14, -3, 28, 5, "#fff"); r(-14, 1, 28, 1, "#2a6fb8"); r(-10, -8, 18, 5, "#e8eef2"); for (let x = -8; x < 6; x += 3) r(x, -6, 2, 1, "#3a6fa8"); r(2, -11, 4, 3, "#d9342b");
  }
}
function windNow() { // viento instantáneo mostrado: mes en curso o media anual
  const rose = S.cur ? S.cur.rose : L.rose, scale = S.cur ? S.cur.scale : 1;
  return { speed: 10.5 * 0.886 * scale, dom: rose.indexOf(Math.max(...rose)), rose };
}

function drawWaves(t, dt) {
  const w = windNow(), th = w.dom * 30 * Math.PI / 180, ux = -Math.sin(th), uy = Math.cos(th);
  const [rx, ry] = rotateXY(ux, uy, S.rot);
  const sx = (rx - ry), sy = (rx + ry) * 0.5, nm = Math.hypot(sx, sy), dx = sx / nm, dy = sy / nm;
  const inten = Math.max(0.12, Math.min(1.1, (w.speed - 3) / 9));
  const spd = 4 + 22 * inten;
  waves.forEach((wv, i) => {
    wv.x += dx * spd * dt; wv.y += dy * spd * dt * 0.8;
    if (wv.x < -12) wv.x += CW + 24; if (wv.x > CW + 12) wv.x -= CW + 24;
    if (wv.y < COAST) wv.y += CH - COAST; if (wv.y > CH) wv.y -= CH - COAST;
    const vis = Math.sin(t * (0.8 + inten) + wv.ph);
    if (vis < 0.25 - inten * 0.5 || (i % 170) / 170 > 0.35 + inten * 0.65) return; // más olas con más viento
    const len = Math.round(wv.len * (0.6 + inten)), a = 0.2 + 0.5 * inten * (0.6 + 0.4 * vis);
    fr(wv.x, wv.y + 1, len, 1, `rgba(8,40,100,${a * 0.5})`);
    fr(wv.x, wv.y, len, 1, `rgba(255,255,255,${a})`);
    fr(wv.x + 2, wv.y - 1, Math.max(1, len - 4), 1, `rgba(255,255,255,${a * 0.8})`);
    if (inten > 0.65 && i % 3 === 0) { fr(wv.x + len, wv.y - 1, 2, 1, "rgba(255,255,255,.8)"); fr(wv.x - 1, wv.y + 1, 2, 1, "rgba(255,255,255,.6)"); }
  });
}
function drawBoats(t, dt) {
  boats.forEach(bt => {
    bt.t += bt.dir * bt.v * dt; if (bt.t > bt.hi) bt.t = bt.lo; if (bt.t < bt.lo) bt.t = bt.hi;
    const [x, y] = bt.ax === "x" ? proj(bt.t, bt.c) : proj(bt.c, bt.t);
    const [rx, ry] = rotateXY(bt.ax === "x" ? bt.dir : 0, bt.ax === "y" ? bt.dir : 0, S.rot);
    const sign = Math.sign(rx - ry) || 1, by = y + Math.sin(t * 1.5 + bt.c) * 1;
    ctx.save(); ctx.translate(Math.round(x), Math.round(by)); ctx.scale(sign, 1);
    fr(-24, 3, 12, 1, "rgba(255,255,255,.65)"); fr(-30, 4, 14, 1, "rgba(255,255,255,.4)"); fr(-34, 5, 10, 1, "rgba(255,255,255,.25)");
    boatSprite(bt.type); ctx.restore();
  });
}

function drawTurbine(cx, cy, ang, isNew, neighbor = false, movable = false, unsafe = false) {
  ctx.save(); ctx.translate(Math.round(cx), Math.round(cy)); ctx.scale(1.2, 1.2);
  cx = 0; cy = 0;
  fr(cx - 7, cy + 1, 16, 4, "rgba(0,25,70,.3)"); // sombra en el agua
  for (let k = 1; k < 16; k++) fr(cx + k, cy + 2 + (k >> 1), 1, 1, "rgba(0,25,70,.25)"); // sombra de la torre
  fr(cx - 8, cy + 3, 16, 1, "rgba(255,255,255,.55)"); fr(cx - 5, cy + 4, 10, 1, "rgba(255,255,255,.4)");
  fr(cx - 4, cy - 4, 2, 7, "#d9a300"); fr(cx + 2, cy - 4, 2, 7, "#d9a300"); fr(cx - 3, cy - 2, 6, 1, "#ffc928");
  fr(cx - 4, cy - 5, 8, 2, "#ffc928");
  fr(cx - 1, cy - 16, 3, 12, "#f2f5f7"); fr(cx + 1, cy - 16, 1, 12, "#c3ced6");
  const hy = cy - 17;
  for (let i = 0; i < 3; i++) {
    const a = ang + i * 2 * Math.PI / 3;
    for (let k = 2; k <= 14; k++) fr(cx + Math.cos(a) * k * 1.0, hy + Math.sin(a) * k * 0.9, k < 10 ? 2 : 1, k < 10 ? 2 : 1, k >= 12 ? "#d9342b" : "#fff");
  }
  fr(cx - 2, hy - 2, 5, 5, "#e6edf2");
  if (neighbor) fr(cx - 2, cy + 6, 5, 3, "#cf8fff");
  else if (isNew) fr(cx - 1, cy + 6, 5, 3, "#ffd23f");
  else if (movable) fr(cx - 1, cy + 6, 5, 3, unsafe ? "#ff5c5c" : "#70e5ff");
  ctx.restore();
}
function drawSub(n) {
  const [cx0, cy0] = cen(n.x, n.y), cx = Math.round(cx0), cy = Math.round(cy0);
  fr(cx - 13, cy + 4, 26, 1, "rgba(255,255,255,.6)"); fr(cx - 12, cy + 5, 26, 3, "rgba(0,25,70,.3)");
  [-11, -4, 3, 10].forEach(o => fr(cx + o, cy - 3, 2, 8, "#d9a300"));
  fr(cx - 13, cy - 5, 26, 3, "#ffc928"); fr(cx - 13, cy - 2, 26, 1, "#a37d00");
  fr(cx - 9, cy - 16, 17, 11, "#dfe5ea"); fr(cx - 9, cy - 16, 17, 2, "#9aa6b0"); fr(cx + 4, cy - 14, 4, 9, "#c4ccd3");
  for (let x = -7; x < 3; x += 4) fr(cx + x, cy - 11, 2, 2, "#4a7aa8");
  fr(cx + 6, cy - 23, 2, 8, "#d9342b"); fr(cx + 6, cy - 21, 2, 2, "#fff");
  fr(cx - 5, cy - 18, 5, 2, "#ffe35c");
}
function outlineCell(x, y, col) {
  const p = [proj(x, y), proj(x + 1, y), proj(x + 1, y + 1), proj(x, y + 1)];
  ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath(); p.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.stroke();
}
function drawWakeShadows(sector) {
  const th = sector * 30 * Math.PI / 180, ux = -Math.sin(th), uy = Math.cos(th), px = -uy, py = ux, N = 12, step = 1;
  [...S.turbines, ...neighbors()].forEach(tb => {
    const x = tb.x + 0.5, y = tb.y + 0.5;
    const radius = TURBINE.radius;
    for (let i = 0; i < N; i++) {
      const d0 = i * step, d1 = (i + 1) * step + 0.06, r0 = (radius + K_WAKE * d0 * CELL_M) / CELL_M, r1 = (radius + K_WAKE * d1 * CELL_M) / CELL_M;
      const def = 0.553 * Math.pow(radius / (r0 * CELL_M), 2), a = Math.min(0.55, def * 0.9);
      const q = [[x + ux * d0 + px * r0, y + uy * d0 + py * r0], [x + ux * d1 + px * r1, y + uy * d1 + py * r1],
                 [x + ux * d1 - px * r1, y + uy * d1 - py * r1], [x + ux * d0 - px * r0, y + uy * d0 - py * r0]].map(([a1, b1]) => proj(a1, b1));
      ctx.fillStyle = `rgba(5,20,70,${a})`; ctx.beginPath(); q.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill();
    }
  });
}

function drawMapRose(rose, selected) {
  const cx = CW - 52, cy = CH - 38;
  const offset = (x, y, scale) => {
    const [rx, ry] = rotateXY(x, y, S.rot);
    return [(rx - ry) * scale, (rx + ry) * scale * 0.5];
  };
  fr(cx - 47, cy - 34, 94, 68, "rgba(0,10,40,.75)");
  ctx.strokeStyle = "#7697c0"; ctx.lineWidth = 0.7;
  for (const r of [0.5, 1]) {
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = i * Math.PI / 24, [x, y] = offset(Math.sin(a), -Math.cos(a), 23 * r);
      if (i === 0) ctx.moveTo(cx + x, cy + y); else ctx.lineTo(cx + x, cy + y);
    }
    ctx.stroke();
  }
  rose.forEach((f, s) => {
    const a = s * Math.PI / 6, r = Math.min(1, f / 0.2) * 23;
    const [x1, y1] = offset(Math.sin(a - 0.21), -Math.cos(a - 0.21), r);
    const [x2, y2] = offset(Math.sin(a + 0.21), -Math.cos(a + 0.21), r);
    ctx.fillStyle = s === selected ? "#ff6b6b" : "#3a8cf0";
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + x1, cy + y1); ctx.lineTo(cx + x2, cy + y2); ctx.closePath(); ctx.fill();
  });
  [["N", 0, -1], ["E", 1, 0], ["S", 0, 1], [tr("O", "W"), -1, 0]].forEach(([label, x, y]) => {
    const [dx, dy] = offset(x, y, 29);
    ctx.fillStyle = label === "N" ? "#ff6b6b" : "#fff";
    ctx.font = "bold 8px monospace"; ctx.textAlign = "center"; ctx.fillText(label, cx + dx, cy + dy + 3);
  });
}

function render(ms) {
  const t = ms / 1000, dt = Math.min(0.1, t - lastT); lastT = t;
  ctx.drawImage(seaL, 0, 0);
  drawWaves(t, dt);
  ctx.drawImage(landL, 0, 0);
  ctx.drawImage(ovL, 0, 0);
  drawBoats(t, dt);
  const w = windNow(), sector = S.showSector != null && !S.cur ? S.showSector : w.dom;
  drawWakeShadows(sector);
  // cables
  S.cables.forEach(c => {
    const a = nodeById(c.a), b = nodeById(c.b), fl = (S.an.flow.get(c) || 0), over = fl > CABLES[c.type].cap;
    const col = over && Math.floor(t * 4) % 2 ? "#ff2a2a" : over ? "#a00" : CABLES[c.type].col;
    const [ax, ay0] = cen(a.x, a.y), [bx, by0] = cen(b.x, b.y), ay = ay0 + 2, by = by0 + 2;
    lineOn(ctx, ax, ay + 1, bx, by + 1, "rgba(0,20,60,.5)", 0); lineOn(ctx, ax, ay, bx, by, col, 0); lineOn(ctx, ax, ay - 1, bx, by - 1, col, 0);
    const mx = Math.round((ax + bx) / 2 - 12), my = Math.round((ay + by) / 2 - 4);
    fr(mx, my, 24, 9, "rgba(0,10,40,.65)");
    ctx.fillStyle = over ? "#ff6b6b" : "#fff"; ctx.font = "8px monospace"; ctx.textAlign = "left"; ctx.fillText(`${fl}/${CABLES[c.type].cap}`, mx + 1, my + 7);
  });
  // entidades por profundidad
  const ang = S.mode === "play" ? t * (S.cur ? 0.35 * S.cur.scale * 9 : 1) : t * 0.9;
  const depth = (x, y) => rotateXY(x, y, S.rot).reduce((a, b) => a + b, 0);
  const ents = [...S.turbines, ...neighbors()].map(tb => ({ d: depth(tb.x, tb.y), tb }));
  ents.push({ d: depth(L.S.x, L.S.y), sub: true });
  ents.sort((a, b) => a.d - b.d);
  ents.forEach(e => {
    if (e.sub) { drawSub(L.S); return; }
    const tb = e.tb, [cx, cy] = cen(tb.x, tb.y);
    drawTurbine(cx, cy, ang + (tb.id || 0), !tb.fixed, tb.neighbor, !tb.neighbor && canEraseTurbine(tb), inZone(tb.x, tb.y));
  });
  if (S.sel !== null) { const n = nodeById(S.sel); outlineCell(n.x, n.y, "#ffe35c"); }
  // fantasma
  if (S.hover && S.mode !== "play" && S.tool === "turbine") {
    const h = S.hover, err = validTurbine(h.x, h.y), left = turbinesLeft() > 0;
    const [cx, cy] = cen(h.x, h.y);
    ctx.globalAlpha = .6; drawTurbine(cx, cy, 0, false); ctx.globalAlpha = 1;
    outlineCell(h.x, h.y, err || !left ? "#ff4040" : "#5cff8a");
    ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 1; ctx.beginPath();
    const spacing = MIN_DIST;
    for (let a = 0; a <= 32; a++) { const q = proj(h.x + .5 + Math.cos(a / 32 * 6.283) * spacing, h.y + .5 + Math.sin(a / 32 * 6.283) * spacing); a ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
    ctx.stroke();
  }
  if (S.sel !== null && S.hover) { const a = nodeById(S.sel), [ax, ay] = cen(a.x, a.y); lineOn(ctx, ax, ay, S.hover.px, S.hover.py, "rgba(255,255,255,.7)", 2); }
  drawMapRose(w.rose, sector);
  // HUD de viento
  const dirs = tr(["N", "NNE", "ENE", "E", "ESE", "SSE", "S", "SSO", "OSO", "O", "ONO", "NNO"], ["N", "NNE", "ENE", "E", "ESE", "SSE", "S", "SSW", "WSW", "W", "WNW", "NNW"]);
  const txt = `${S.cur ? monthNames()[S.month - 1] + " · " : ""}${tr("Viento", "Wind")} ${w.speed.toFixed(1)} m/s · ${tr("de", "from")} ${dirs[sector]}`;
  ctx.font = "bold 9px monospace"; ctx.textAlign = "left";
  fr(4, CH - 15, Math.ceil(ctx.measureText(txt).width) + 6, 12, "rgba(0,10,40,.7)");
  ctx.fillStyle = "#fff"; ctx.fillText(txt, 7, CH - 6);
}
function loop(ms) { if (S && !$("game").hidden) render(ms); requestAnimationFrame(loop); }
applyLanguage(); requestAnimationFrame(loop);
