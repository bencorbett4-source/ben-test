const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");
const ROUNDS = require("./questions");
const SKILL = "/root/.claude/skills/synced/e4d2e0fc-eb92-4e7e-a685-c67bd3564a3f_78340c5b-ac65-4a10-a0e7-57412a19d038/pptx";
const { applyTheme } = require(SKILL + "/scripts/apply_theme.js");

const IMG = (f) => path.join(__dirname, "img", f);
const OUTFILE = process.argv[2] || path.join(__dirname, "Christmas_Quiz.pptx");

const THEME = {
  name: "Christmas Quiz",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1A1A1A", lt1: "FFFFFF", dk2: "4A0D12", lt2: "FFF3D6",
    accent1: "E8B64C", accent2: "D4162E", accent3: "1F9A5A", accent4: "2A6FD6", accent5: "14808F", accent6: "FFE7A0",
    hlink: "FFE7A0", folHlink: "E8B64C",
  },
};
const GOLD = "E8B64C";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
pres.title = "The Great Christmas Quiz";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
const SW = 13.333, SH = 7.5;

// ---------- layouts (backgrounds) ----------
const LAYOUTS = {
  TITLE: "bg_title.jpg", FINALE: "bg_gold.jpg",
  R1: "bg_r1.jpg", R2: "bg_r2.jpg", R3: "bg_r3.jpg", R4: "bg_r4.jpg", R5: "bg_r5.jpg",
  R1_INTRO: "bg_r1_intro.jpg", R2_INTRO: "bg_r2_intro.jpg", R3_INTRO: "bg_r3_intro.jpg", R4_INTRO: "bg_r4_intro.jpg", R5_INTRO: "bg_r5_intro.jpg",
};
for (const [k, f] of Object.entries(LAYOUTS)) pres.defineSlideMaster({ title: k, background: { path: IMG(f) }, objects: [] });

// ---------- animation spec collected per slide ----------
const ANIM = [];
let cur; // { slide, trans, steps, n }
let rngSeed = 99;
const rnd = () => ((rngSeed = (rngSeed * 16807) % 2147483647) / 2147483647);

function newSlide(layout, section, trans) {
  const slide = pres.addSlide({ masterName: layout, sectionTitle: section });
  cur = { slide, trans, steps: [{ trigger: "auto", fx: [] }], n: 0 };
  ANIM.push(cur);
  return slide;
}
const nm = (base) => `${base} ${++cur.n}`;
const fx = (name, type, delay = 0, dur = 600, extra = {}) => cur.steps[0].fx.push({ name, type, delay, dur, ...extra });
function click(list) { cur.steps.push({ trigger: "click", fx: list }); }

// ---------- reusable decorations ----------
function snow(count, big = false) {
  for (let i = 0; i < count; i++) {
    const s = (big ? 0.14 : 0.1) + rnd() * (big ? 0.3 : 0.2);
    const name = nm("Snowflake");
    cur.slide.addImage({ path: IMG("snowflake.png"), x: rnd() * (SW - 0.3), y: -s - 0.15, w: s, h: s, transparency: Math.round(rnd() * 35), objectName: name, altText: "" });
    fx(name, "fall", Math.round(rnd() * 9000), Math.round(7000 + rnd() * 7000), { dx: +(rnd() * 0.08 - 0.04).toFixed(3) });
  }
}
// hanging bauble: picture centre sits on the top edge so it swings from the string
function bauble(color, x, w, delay, file) {
  const h = w * 3, name = nm("Bauble");
  const rot = 360 - 6;
  cur.slide.addImage({ path: IMG(file || `bauble_${color}.png`), x, y: -h / 2, w, h, rotate: rot, objectName: name, altText: "Hanging bauble" });
  fx(name, "drop", delay, 900);
  fx(name, "swing", delay + 900, 1600 + Math.round(rnd() * 600), { deg: 12 });
  return name;
}
function card(text, x, y, w, h, opts = {}) {
  const name = nm(opts.base || "Card");
  cur.slide.addText(text, {
    shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.18, x, y, w, h,
    fill: { color: C.background1, transparency: opts.transp ?? 86 }, line: { color: C.accent1, width: 1.5 },
    shadow: { type: "outer", color: "000000", opacity: 0.35, blur: 12, offset: 4, angle: 90 },
    color: C.background1, fontSize: opts.size || 32, fontFace: opts.font, bold: opts.bold, align: opts.align || "center", valign: "middle",
    margin: opts.margin ?? [24, 24, 12, 12], objectName: name, isTextBox: true,
  });
  return name;
}


// ================= SLIDES =================
const sharpMeta = require("child_process");
const LETTERS = ["A", "B", "C", "D"];
const HEAD = THEME.headFontFace;
const glowTitle = () => ({ size: 12, opacity: 0.5, color: "FFC84A" });
const TOTAL_Q = ROUNDS.reduce((a, r) => a + r.qs.length, 0);

function titleScene(mainText, subText, kicker) {
  [["red", 0.45, 1.0], ["gold", 1.55, 0.8], ["green", 2.6, 1.1], ["blue", 9.85, 1.05], ["gold", 11.0, 0.85], ["red", 12.0, 1.0]]
    .forEach(([c, x, w], i) => bauble(c, x, w, 200 + i * 180));
  let n = nm("Star");
  cur.slide.addImage({ path: IMG("star.png"), x: SW / 2 - 0.6, y: 0.25, w: 1.2, h: 1.2, objectName: n, altText: "Gold star" });
  fx(n, "spin", 1400, 900); fx(n, "pulse", 2300, 1200, { scale: 112 });
  if (kicker) {
    n = nm("Kicker");
    cur.slide.addText(kicker, { x: 2.5, y: 1.55, w: 8.33, h: 0.6, fontSize: 28, color: C.accent1, bold: true, align: "center", charSpacing: 14, objectName: n, isTextBox: true, fontFace: HEAD });
    fx(n, "rise", 1800, 700);
  }
  n = nm("Title");
  cur.slide.addText(mainText, { x: 1, y: 2.05, w: 11.33, h: 1.55, fontSize: 90, bold: true, color: C.background1, align: "center", fontFace: HEAD, glow: { size: 14, opacity: 0.55, color: "FFC84A" }, objectName: n, isTextBox: true });
  fx(n, "pop", 2300, 1000);
  n = nm("Subtitle");
  cur.slide.addText(subText, { x: 2, y: 3.65, w: 9.33, h: 0.6, fontSize: 26, italic: true, color: C.background2, align: "center", objectName: n, isTextBox: true });
  fx(n, "rise", 3100, 700);
  n = nm("Tree");
  cur.slide.addImage({ path: IMG("tree.png"), x: 0.55, y: 3.55, w: 2.6, h: 3.58, objectName: n, altText: "Decorated Christmas tree" });
  fx(n, "rise", 600, 1100);
  n = nm("Gifts");
  cur.slide.addImage({ path: IMG("gifts.png"), x: 9.7, y: 5.25, w: 3.1, h: 1.79, objectName: n, altText: "Wrapped presents" });
  fx(n, "pop", 1000, 900);
  snow(32, true);
}

function hollyCorners(y = 0.25, size = 1.3) {
  [0.3, SW - 0.3 - size].forEach((x, i) => {
    const n = nm("Holly");
    cur.slide.addImage({ path: IMG("holly.png"), x, y, w: size, h: size, objectName: n, altText: "Holly" });
    fx(n, "spin", 200 + i * 200, 800);
  });
}

// ---- Title ----
pres.addSection({ title: "Welcome" });
let s = newSlide("TITLE", "Welcome", { kind: "p14", el: "vortex", attrs: 'dir="r"', dur: 3000 });
titleScene("Christmas Quiz", "Family Edition  ·  2026", "THE GREAT");
let n = nm("Tagline");
s.addText(`${ROUNDS.length} rounds  ·  ${TOTAL_Q} questions  ·  1 champion`, { x: 2.5, y: 4.25, w: 8.33, h: 0.5, fontSize: 20, color: C.accent1, align: "center", charSpacing: 2, objectName: n, isTextBox: true });
fx(n, "rise", 3500, 700);
s.addNotes("Welcome everyone! Everything on this slide animates automatically — wait a few seconds for the title to land, then click to begin.");

// ---- How to play ----
s = newSlide("FINALE", "Welcome", { kind: "p14", el: "gallery", attrs: 'dir="l"', dur: 1600 });
n = nm("Title");
s.addText("How to Play", { x: 1, y: 0.45, w: 11.33, h: 0.95, fontSize: 48, bold: true, color: C.accent1, align: "center", fontFace: HEAD, glow: { size: 10, opacity: 0.35, color: "FFC84A" }, objectName: n, isTextBox: true });
fx(n, "pop", 300, 800);
const rules = [
  ["👪", "Form Teams", "Teams of 2–5. Mix the generations — someone has to know who won Eurovision."],
  ["🎄", `${ROUNDS.length} Rounds`, "Write your answers down as we go. Answers revealed at the end of each round."],
  ["⭐", "1 Point Each", "One point per correct answer. Some questions have a point for every part you get right."],
  ["📵", "No Phones!", "Santa is watching. Phones face down. The Quizmaster’s word is final."],
];
rules.forEach(([emo, head, body], i) => {
  const name = nm("Rule card");
  s.addText([
    { text: emo + "\n", options: { fontSize: 46, fontFace: "Segoe UI Emoji", paraSpaceAfter: 10 } },
    { text: head + "\n", options: { fontSize: 24, bold: true, color: C.accent1, fontFace: HEAD, paraSpaceAfter: 8 } },
    { text: body, options: { fontSize: 18, color: C.background1 } },
  ], {
    shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.2, x: 0.75 + i * 3.04, y: 1.95, w: 2.8, h: 3.9, fill: { color: C.background1, transparency: 87 }, line: { color: C.accent1, width: 1.5 },
    align: "center", valign: "middle", margin: [14, 14, 14, 14], objectName: name, isTextBox: true,
    shadow: { type: "outer", color: "000000", opacity: 0.35, blur: 12, offset: 4, angle: 90 },
  });
  fx(name, "rise", 900 + i * 350, 800);
});
hollyCorners();
snow(14);

// ---- Rounds ----
const ROUND_TRANS = [
  { kind: "p14", el: "glitter", attrs: 'dir="l" pattern="hexagon"', dur: 2000 },
  { kind: "p14", el: "gallery", attrs: 'dir="l"', dur: 1600 },
  { kind: "p14", el: "prism", attrs: 'dir="l"', dur: 1500 },
  { kind: "p14", el: "honeycomb", attrs: "", dur: 2600 },
  { kind: "p14", el: "flip", attrs: 'dir="r"', dur: 1400 },
];
const BAUBLE_SETS = [["gold", "green", "silver", "gold"], ["red", "gold", "silver", "red"], ["red", "gold", "blue", "gold"], ["red", "gold", "green", "red"], ["gold", "green", "silver", "gold"]];

function photoSize(file, maxW, maxH) {
  const out = sharpMeta.execSync(`python3 -c "from PIL import Image;print(*Image.open('${IMG(file)}').size)"`).toString().trim().split(" ").map(Number);
  const r = Math.min(maxW / out[0], maxH / out[1]);
  return [out[0] * r, out[1] * r];
}

function answerText(q) {
  if (q.t === "mc") return `${LETTERS[q.ans]}  ·  ${q.opts[q.ans]}`;
  if (q.t === "swede") return `${q.a === "IKEA" ? "🪑 IKEA" : "⚽ Footballer"}  ·  ${q.detail}`;
  return q.a;
}

ROUNDS.forEach((R, ri) => {
  const rn = ri + 1, sec = `Round ${rn} – ${R.title}`, L = `R${rn}`;
  pres.addSection({ title: sec });

  // ---- Round intro ----
  s = newSlide(`${L}_INTRO`, sec, { kind: "p15", el: "prstTrans", attrs: 'prst="curtains"', dur: 3500 });
  BAUBLE_SETS[ri].forEach((c, i) => bauble(c, [0.5, 1.7, 11.05, 12.05][i], [1.0, 0.8, 0.85, 1.0][i], 300 + i * 200));
  n = nm("Round badge");
  s.addImage({ path: IMG(`icon_r${rn}.png`), x: SW / 2 - 1.3, y: 0.55, w: 2.6, h: 2.6, objectName: n, altText: `Round ${rn} badge` });
  fx(n, "spin", 600, 1100); fx(n, "pulse", 1800, 1400, { scale: 106 });
  n = nm("Round number");
  s.addText(`ROUND ${rn}`, { x: 2, y: 3.4, w: 9.33, h: 0.6, fontSize: 28, bold: true, color: C.accent1, align: "center", charSpacing: 16, objectName: n, isTextBox: true, fontFace: HEAD });
  fx(n, "rise", 1500, 700);
  n = nm("Round title");
  s.addText(R.title, { x: 0.8, y: 3.95, w: 11.73, h: 1.2, fontSize: R.title.length > 20 ? 52 : 64, bold: true, color: C.background1, align: "center", fontFace: HEAD, glow: glowTitle(), objectName: n, isTextBox: true });
  fx(n, "pop", 1900, 1000);
  n = nm("Round blurb");
  s.addText(R.blurb, { x: 2, y: 5.2, w: 9.33, h: 0.9, fontSize: 20, italic: true, color: C.background2, align: "center", valign: "top", objectName: n, isTextBox: true });
  fx(n, "rise", 2700, 800);
  snow(26, true);
  s.addNotes(`Round ${rn}: ${R.title}. ${R.blurb}.`);

  // ---- Questions ----
  R.qs.forEach((q, qi) => {
    const qn = qi + 1;
    s = newSlide(L, sec, ROUND_TRANS[ri]);
    n = nm("Number bauble");
    s.addImage({ path: IMG(`num_${qn}.png`), x: 0.55, y: -2.25, w: 1.5, h: 4.5, rotate: 354, objectName: n, altText: `Question ${qn}` });
    fx(n, "drop", 0, 900); fx(n, "swing", 900, 1800, { deg: 12 });
    n = nm("Round tag");
    s.addText(`ROUND ${rn}  ·  ${R.title.toUpperCase()}`, { x: 2.35, y: 0.5, w: 8.5, h: 0.4, fontSize: 14, color: C.background2, charSpacing: 4, margin: 0, objectName: n, isTextBox: true });
    fx(n, "fade", 200, 600);
    n = nm("Question label");
    s.addText(`Question ${qn}`, { x: 2.35, y: 0.9, w: 6, h: 0.75, fontSize: 36, bold: true, color: C.accent1, margin: 0, fontFace: HEAD, objectName: n, isTextBox: true });
    fx(n, "flyLeft", 300, 700);
    n = nm("Holly");
    s.addImage({ path: IMG("holly.png"), x: 11.75, y: 0.3, w: 1.15, h: 1.15, objectName: n, altText: "Holly" });
    fx(n, "spin", 400, 800);

    if (q.t === "mc") {
      const nq = card(q.q, 0.9, 2.2, 11.55, 1.95, { size: q.q.length > 110 ? 26 : 30, font: HEAD, base: "Question" });
      fx(nq, "pop", 700, 800);
      q.opts.forEach((opt, oi) => {
        const col = oi % 2, row = Math.floor(oi / 2);
        const x = 0.9 + col * 5.95, y = 4.45 + row * 1.15;
        const on = card(opt, x, y, 5.6, 0.92, { size: opt.length > 34 ? 18 : 24, align: "left", margin: [80, 12, 6, 6], transp: 82, base: `Option ${LETTERS[oi]}` });
        fx(on, col ? "flyRight" : "flyLeft", 1400 + oi * 300, 650);
        const ln = nm(`Letter ${LETTERS[oi]}`);
        s.addText(LETTERS[oi], { shape: pres.shapes.OVAL, x: x + 0.17, y: y + 0.14, w: 0.64, h: 0.64, fill: { color: C.accent1 }, line: { color: C.accent6, width: 1 }, color: C.text2, bold: true, fontSize: 24, align: "center", valign: "middle", margin: 0, fontFace: HEAD, objectName: ln, isTextBox: true });
        fx(ln, "pop", 1650 + oi * 300, 500);
      });
    } else if (q.t === "open") {
      const nq = card(q.q, 0.9, 2.3, 11.55, 3.3, { size: 32, font: HEAD, base: "Question" });
      fx(nq, "pop", 700, 800);
      const hn = nm("Points");
      s.addText(`⭐  ${q.pts} points available — one for each`, { x: 2.67, y: 5.85, w: 8, h: 0.55, fontSize: 22, italic: true, color: C.accent1, align: "center", objectName: hn, isTextBox: true });
      fx(hn, "rise", 1600, 700);
    } else if (q.t === "quote") {
      const isReview = ri === 1;
      if (isReview) {
        const stars = nm("Stars");
        s.addText([{ text: "★", options: { color: C.accent1 } }, { text: "★★★★", options: { color: "8C8C8C" } }], { x: 4.67, y: 1.95, w: 4, h: 0.6, fontSize: 32, align: "center", margin: 0, objectName: stars, isTextBox: true });
        fx(stars, "pop", 600, 700);
      }
      const nq = card(`“${q.q}”`, 0.9, isReview ? 2.65 : 2.35, 11.55, isReview ? 3.0 : 3.25, { size: q.q.length > 110 ? 28 : 32, font: HEAD, base: "Question" });
      fx(nq, "pop", isReview ? 1000 : 700, 800);
      const hn = nm("Hint");
      s.addText(`${isReview ? "📍" : "🎬"}  ${R.hint}`, { x: 3.17, y: 5.95, w: 7, h: 0.55, fontSize: 22, italic: true, color: C.accent1, align: "center", objectName: hn, isTextBox: true });
      fx(hn, "rise", 1700, 700);
    } else if (q.t === "swede") {
      const nq = card(q.q, 0.9, 2.2, 11.55, 2.3, { size: 80, font: HEAD, bold: true, base: "Name" });
      fx(nq, "pop", 700, 900);
      [["🪑  IKEA product", 0.9, "flyLeft"], ["⚽  Swedish footballer", 6.85, "flyRight"]].forEach(([t, x, f], k) => {
        const on = card(t, x, 4.85, 5.6, 1.1, { size: 28, transp: 82, base: "Choice" });
        fx(on, f, 1500 + k * 300, 700);
      });
      const vs = nm("Or");
      s.addText("or", { shape: pres.shapes.OVAL, x: SW / 2 - 0.4, y: 5.0, w: 0.8, h: 0.8, fill: { color: C.accent1 }, line: { color: C.accent6, width: 1 }, color: C.text2, bold: true, italic: true, fontSize: 22, align: "center", valign: "middle", margin: 0, fontFace: HEAD, objectName: vs, isTextBox: true });
      fx(vs, "spin", 2100, 700);
    } else if (q.t === "photo") {
      const [w, h] = photoSize(q.img, 10.2, 5.0);
      const x = (SW - w) / 2 + 0.6, y = 1.85 + (5.0 - h) / 2;
      const fr = nm("Frame");
      s.addShape(pres.shapes.RECTANGLE, { x: x - 0.1, y: y - 0.1, w: w + 0.2, h: h + 0.2, fill: { color: C.accent1 }, line: { color: C.accent6, width: 1 }, shadow: { type: "outer", color: "000000", opacity: 0.45, blur: 16, offset: 5, angle: 90 }, objectName: fr });
      const ph = nm("Photo");
      s.addImage({ path: IMG(q.img), x, y, w, h, objectName: ph, altText: `Picture clue ${qn}` });
      fx(fr, "pop", 600, 900); fx(ph, "pop", 600, 900);
    }
    s.addNotes(`ANSWER: ${answerText(q)}${q.t === "open" ? ` (${q.pts} points — one for each)` : ""}`);
    snow(10);
  });

  // ---- Answers intro ----
  s = newSlide(`${L}_INTRO`, sec, { kind: "p14", el: "shred", attrs: 'pattern="strip" dir="in"', dur: 2000 });
  n = nm("Round badge");
  s.addImage({ path: IMG(`icon_r${rn}.png`), x: SW / 2 - 1.1, y: 0.7, w: 2.2, h: 2.2, objectName: n, altText: `Round ${rn} badge` });
  fx(n, "pop", 300, 900); fx(n, "pulse", 1300, 1400, { scale: 106 });
  n = nm("Heading");
  s.addText("The Answers", { x: 1, y: 3.2, w: 11.33, h: 1.3, fontSize: 72, bold: true, color: C.background1, align: "center", fontFace: HEAD, glow: glowTitle(), objectName: n, isTextBox: true });
  fx(n, "pop", 900, 900);
  n = nm("Sub");
  s.addText(`Round ${rn}  ·  ${R.title}`, { x: 1.5, y: 4.6, w: 10.33, h: 0.7, fontSize: 26, italic: true, color: C.accent1, align: "center", objectName: n, isTextBox: true });
  fx(n, "rise", 1600, 800);
  snow(24, true);

  // ---- Answers (5 per slide, click to reveal) ----
  for (let g = 0; g * 5 < R.qs.length; g++) {
    const grp = R.qs.slice(g * 5, g * 5 + 5);
    s = newSlide(L, sec, { kind: "p14", el: "ripple", attrs: 'dir="center"', dur: 1400 });
    n = nm("Title");
    s.addText(`Round ${rn} Answers  ·  ${g * 5 + 1}–${g * 5 + grp.length}`, { x: 0.6, y: 0.4, w: 12.13, h: 0.8, fontSize: 36, bold: true, color: C.accent1, align: "center", fontFace: HEAD, objectName: n, isTextBox: true });
    fx(n, "pop", 200, 700);
    const notes = [];
    grp.forEach((q, k) => {
      const qi = g * 5 + k, y = 1.5 + k * 1.15;
      const ans = answerText(q);
      const rowN = nm("Row");
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y, w: 12.13, h: 1.0, rectRadius: 0.14, fill: { color: C.background1, transparency: 88 }, line: { color: C.accent1, width: 0.75, transparency: 40 }, objectName: rowN });
      const numN = nm("Num");
      s.addText(String(qi + 1), { shape: pres.shapes.OVAL, x: 0.8, y: y + 0.19, w: 0.62, h: 0.62, fill: { color: C.accent1 }, color: C.text2, bold: true, fontSize: 20, align: "center", valign: "middle", margin: 0, fontFace: HEAD, objectName: numN, isTextBox: true });
      const qN = nm("Q");
      if (q.t === "photo") {
        const [w, h] = photoSize(q.img, 1.6, 0.86);
        s.addImage({ path: IMG(q.img), x: 1.6, y: y + (1 - h) / 2, w, h, objectName: qN, altText: `Picture clue ${qi + 1}` });
      } else {
        const txt = q.t === "quote" ? `“${q.q}”` : q.q;
        s.addText(txt, { x: 1.6, y, w: 6.55, h: 1.0, fontSize: q.t === "swede" ? 26 : txt.length > 140 ? 13 : 15, bold: q.t === "swede", fontFace: q.t === "swede" ? HEAD : undefined, italic: q.t === "quote", color: C.background1, valign: "middle", margin: [6, 6, 2, 2], objectName: qN, isTextBox: true });
      }
      [rowN, numN, qN].forEach((o, j) => fx(o, j === 0 ? "flyLeft" : "fade", 500 + k * 220 + j * 60, 550));
      const aN = nm("Answer");
      s.addText(ans, { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.3, x: 8.3, y: y + 0.13, w: 4.25, h: 0.74, fill: { color: C.accent1 }, line: { color: C.accent6, width: 1.25 }, color: C.text2, bold: true, fontSize: ans.length > 40 ? 14 : ans.length > 26 ? 16 : 19, align: "center", valign: "middle", margin: [10, 10, 2, 2], fontFace: HEAD, shadow: { type: "outer", color: "000000", opacity: 0.4, blur: 8, offset: 3, angle: 90 }, objectName: aN, isTextBox: true });
      const spN = nm("Sparkle");
      s.addImage({ path: IMG("sparkle.png"), x: 12.15, y: y - 0.12, w: 0.6, h: 0.6, objectName: spN, altText: "" });
      click([{ name: aN, type: "pop", delay: 0, dur: 600 }, { name: spN, type: "spin", delay: 250, dur: 700 }]);
      notes.push(`${qi + 1}. ${ans}${q.t === "open" ? ` (${q.pts} pts)` : ""}`);
    });
    s.addNotes("Click to reveal each answer in turn.\n" + notes.join("\n"));
  }

  if (rn === 2) {
    // ---- Half time ----
    pres.addSection({ title: "Half Time" });
    s = newSlide("FINALE", "Half Time", { kind: "p14", el: "vortex", attrs: 'dir="l"', dur: 2500 });
    [["gold", 0.6, 1.0], ["green", 1.8, 0.8], ["silver", 10.9, 0.85], ["gold", 12.0, 1.0]].forEach(([c, x, w], i) => bauble(c, x, w, 200 + i * 180));
    n = nm("Heading");
    s.addText("Half Time!", { x: 1, y: 1.5, w: 11.33, h: 1.5, fontSize: 96, bold: true, color: C.background1, align: "center", fontFace: HEAD, glow: { size: 14, opacity: 0.55, color: "FFC84A" }, objectName: n, isTextBox: true });
    fx(n, "pop", 600, 1000);
    n = nm("Sub");
    s.addText("Top up the glasses & grab a mince pie", { x: 1.5, y: 3.1, w: 10.33, h: 0.7, fontSize: 28, italic: true, color: C.background2, align: "center", objectName: n, isTextBox: true });
    fx(n, "rise", 1500, 800);
    n = nm("Tree");
    s.addImage({ path: IMG("tree.png"), x: 1.0, y: 3.9, w: 2.3, h: 3.16, objectName: n, altText: "Christmas tree" });
    fx(n, "rise", 1900, 900);
    n = nm("Gifts");
    s.addImage({ path: IMG("gifts.png"), x: 9.7, y: 5.25, w: 3.1, h: 1.79, objectName: n, altText: "Presents" });
    fx(n, "pop", 2200, 900);
    n = nm("Star");
    s.addImage({ path: IMG("star.png"), x: SW / 2 - 0.9, y: 4.2, w: 1.8, h: 1.8, objectName: n, altText: "Star" });
    fx(n, "spin", 2500, 1000); fx(n, "pulse", 3500, 1200, { scale: 112 });
    snow(28, true);
  }
});

// ---- Finale ----
pres.addSection({ title: "Finale" });
s = newSlide("TITLE", "Finale", { kind: "p14", el: "flythrough", attrs: 'hasBounce="1"', dur: 2000 });
titleScene("Merry Christmas!", "& a Happy New Year — thanks for playing!", null);

// ---------- write ----------
(async () => {
  await pres.writeFile({ fileName: OUTFILE });
  await applyTheme(OUTFILE, THEME);
  fs.writeFileSync(path.join(__dirname, "anim.json"), JSON.stringify(ANIM.map(({ trans, steps }) => ({ trans, steps })), null, 0));
  console.log("slides:", ANIM.length);
})();
