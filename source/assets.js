// Generates all artwork for the Christmas quiz as PNGs (SVG -> sharp)
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");
const OUT = path.join(__dirname, "img");
fs.mkdirSync(OUT, { recursive: true });

// deterministic RNG
let seed = 12345;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const rr = (a, b) => a + rnd() * (b - a);

const save = (name, svg, w, h) =>
  sharp(Buffer.from(svg), { density: 96 }).resize(w, h).png({ compressionLevel: 9 }).toFile(path.join(OUT, name));

const W = 2400, H = 1350;

function snowDots(n, maxR = 4, op = 0.7, yMax = H) {
  let s = "";
  for (let i = 0; i < n; i++) s += `<circle cx="${rr(0, W)}" cy="${rr(0, yMax)}" r="${rr(0.8, maxR)}" fill="#fff" opacity="${rr(0.15, op)}"/>`;
  return s;
}
function bokeh(n, colors, rMin, rMax, op) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const c = colors[Math.floor(rnd() * colors.length)];
    s += `<circle cx="${rr(0, W)}" cy="${rr(0, H * 0.85)}" r="${rr(rMin, rMax)}" fill="${c}" opacity="${rr(op * 0.4, op)}"/>`;
  }
  return s;
}
function snowDrift(base, color = "#ffffff", op = 1) {
  // soft wavy snowbank along the bottom
  let d = `M0 ${H} L0 ${base}`;
  const n = 8;
  for (let i = 0; i < n; i++) {
    const x1 = (W / n) * (i + 0.5), x2 = (W / n) * (i + 1);
    d += ` Q${x1} ${base - rr(10, 45)} ${x2} ${base + rr(-15, 15)}`;
  }
  d += ` L${W} ${H} Z`;
  return `<path d="${d}" fill="${color}" opacity="${op}"/>`;
}
function pine(x, baseY, h, fill, snow = true) {
  const w = h * 0.55;
  let s = `<rect x="${x - h * 0.03}" y="${baseY - h * 0.1}" width="${h * 0.06}" height="${h * 0.1}" fill="${fill}"/>`;
  const tiers = 4;
  for (let t = 0; t < tiers; t++) {
    const top = baseY - h + (h * 0.22) * t;
    const bot = baseY - h * 0.08 - (h * 0.18) * (tiers - 1 - t) * 0.55;
    const tw = (w / 2) * (0.45 + 0.55 * ((t + 1) / tiers));
    s += `<path d="M${x} ${top} L${x + tw} ${bot} L${x - tw} ${bot} Z" fill="${fill}"/>`;
    if (snow) s += `<path d="M${x} ${top} L${x + tw * 0.35} ${top + (bot - top) * 0.35} Q${x} ${top + (bot - top) * 0.42} ${x - tw * 0.35} ${top + (bot - top) * 0.35} Z" fill="#ffffff" opacity="0.9"/>`;
  }
  return s;
}

// ---------- Backgrounds ----------
function roundBg(center, mid, edge, accent, rays = false) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="g" cx="50%" cy="42%" r="75%">
      <stop offset="0" stop-color="${center}"/><stop offset="0.55" stop-color="${mid}"/><stop offset="1" stop-color="${edge}"/>
    </radialGradient>
    <filter id="b1"><feGaussianBlur stdDeviation="22"/></filter>
    <filter id="b2"><feGaussianBlur stdDeviation="8"/></filter>
    <filter id="b3"><feGaussianBlur stdDeviation="2"/></filter>
    <filter id="b4"><feGaussianBlur stdDeviation="40"/></filter>
    <linearGradient id="snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d7e6f5"/></linearGradient>
    <radialGradient id="vig" cx="50%" cy="50%" r="70%"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  ${rays ? `<g filter="url(#b4)" opacity="0.35">${Array.from({ length: 9 }, (_, i) => {
    const a = -60 + i * 15; const x2 = W / 2 + Math.tan((a * Math.PI) / 180) * H * 1.2;
    return `<path d="M${W / 2 - 20} -50 L${x2 - 90} ${H} L${x2 + 90} ${H} L${W / 2 + 20} -50 Z" fill="#fff6d8" opacity="${i % 2 ? 0.5 : 0.25}"/>`;
  }).join("")}</g>` : ""}
  <g filter="url(#b1)">${bokeh(18, [accent, "#ffd27a", "#ffffff"], 40, 110, 0.22)}</g>
  <g filter="url(#b2)">${bokeh(30, [accent, "#ffd27a", "#ffe9b0"], 10, 35, 0.35)}</g>
  <g filter="url(#b3)">${snowDots(220, 4.5, 0.75)}</g>
  <rect width="${W}" height="${H}" fill="url(#vig)"/>
  <g filter="url(#b2)">${snowDrift(H - 70, "#ffffff", 0.35)}</g>
  ${snowDrift(H - 40, "url(#snow)", 0.95)}
</svg>`;
}

function titleBg() {
  let stars = "";
  for (let i = 0; i < 260; i++) stars += `<circle cx="${rr(0, W)}" cy="${rr(0, H * 0.7)}" r="${rr(0.6, 2.6)}" fill="#fff" opacity="${rr(0.2, 0.95)}"/>`;
  let farTrees = "", nearTrees = "";
  for (let i = 0; i < 26; i++) farTrees += pine(rr(0, W), H - rr(190, 230), rr(140, 230), "#0d2a3e", true);
  for (let i = 0; i < 14; i++) { const x = rnd() < 0.5 ? rr(0, W * 0.3) : rr(W * 0.7, W); nearTrees += pine(x, H - rr(70, 110), rr(260, 420), "#06192a", true); }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#040a1f"/><stop offset="0.45" stop-color="#0b1c45"/><stop offset="0.8" stop-color="#1d3d74"/><stop offset="1" stop-color="#2b5590"/>
    </linearGradient>
    <linearGradient id="aur" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#2cf0a5" stop-opacity="0"/><stop offset="0.3" stop-color="#2cf0a5" stop-opacity="0.55"/><stop offset="0.6" stop-color="#7a5cff" stop-opacity="0.35"/><stop offset="1" stop-color="#2cf0a5" stop-opacity="0"/>
    </linearGradient>
    <filter id="b4"><feGaussianBlur stdDeviation="45"/></filter>
    <filter id="b2"><feGaussianBlur stdDeviation="10"/></filter>
    <filter id="b1"><feGaussianBlur stdDeviation="1.4"/></filter>
    <radialGradient id="moon" cx="40%" cy="40%" r="60%"><stop offset="0" stop-color="#fffbe9"/><stop offset="1" stop-color="#e6dcbc"/></radialGradient>
    <linearGradient id="hill1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9f2ff"/><stop offset="1" stop-color="#9fb8d9"/></linearGradient>
    <linearGradient id="hill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9daf0"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <g filter="url(#b4)">
    <path d="M-100 330 C 400 150, 800 420, 1300 260 S 2100 120, 2600 300 L2600 420 C 2100 260, 1700 520, 1200 380 S 300 300, -100 460 Z" fill="url(#aur)"/>
  </g>
  <g filter="url(#b1)">${stars}</g>
  <path d="M0 ${H - 230} Q ${W * 0.25} ${H - 330} ${W * 0.5} ${H - 240} T ${W} ${H - 260} L${W} ${H} L0 ${H} Z" fill="url(#hill1)" opacity="0.9"/>
  ${farTrees}
  <path d="M0 ${H - 110} Q ${W * 0.3} ${H - 200} ${W * 0.6} ${H - 120} T ${W} ${H - 130} L${W} ${H} L0 ${H} Z" fill="url(#hill2)"/>
  ${nearTrees}
  <path d="M0 ${H - 50} Q ${W * 0.4} ${H - 110} ${W * 0.7} ${H - 60} T ${W} ${H - 55} L${W} ${H} L0 ${H} Z" fill="#ffffff"/>
  <g filter="url(#b1)">${snowDots(160, 4, 0.8, H - 150)}</g>
</svg>`;
}

// ---------- Ornaments ----------
// Bauble: canvas 400x1200, pivot (image centre) = top of string, so rotating the picture swings it.
function bauble(color, num) {
  const pal = {
    gold: ["#fff1b8", "#e8b64c", "#9a6a12"],
    red: ["#ff8a8a", "#d4162e", "#6e0612"],
    green: ["#8ff0b5", "#1f9a5a", "#0a4024"],
    blue: ["#a9d3ff", "#2a6fd6", "#0b2a63"],
    silver: ["#ffffff", "#c9d6e6", "#6f7f96"],
  }[color];
  const numFill = color === "gold" || color === "silver" ? "#5c1010" : "#fff4d6";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="1200">
  <defs>
    <radialGradient id="ball" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="${pal[0]}"/><stop offset="0.45" stop-color="${pal[1]}"/><stop offset="1" stop-color="${pal[2]}"/></radialGradient>
    <linearGradient id="cap" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6116"/><stop offset="0.5" stop-color="#ffe7a0"/><stop offset="1" stop-color="#8a6116"/></linearGradient>
    <filter id="sh"><feGaussianBlur stdDeviation="10"/></filter>
    <filter id="soft"><feGaussianBlur stdDeviation="6"/></filter>
  </defs>
  <line x1="200" y1="600" x2="200" y2="790" stroke="#e8c76a" stroke-width="5"/>
  <circle cx="200" cy="780" r="14" fill="none" stroke="#e8c76a" stroke-width="5"/>
  <ellipse cx="215" cy="1000" rx="168" ry="168" fill="#000" opacity="0.35" filter="url(#sh)"/>
  <circle cx="200" cy="985" r="170" fill="url(#ball)"/>
  ${num == null ? `
    <path d="M38 940 Q200 990 362 940" stroke="#ffe7a0" stroke-width="10" fill="none" opacity="0.9"/>
    <path d="M38 1030 Q200 1080 362 1030" stroke="#ffe7a0" stroke-width="10" fill="none" opacity="0.9"/>
    ${[70, 130, 200, 270, 330].map((x, i) => `<circle cx="${x}" cy="${985 + (i % 2 ? 4 : 0)}" r="11" fill="#ffe7a0"/>`).join("")}` : ""}
  <ellipse cx="140" cy="900" rx="55" ry="32" fill="#fff" opacity="0.45" transform="rotate(-35 140 900)" filter="url(#soft)"/>
  <ellipse cx="128" cy="888" rx="18" ry="10" fill="#fff" opacity="0.85" transform="rotate(-35 128 888)"/>
  <rect x="165" y="795" width="70" height="40" rx="8" fill="url(#cap)"/>
  <rect x="165" y="805" width="70" height="4" fill="#7a5410" opacity="0.6"/><rect x="165" y="818" width="70" height="4" fill="#7a5410" opacity="0.6"/>
  ${num != null ? `<text x="200" y="${985 + 62}" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="${num >= 10 ? 160 : 180}" fill="${numFill}" stroke="${color === "gold" ? "#fff3c4" : "none"}" stroke-width="2">${num}</text>` : ""}
</svg>`;
}

function snowflake() {
  const arm = (a) => `<g transform="rotate(${a} 100 100)">
    <line x1="100" y1="100" x2="100" y2="12" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
    <line x1="100" y1="40" x2="78" y2="22" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    <line x1="100" y1="40" x2="122" y2="22" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    <line x1="100" y1="64" x2="84" y2="50" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    <line x1="100" y1="64" x2="116" y2="50" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><defs><filter id="g"><feGaussianBlur stdDeviation="3"/></filter></defs>
  <g filter="url(#g)" opacity="0.7">${[0, 60, 120, 180, 240, 300].map(arm).join("")}</g>
  ${[0, 60, 120, 180, 240, 300].map(arm).join("")}<circle cx="100" cy="100" r="9" fill="#fff"/></svg>`;
}

function starPath(cx, cy, R, r, n = 5) {
  let d = "";
  for (let i = 0; i < n * 2; i++) {
    const rad = i % 2 ? r : R; const a = (Math.PI / n) * i - Math.PI / 2;
    d += (i ? "L" : "M") + (cx + rad * Math.cos(a)).toFixed(1) + " " + (cy + rad * Math.sin(a)).toFixed(1) + " ";
  }
  return d + "Z";
}
function star() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><defs>
  <radialGradient id="s" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#fffbe0"/><stop offset="0.5" stop-color="#ffd45c"/><stop offset="1" stop-color="#c88a10"/></radialGradient>
  <filter id="g"><feGaussianBlur stdDeviation="22"/></filter></defs>
  <circle cx="200" cy="205" r="150" fill="#ffd45c" opacity="0.45" filter="url(#g)"/>
  <path d="${starPath(200, 210, 170, 70)}" fill="url(#s)" stroke="#fff3c0" stroke-width="4"/></svg>`;
}
function sparkle() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><defs><filter id="g"><feGaussianBlur stdDeviation="8"/></filter></defs>
  <circle cx="100" cy="100" r="45" fill="#fff3b0" opacity="0.7" filter="url(#g)"/>
  <path d="M100 5 Q110 90 195 100 Q110 110 100 195 Q90 110 5 100 Q90 90 100 5 Z" fill="#fffbe6"/>
  <path d="M100 45 Q104 96 155 100 Q104 104 100 155 Q96 104 45 100 Q96 96 100 45 Z" fill="#ffd45c"/></svg>`;
}

function tree() {
  const w = 800, h = 1100;
  let lights = "", balls = "";
  const layers = [[180, 330, 150], [290, 520, 250], [450, 720, 330], [640, 930, 400]];
  let s = "";
  layers.forEach(([top, bot, half], i) => {
    s += `<path d="M400 ${top - 120} Q ${400 + half * 0.5} ${bot - 120} ${400 + half} ${bot} Q 400 ${bot + 40} ${400 - half} ${bot} Q ${400 - half * 0.5} ${bot - 120} 400 ${top - 120} Z" fill="url(#tg)"/>`;
    s += `<path d="M${400 - half} ${bot} Q 400 ${bot + 40} ${400 + half} ${bot} Q 400 ${bot + 10} ${400 - half} ${bot} Z" fill="#ffffff" opacity="0.85"/>`;
    // garland
    const gy = bot - 70;
    s += `<path d="M${400 - half * 0.85} ${gy - 40} Q 400 ${gy + 50} ${400 + half * 0.85} ${gy - 60}" stroke="#ffd45c" stroke-width="7" fill="none" opacity="0.9"/>`;
    for (let k = 0; k < 6 + i * 2; k++) {
      const x = 400 - half * 0.8 + rnd() * half * 1.6; const y = top - 40 + rnd() * (bot - top);
      const ins = Math.abs(x - 400) < half * ((y - (top - 120)) / (bot - top + 120)) * 0.9;
      if (!ins) continue;
      const c = ["#ff3b3b", "#ffd45c", "#4fc3ff", "#ff7ad9", "#ffffff"][k % 5];
      lights += `<circle cx="${x}" cy="${y}" r="16" fill="${c}" opacity="0.5" filter="url(#gl)"/><circle cx="${x}" cy="${y}" r="7" fill="${c}"/>`;
    }
    for (let k = 0; k < 3 + i; k++) {
      const x = 400 - half * 0.7 + rnd() * half * 1.4; const y = bot - 30 - rnd() * (bot - top) * 0.6;
      const ins = Math.abs(x - 400) < half * ((y - (top - 120)) / (bot - top + 120)) * 0.85;
      if (!ins) continue;
      const c = ["#d4162e", "#e8b64c", "#2a6fd6", "#c9d6e6"][k % 4];
      balls += `<circle cx="${x}" cy="${y}" r="22" fill="${c}"/><circle cx="${x - 7}" cy="${y - 7}" r="6" fill="#fff" opacity="0.7"/>`;
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs>
    <linearGradient id="tg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2fa865"/><stop offset="0.6" stop-color="#11633a"/><stop offset="1" stop-color="#073821"/></linearGradient>
    <linearGradient id="trunk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a2a12"/><stop offset="0.5" stop-color="#7a4a22"/><stop offset="1" stop-color="#3a1f0c"/></linearGradient>
    <filter id="gl"><feGaussianBlur stdDeviation="6"/></filter></defs>
    <rect x="360" y="940" width="80" height="120" fill="url(#trunk)"/>
    ${s}${balls}${lights}</svg>`;
}

function gifts() {
  const box = (x, y, w, h, c1, c2, rib) => `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c1}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="url(#shade)"/>
    <rect x="${x - 8}" y="${y - 30}" width="${w + 16}" height="38" rx="6" fill="${c2}"/>
    <rect x="${x + w / 2 - 14}" y="${y - 30}" width="28" height="${h + 30}" fill="${rib}"/>
    <path d="M${x + w / 2} ${y - 30} C ${x + w / 2 - 90} ${y - 120}, ${x + w / 2 - 110} ${y - 20}, ${x + w / 2} ${y - 30} Z" fill="${rib}"/>
    <path d="M${x + w / 2} ${y - 30} C ${x + w / 2 + 90} ${y - 120}, ${x + w / 2 + 110} ${y - 20}, ${x + w / 2} ${y - 30} Z" fill="${rib}"/>
    <circle cx="${x + w / 2}" cy="${y - 32}" r="14" fill="${rib}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="520"><defs>
    <linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.3"/></linearGradient></defs>
    ${box(40, 250, 260, 250, "#d4162e", "#b0101f", "#ffd45c")}
    ${box(560, 210, 300, 290, "#1f7a4a", "#16603a", "#ffffff")}
    ${box(320, 330, 220, 170, "#2a6fd6", "#1e56aa", "#ff4d6d")}
    ${box(370, 120, 150, 130, "#e8b64c", "#c99a2e", "#d4162e")}
  </svg>`;
}

function holly() {
  const leaf = (rot) => `<g transform="rotate(${rot} 200 200)"><path d="M200 200 C 215 170, 235 165, 250 150 C 262 160, 270 150, 285 140 C 290 155, 300 158, 318 155 C 312 170, 322 180, 335 190 C 315 200, 300 215, 280 222 C 270 210, 255 215, 245 225 C 235 210, 215 210, 200 200 Z" fill="url(#lf)" stroke="#0a3d21" stroke-width="3"/>
  <path d="M205 200 Q 270 185 330 188" stroke="#0a3d21" stroke-width="3" fill="none"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><defs>
    <linearGradient id="lf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3dbb6e"/><stop offset="1" stop-color="#0d5a2e"/></linearGradient>
    <radialGradient id="be" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#ff8a8a"/><stop offset="0.5" stop-color="#d4162e"/><stop offset="1" stop-color="#6e0612"/></radialGradient></defs>
    ${leaf(-20)}${leaf(80)}${leaf(185)}
    <circle cx="190" cy="185" r="26" fill="url(#be)"/><circle cx="222" cy="210" r="24" fill="url(#be)"/><circle cx="185" cy="225" r="22" fill="url(#be)"/></svg>`;
}

// Round badges (600x600): dark disc, gold ring, icon
function badge(inner, disc) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><defs>
    <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset="0.5" stop-color="#e8b64c"/><stop offset="1" stop-color="#8a6116"/></linearGradient>
    <radialGradient id="disc" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="${disc[0]}"/><stop offset="1" stop-color="${disc[1]}"/></radialGradient>
    <filter id="g"><feGaussianBlur stdDeviation="18"/></filter></defs>
    <circle cx="300" cy="300" r="280" fill="#ffd45c" opacity="0.35" filter="url(#g)"/>
    <circle cx="300" cy="300" r="260" fill="url(#ring)"/>
    <circle cx="300" cy="300" r="236" fill="url(#disc)"/>
    <circle cx="300" cy="300" r="222" fill="none" stroke="#ffe7a0" stroke-width="3" stroke-dasharray="4 10" opacity="0.8"/>
    ${inner}</svg>`;
}
const crackerIcon = `<g transform="rotate(-25 300 300)">
  <path d="M120 250 L60 215 L70 300 L60 385 L120 350 Z" fill="#ff4d6d"/>
  <path d="M480 250 L540 215 L530 300 L540 385 L480 350 Z" fill="#ff4d6d"/>
  <rect x="110" y="255" width="380" height="90" rx="12" fill="#d4162e"/>
  <rect x="110" y="255" width="380" height="30" rx="12" fill="#ff6b7d" opacity="0.5"/>
  <rect x="180" y="255" width="22" height="90" fill="#ffd45c"/><rect x="398" y="255" width="22" height="90" fill="#ffd45c"/>
  <path d="${starPath(300, 300, 36, 15)}" fill="#ffd45c"/></g>
  <path d="${starPath(150, 170, 22, 9)}" fill="#fff3c0"/><path d="${starPath(460, 440, 18, 7)}" fill="#fff3c0"/>`;
const filmIcon = `
  <rect x="150" y="260" width="300" height="200" rx="14" fill="#1a1a1a" stroke="#ffe7a0" stroke-width="5"/>
  <g transform="rotate(-14 150 255)"><rect x="150" y="200" width="300" height="55" rx="8" fill="#f4f4f4"/>
  ${[0, 1, 2, 3, 4].map((i) => `<path d="M${165 + i * 60} 200 L${195 + i * 60} 200 L${175 + i * 60} 255 L${145 + i * 60} 255 Z" fill="#1a1a1a"/>`).join("")}</g>
  <rect x="150" y="265" width="300" height="40" fill="#f4f4f4"/>
  ${[0, 1, 2, 3, 4].map((i) => `<path d="M${165 + i * 60} 265 L${195 + i * 60} 265 L${175 + i * 60} 305 L${145 + i * 60} 305 Z" fill="#1a1a1a"/>`).join("")}
  <path d="${starPath(300, 385, 55, 22)}" fill="#ffd45c"/>
  <path d="${starPath(470, 170, 18, 7)}" fill="#fff3c0"/><path d="${starPath(130, 470, 15, 6)}" fill="#fff3c0"/>`;
const globeIcon = `
  <defs><radialGradient id="sea" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#6fc3ff"/><stop offset="1" stop-color="#0d3f8a"/></radialGradient>
  <clipPath id="gc"><circle cx="300" cy="310" r="150"/></clipPath></defs>
  <circle cx="300" cy="310" r="150" fill="url(#sea)"/>
  <g clip-path="url(#gc)" fill="#2fa865">
    <path d="M200 200 C 240 180, 290 210, 280 250 C 270 290, 220 280, 210 320 C 200 350, 170 330, 160 290 C 150 250, 170 215, 200 200 Z"/>
    <path d="M320 230 C 370 210, 430 240, 420 290 C 410 330, 370 330, 350 370 C 335 400, 300 420, 300 380 C 300 340, 330 330, 320 300 C 310 270, 300 245, 320 230 Z"/>
    <path d="M230 400 C 260 390, 290 420, 270 450 C 250 470, 210 450, 230 400 Z"/>
  </g>
  <g clip-path="url(#gc)" fill="none" stroke="#ffe7a0" stroke-width="3" opacity="0.7">
    <ellipse cx="300" cy="310" rx="150" ry="50"/><ellipse cx="300" cy="310" rx="60" ry="150"/><line x1="150" y1="310" x2="450" y2="310"/><line x1="300" y1="160" x2="300" y2="460"/></g>
  <circle cx="300" cy="310" r="150" fill="none" stroke="#ffe7a0" stroke-width="5"/>
  <path d="M195 190 C 240 120, 340 100, 400 150 L 380 185 C 320 160, 260 170, 225 210 Z" fill="#d4162e"/>
  <rect x="185" y="180" width="230" height="34" rx="17" fill="#fff" transform="rotate(-8 300 197)"/>
  <circle cx="420" cy="140" r="24" fill="#fff"/>`;
const emojiIcon = `
  <circle cx="300" cy="330" r="150" fill="#ffcc33"/>
  <circle cx="300" cy="330" r="150" fill="none" stroke="#e0a000" stroke-width="6"/>
  <path d="M230 320 Q 250 290 270 320" stroke="#5a3a00" stroke-width="12" fill="none" stroke-linecap="round"/>
  <path d="M330 320 Q 350 290 370 320" stroke="#5a3a00" stroke-width="12" fill="none" stroke-linecap="round"/>
  <path d="M215 360 Q 300 460 385 360 Z" fill="#5a3a00"/><path d="M250 395 Q 300 430 350 395 Q 300 415 250 395 Z" fill="#ff6b6b"/>
  <circle cx="215" cy="365" r="20" fill="#ff8a65" opacity="0.6"/><circle cx="385" cy="365" r="20" fill="#ff8a65" opacity="0.6"/>
  <path d="M155 245 C 200 120, 360 90, 430 170 C 460 200, 470 240, 480 270 L 440 270 C 420 220, 380 200, 360 220 L 445 240 C 380 200, 260 200, 160 255 Z" fill="#d4162e"/>
  <path d="M150 230 Q 300 180 450 230 L 450 270 Q 300 220 150 270 Z" fill="#fff"/>
  <circle cx="478" cy="285" r="28" fill="#fff"/>`;


const calIcon = `
  <rect x="170" y="190" width="260" height="240" rx="22" fill="#fff8ea"/>
  <rect x="170" y="190" width="260" height="70" rx="22" fill="#d4162e"/><rect x="170" y="235" width="260" height="25" fill="#d4162e"/>
  <rect x="215" y="160" width="20" height="60" rx="10" fill="#e8b64c"/><rect x="365" y="160" width="20" height="60" rx="10" fill="#e8b64c"/>
  <text x="300" y="375" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="96" fill="#4a0d12">2026</text>
  <path d="${starPath(455, 175, 24, 10)}" fill="#fff3c0"/><path d="${starPath(150, 450, 18, 7)}" fill="#fff3c0"/>`;
const reviewIcon = `
  <rect x="140" y="200" width="320" height="200" rx="26" fill="#fff8ea"/>
  <path d="M220 400 L200 460 L270 400 Z" fill="#fff8ea"/>
  ${[0,1,2,3,4].map(i => `<path d="${starPath(185 + i*57, 265, 26, 11)}" fill="${i ? '#c9c2b4' : '#e8b64c'}"/>`).join("")}
  <rect x="180" y="315" width="240" height="14" rx="7" fill="#c9c2b4"/><rect x="180" y="345" width="170" height="14" rx="7" fill="#c9c2b4"/>`;
const ikeaIcon = `
  <g transform="translate(-40 0)">
  <rect x="170" y="200" width="150" height="120" rx="20" fill="#e8b64c"/>
  <rect x="150" y="300" width="190" height="70" rx="18" fill="#ffd45c"/>
  <rect x="140" y="250" width="40" height="120" rx="14" fill="#c99a2e"/><rect x="310" y="250" width="40" height="120" rx="14" fill="#c99a2e"/>
  <rect x="165" y="370" width="16" height="60" fill="#7a5410"/><rect x="310" y="370" width="16" height="60" fill="#7a5410"/></g>
  <circle cx="390" cy="370" r="80" fill="#fff"/>
  <path d="${starPath(390, 370, 30, 30, 5)}" fill="#1a1a1a" transform="rotate(36 390 370)"/>
  ${[0,1,2,3,4].map(i => { const a=(i*72-90)*Math.PI/180; return `<circle cx="${390+66*Math.cos(a)}" cy="${370+66*Math.sin(a)}" r="16" fill="#1a1a1a"/>`; }).join("")}
  <circle cx="390" cy="370" r="80" fill="none" stroke="#1a1a1a" stroke-width="5"/>
  <text x="300" y="175" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="44" fill="#ffe7a0">?</text>`;
const camIcon = `
  <rect x="150" y="230" width="300" height="200" rx="28" fill="#2a2a2a" stroke="#ffe7a0" stroke-width="5"/>
  <rect x="235" y="195" width="130" height="50" rx="12" fill="#2a2a2a" stroke="#ffe7a0" stroke-width="5"/>
  <circle cx="300" cy="330" r="72" fill="#ffe7a0"/><circle cx="300" cy="330" r="55" fill="#1d3c78"/><circle cx="300" cy="330" r="30" fill="#0a1a3a"/>
  <circle cx="282" cy="312" r="12" fill="#fff" opacity="0.8"/><circle cx="410" cy="265" r="12" fill="#d4162e"/>
  <path d="${starPath(470, 190, 22, 9)}" fill="#fff3c0"/><path d="${starPath(135, 455, 16, 6)}" fill="#fff3c0"/>`;

(async () => {
  await save("bg_title.png", titleBg(), W, H);
  const rounds = [
    ["#a3192c", "#5a0b16", "#1e0306", "#ff5a6e"],
    ["#22468a", "#0f2552", "#040a1c", "#6fa8ff"],
    ["#178050", "#0b4a2d", "#02140c", "#7be0a5"],
    ["#14808f", "#0a4652", "#021519", "#8fe9f5"],
    ["#7a1f5c", "#431033", "#16040f", "#ff8ad0"],
  ];
  for (let i = 0; i < 5; i++) {
    const [c, m, e, a] = rounds[i];
    await save(`bg_r${i + 1}.png`, roundBg(c, m, e, a, false), W, H);
    await save(`bg_r${i + 1}_intro.png`, roundBg(c, m, e, a, true), W, H);
  }
  await save("bg_gold.png", roundBg("#6b1020", "#3a0710", "#120104", "#ffd45c", true), W, H);
  for (const c of ["gold", "red", "green", "blue", "silver"]) await save(`bauble_${c}.png`, bauble(c), 200, 600);
  for (let n = 1; n <= 20; n++) await save(`num_${n}.png`, bauble("gold", n), 300, 900);
  await save("snowflake.png", snowflake(), 96, 96);
  await save("star.png", star(), 300, 300);
  await save("sparkle.png", sparkle(), 160, 160);
  await save("tree.png", tree(), 640, 880);
  await save("gifts.png", gifts(), 720, 416);
  await save("holly.png", holly(), 300, 300);
  await save("icon_r1.png", badge(calIcon, ["#8a1424", "#3a050c"]), 500, 500);
  await save("icon_r2.png", badge(reviewIcon, ["#22468a", "#081634"]), 500, 500);
  await save("icon_r3.png", badge(ikeaIcon, ["#0f6a42", "#03200f"]), 500, 500);
  await save("icon_r4.png", badge(filmIcon, ["#127482", "#03252b"]), 500, 500);
  await save("icon_r5.png", badge(camIcon, ["#7a1f5c", "#2a0618"]), 500, 500);
  console.log("assets done");
})();
