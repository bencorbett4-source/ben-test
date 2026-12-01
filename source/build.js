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
  R1: "bg_r1.jpg", R2: "bg_r2.jpg", R3: "bg_r3.jpg", R4: "bg_r4.jpg",
  R1_INTRO: "bg_r1_intro.jpg", R2_INTRO: "bg_r2_intro.jpg", R3_INTRO: "bg_r3_intro.jpg", R4_INTRO: "bg_r4_intro.jpg",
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

// ---- 1. Title ----
pres.addSection({ title: "Welcome" });
let s = newSlide("TITLE", "Welcome", { kind: "p14", el: "vortex", attrs: 'dir="r"', dur: 3000 });
[["red", 0.45, 1.0], ["gold", 1.55, 0.8], ["green", 2.6, 1.1], ["blue", 9.85, 1.05], ["gold", 11.0, 0.85], ["red", 12.0, 1.0]]
  .forEach(([c, x, w], i) => bauble(c, x, w, 200 + i * 180));
let n = nm("Star");
s.addImage({ path: IMG("star.png"), x: SW / 2 - 0.6, y: 0.25, w: 1.2, h: 1.2, objectName: n, altText: "Gold star" });
fx(n, "spin", 1400, 900); fx(n, "pulse", 2300, 1200, { scale: 112 });
n = nm("Kicker");
s.addText("THE GREAT", { x: 2.5, y: 1.55, w: 8.33, h: 0.6, fontSize: 28, color: C.accent1, bold: true, align: "center", charSpacing: 14, objectName: n, isTextBox: true, fontFace: THEME.headFontFace });
fx(n, "rise", 1800, 700);
n = nm("Title");
s.addText("Christmas Quiz", {
  x: 1.5, y: 2.05, w: 10.33, h: 1.55, fontSize: 92, bold: true, color: C.background1, align: "center", fontFace: THEME.headFontFace,
  glow: { size: 14, opacity: 0.55, color: "FFC84A" }, objectName: n, isTextBox: true,
});
fx(n, "pop", 2300, 1000);
n = nm("Subtitle");
s.addText("Family Edition  ·  2026", { x: 2.5, y: 3.6, w: 8.33, h: 0.55, fontSize: 26, italic: true, color: C.background2, align: "center", objectName: n, isTextBox: true });
fx(n, "rise", 3100, 700);
n = nm("Tagline");
s.addText("4 rounds  ·  80 questions  ·  1 champion", { x: 2.5, y: 4.2, w: 8.33, h: 0.5, fontSize: 20, color: C.accent1, align: "center", charSpacing: 2, objectName: n, isTextBox: true });
fx(n, "rise", 3500, 700);
n = nm("Tree");
s.addImage({ path: IMG("tree.png"), x: 0.55, y: 3.55, w: 2.6, h: 3.58, objectName: n, altText: "Decorated Christmas tree" });
fx(n, "rise", 600, 1100);
n = nm("Gifts");
s.addImage({ path: IMG("gifts.png"), x: 9.7, y: 5.25, w: 3.1, h: 1.79, objectName: n, altText: "Wrapped presents" });
fx(n, "pop", 1000, 900);
snow(32, true);
s.addNotes("Welcome everyone! Everything on this slide animates automatically — just wait a few seconds for the title to land, then click to begin.");

// ---- 2. How to play ----
s = newSlide("FINALE", "Welcome", { kind: "p14", el: "gallery", attrs: 'dir="l"', dur: 1600 });
n = nm("Title");
s.addText("How to Play", { x: 1, y: 0.45, w: 11.33, h: 0.95, fontSize: 48, bold: true, color: C.accent1, align: "center", fontFace: THEME.headFontFace, glow: { size: 10, opacity: 0.35, color: "FFC84A" }, objectName: n, isTextBox: true });
fx(n, "pop", 300, 800);
const rules = [
  ["👪", "Form Teams", "Teams of 2–5. Mix the generations — Grandad knows the 70s, the kids know Frozen."],
  ["🎄", "4 Rounds", "20 questions each. Write your answers down as we go — no shouting out!"],
  ["✍️", "Mark & Score", "1 point per correct answer. Swap sheets with another team to mark each round."],
  ["📵", "No Phones!", "Santa is watching. Phones face down. The Quizmaster’s word is final."],
];
rules.forEach(([emo, head, body], i) => {
  const x = 0.75 + i * 3.04, y = 1.95, w = 2.8, h = 3.9;
  const name = nm("Rule card");
  s.addText([
    { text: emo + "\n", options: { fontSize: 46, fontFace: "Segoe UI Emoji", paraSpaceAfter: 10 } },
    { text: head + "\n", options: { fontSize: 24, bold: true, color: C.accent1, fontFace: THEME.headFontFace, paraSpaceAfter: 8 } },
    { text: body, options: { fontSize: 18, color: C.background1 } },
  ], {
    shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.2, x, y, w, h, fill: { color: C.background1, transparency: 87 }, line: { color: C.accent1, width: 1.5 },
    align: "center", valign: "middle", margin: [14, 14, 14, 14], objectName: name, isTextBox: true,
    shadow: { type: "outer", color: "000000", opacity: 0.35, blur: 12, offset: 4, angle: 90 },
  });
  fx(name, "rise", 900 + i * 350, 800);
});
n = nm("Holly");
s.addImage({ path: IMG("holly.png"), x: 0.3, y: 0.25, w: 1.3, h: 1.3, objectName: n, altText: "Holly" });
fx(n, "spin", 200, 800);
n = nm("Holly");
s.addImage({ path: IMG("holly.png"), x: 11.73, y: 0.25, w: 1.3, h: 1.3, objectName: n, altText: "Holly" });
fx(n, "spin", 400, 800);
snow(14);

// ---- Rounds ----
const ROUND_TRANS = [
  { kind: "p14", el: "glitter", attrs: 'dir="l" pattern="hexagon"', dur: 2000 },
  { kind: "p14", el: "gallery", attrs: 'dir="l"', dur: 1600 },
  { kind: "p14", el: "prism", attrs: 'dir="l"', dur: 1500 },
  { kind: "p14", el: "honeycomb", attrs: "", dur: 2600 },
];
const BAUBLE_SETS = [["gold", "green", "silver", "gold"], ["red", "gold", "silver", "red"], ["red", "gold", "blue", "gold"], ["red", "gold", "green", "red"]];
const LETTERS = ["A", "B", "C", "D"];

function scoreboard(title, section, cols) {
  const sl = newSlide("FINALE", section, { kind: "p15", el: "prstTrans", attrs: 'prst="curtains"', dur: 3000 });
  let nn = nm("Title");
  sl.addText(title, { x: 1, y: 0.4, w: 11.33, h: 0.95, fontSize: 46, bold: true, color: C.accent1, align: "center", fontFace: THEME.headFontFace, glow: { size: 10, opacity: 0.35, color: "FFC84A" }, objectName: nn, isTextBox: true });
  fx(nn, "pop", 200, 800);
  const hdr = ["Team", ...cols, "Total"].map((t) => ({ text: t, options: { bold: true, color: "4A0D12", fill: { color: GOLD }, fontFace: THEME.headFontFace, fontSize: 20, align: "center" } }));
  const rows = [hdr];
  for (let i = 1; i <= 6; i++) rows.push(["Team " + i, ...cols.map(() => ""), ""].map((t, j) => ({ text: t, options: { color: "FFFFFF", fontSize: 20, align: j ? "center" : "left", bold: j === cols.length + 1, fill: { color: i % 2 ? "3A0710" : "52101C" } } })));
  nn = nm("Scores");
  const colW = [4.4, ...cols.map(() => (6.6 - 1.6) / cols.length), 1.6];
  sl.addTable(rows, { x: 1.17, y: 1.65, w: 11.0, colW, rowH: 0.62, border: { type: "solid", pt: 1, color: "E8B64C" }, margin: [4, 12, 4, 12], valign: "middle", objectName: nn });
  fx(nn, "rise", 900, 900);
  nn = nm("Holly");
  sl.addImage({ path: IMG("holly.png"), x: 0.3, y: 0.25, w: 1.2, h: 1.2, objectName: nn, altText: "Holly" });
  fx(nn, "spin", 300, 800);
  nn = nm("Holly");
  sl.addImage({ path: IMG("holly.png"), x: 11.83, y: 0.25, w: 1.2, h: 1.2, objectName: nn, altText: "Holly" });
  fx(nn, "spin", 500, 800);
  snow(16);
  sl.addNotes("Type team names and scores straight into the table.");
  return sl;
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
  s.addText(`ROUND ${rn}`, { x: 2, y: 3.4, w: 9.33, h: 0.6, fontSize: 28, bold: true, color: C.accent1, align: "center", charSpacing: 16, objectName: n, isTextBox: true, fontFace: THEME.headFontFace });
  fx(n, "rise", 1500, 700);
  n = nm("Round title");
  s.addText(R.title, { x: 0.8, y: 3.95, w: 11.73, h: 1.2, fontSize: R.title.length > 20 ? 52 : 64, bold: true, color: C.background1, align: "center", fontFace: THEME.headFontFace, glow: { size: 12, opacity: 0.5, color: "FFC84A" }, objectName: n, isTextBox: true });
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
    s.addText(`ROUND ${rn}  ·  ${R.title.toUpperCase()}`, { x: 2.35, y: 0.5, w: 8, h: 0.4, fontSize: 14, color: C.background2, charSpacing: 4, margin: 0, objectName: n, isTextBox: true });
    fx(n, "fade", 200, 600);
    n = nm("Question label");
    s.addText(`Question ${qn}`, { x: 2.35, y: 0.9, w: 6, h: 0.75, fontSize: 36, bold: true, color: C.accent1, margin: 0, fontFace: THEME.headFontFace, objectName: n, isTextBox: true });
    fx(n, "flyLeft", 300, 700);
    n = nm("Holly");
    s.addImage({ path: IMG("holly.png"), x: 11.75, y: 0.3, w: 1.15, h: 1.15, objectName: n, altText: "Holly" });
    fx(n, "spin", 400, 800);

    if (R.kind === "open") {
      const nq = card(q[0], 0.9, 2.45, 11.55, 3.55, { size: q[0].length > 85 ? 32 : 36, font: THEME.headFontFace, base: "Question" });
      fx(nq, "pop", 700, 800);
      s.addNotes(`ANSWER: ${q[1]}`);
    } else if (R.kind === "mc") {
      const nq = card(q[0], 0.9, 2.2, 11.55, 1.95, { size: 30, font: THEME.headFontFace, base: "Question" });
      fx(nq, "pop", 700, 800);
      q[1].forEach((opt, oi) => {
        const col = oi % 2, row = Math.floor(oi / 2);
        const x = 0.9 + col * 5.95, y = 4.45 + row * 1.15;
        const on = card(opt, x, y, 5.6, 0.92, { size: 24, align: "left", margin: [80, 12, 6, 6], transp: 82, base: `Option ${LETTERS[oi]}` });
        fx(on, col ? "flyRight" : "flyLeft", 1400 + oi * 300, 650);
        const ln = nm(`Letter ${LETTERS[oi]}`);
        s.addText(LETTERS[oi], { shape: pres.shapes.OVAL, x: x + 0.17, y: y + 0.14, w: 0.64, h: 0.64, fill: { color: C.accent1 }, line: { color: C.accent6, width: 1 }, color: C.text2, bold: true, fontSize: 24, align: "center", valign: "middle", margin: 0, fontFace: THEME.headFontFace, objectName: ln, isTextBox: true });
        fx(ln, "pop", 1650 + oi * 300, 500);
      });
      s.addNotes(`ANSWER: ${LETTERS[q[2]]} – ${q[1][q[2]]}`);
    } else {
      const nq = nm("Emoji clue");
      s.addText(q[0], {
        shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.18, x: 0.9, y: 2.3, w: 11.55, h: 3.3,
        fill: { color: C.background1, transparency: 86 }, line: { color: C.accent1, width: 1.5 },
        shadow: { type: "outer", color: "000000", opacity: 0.35, blur: 12, offset: 4, angle: 90 },
        fontSize: 96, fontFace: "Segoe UI Emoji", align: "center", valign: "middle", margin: 0, objectName: nq, isTextBox: true,
      });
      fx(nq, "pop", 700, 900);
      const hn = nm("Hint");
      s.addText(q[1] === "Film" ? "🎬  Name the Christmas FILM" : "🎵  Name the Christmas SONG", { x: 3.17, y: 5.85, w: 7, h: 0.55, fontSize: 22, italic: true, color: C.accent1, align: "center", objectName: hn, isTextBox: true });
      fx(hn, "rise", 1600, 700);
      s.addNotes(`ANSWER: ${q[2]} (${q[1].toLowerCase()})`);
    }
    snow(10);
  });

  // ---- Pens down ----
  s = newSlide(`${L}_INTRO`, sec, { kind: "p14", el: "shred", attrs: 'pattern="strip" dir="in"', dur: 2000 });
  n = nm("Round badge");
  s.addImage({ path: IMG(`icon_r${rn}.png`), x: SW / 2 - 1.1, y: 0.7, w: 2.2, h: 2.2, objectName: n, altText: `Round ${rn} badge` });
  fx(n, "pop", 300, 900); fx(n, "pulse", 1300, 1400, { scale: 106 });
  n = nm("Heading");
  s.addText("Pens Down!", { x: 1, y: 3.2, w: 11.33, h: 1.3, fontSize: 72, bold: true, color: C.background1, align: "center", fontFace: THEME.headFontFace, glow: { size: 12, opacity: 0.5, color: "FFC84A" }, objectName: n, isTextBox: true });
  fx(n, "pop", 900, 900);
  n = nm("Sub");
  s.addText(`Swap answer sheets — it’s time for the Round ${rn} answers`, { x: 1.5, y: 4.6, w: 10.33, h: 0.7, fontSize: 24, italic: true, color: C.background2, align: "center", objectName: n, isTextBox: true });
  fx(n, "rise", 1600, 800);
  snow(24, true);

  // ---- Answers (5 per slide, click to reveal) ----
  for (let g = 0; g < 4; g++) {
    s = newSlide(L, sec, { kind: "p14", el: "ripple", attrs: 'dir="center"', dur: 1400 });
    n = nm("Title");
    s.addText(`Round ${rn} Answers  ·  ${g * 5 + 1}–${g * 5 + 5}`, { x: 0.6, y: 0.4, w: 12.13, h: 0.8, fontSize: 36, bold: true, color: C.accent1, align: "center", fontFace: THEME.headFontFace, objectName: n, isTextBox: true });
    fx(n, "pop", 200, 700);
    const notes = [];
    for (let k = 0; k < 5; k++) {
      const qi = g * 5 + k, q = R.qs[qi], y = 1.5 + k * 1.15;
      let qtext, ans;
      if (R.kind === "open") { qtext = q[0]; ans = q[1]; }
      else if (R.kind === "mc") { qtext = q[0]; ans = `${LETTERS[q[2]]}  ·  ${q[1][q[2]]}`; }
      else { qtext = q[0]; ans = q[2]; }
      const rowN = nm("Row");
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y, w: 12.13, h: 1.0, rectRadius: 0.14, fill: { color: C.background1, transparency: 88 }, line: { color: C.accent1, width: 0.75, transparency: 40 }, objectName: rowN });
      const numN = nm("Num");
      s.addText(String(qi + 1), { shape: pres.shapes.OVAL, x: 0.8, y: y + 0.19, w: 0.62, h: 0.62, fill: { color: C.accent1 }, color: C.text2, bold: true, fontSize: 20, align: "center", valign: "middle", margin: 0, fontFace: THEME.headFontFace, objectName: numN, isTextBox: true });
      const qN = nm("Q");
      const emoji = R.kind === "emoji";
      s.addText(qtext, { x: 1.6, y, w: 6.55, h: 1.0, fontSize: emoji ? 30 : 15, fontFace: emoji ? "Segoe UI Emoji" : undefined, color: C.background1, valign: "middle", margin: [2, 6, 2, 6], objectName: qN, isTextBox: true });
      [rowN, numN, qN].forEach((o, j) => fx(o, j === 0 ? "flyLeft" : "fade", 500 + k * 220 + j * 60, 550));
      const aN = nm("Answer");
      s.addText(ans, { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.3, x: 8.3, y: y + 0.13, w: 4.25, h: 0.74, fill: { color: C.accent1 }, line: { color: C.accent6, width: 1.25 }, color: C.text2, bold: true, fontSize: ans.length > 30 ? 15 : 19, align: "center", valign: "middle", margin: [2, 10, 2, 10], fontFace: THEME.headFontFace, shadow: { type: "outer", color: "000000", opacity: 0.4, blur: 8, offset: 3, angle: 90 }, objectName: aN, isTextBox: true });
      const spN = nm("Sparkle");
      s.addImage({ path: IMG("sparkle.png"), x: 12.15, y: y - 0.12, w: 0.6, h: 0.6, objectName: spN, altText: "" });
      click([{ name: aN, type: "pop", delay: 0, dur: 600 }, { name: spN, type: "spin", delay: 250, dur: 700 }]);
      notes.push(`${qi + 1}. ${ans}`);
    }
    s.addNotes("Click to reveal each answer in turn.\n" + notes.join("\n"));
  }

  if (rn === 2) {
    // ---- Half time ----
    pres.addSection({ title: "Half Time" });
    s = newSlide("FINALE", "Half Time", { kind: "p14", el: "vortex", attrs: 'dir="l"', dur: 2500 });
    [["gold", 0.6, 1.0], ["green", 1.8, 0.8], ["silver", 10.9, 0.85], ["gold", 12.0, 1.0]].forEach(([c, x, w], i) => bauble(c, x, w, 200 + i * 180));
    n = nm("Heading");
    s.addText("Half Time!", { x: 1, y: 1.5, w: 11.33, h: 1.5, fontSize: 96, bold: true, color: C.background1, align: "center", fontFace: THEME.headFontFace, glow: { size: 14, opacity: 0.55, color: "FFC84A" }, objectName: n, isTextBox: true });
    fx(n, "pop", 600, 1000);
    n = nm("Sub");
    s.addText("Top up the glasses, grab a mince pie & let’s check the scores", { x: 1.5, y: 3.1, w: 10.33, h: 0.7, fontSize: 26, italic: true, color: C.background2, align: "center", objectName: n, isTextBox: true });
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
    scoreboard("Scores at Half Time", "Half Time", ["Round 1", "Round 2"]);
  }
});

// ---- Finale ----
pres.addSection({ title: "Finale" });
s = newSlide("FINALE", "Finale", { kind: "p15", el: "prstTrans", attrs: 'prst="curtains"', dur: 3500 });
n = nm("Kicker");
s.addText("TIEBREAKER", { x: 2, y: 0.6, w: 9.33, h: 0.6, fontSize: 28, bold: true, color: C.accent1, align: "center", charSpacing: 16, fontFace: THEME.headFontFace, objectName: n, isTextBox: true });
fx(n, "rise", 300, 700);
n = card("In 1950, a shopping centre in Seattle put up the tallest cut Christmas tree on record. How tall was it, in feet?", 1.2, 1.5, 10.93, 2.6, { size: 32, font: THEME.headFontFace, base: "Question" });
fx(n, "pop", 900, 900);
n = nm("Hint");
s.addText("Closest answer wins!", { x: 2, y: 4.35, w: 9.33, h: 0.6, fontSize: 24, italic: true, color: C.background2, align: "center", objectName: n, isTextBox: true });
fx(n, "rise", 1700, 700);
n = nm("Answer");
s.addText("221 feet  (67.4 m)", { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.35, x: 3.67, y: 5.25, w: 6, h: 1.0, fill: { color: C.accent1 }, line: { color: C.accent6, width: 1.5 }, color: C.text2, bold: true, fontSize: 34, align: "center", valign: "middle", fontFace: THEME.headFontFace, shadow: { type: "outer", color: "000000", opacity: 0.4, blur: 10, offset: 3, angle: 90 }, objectName: n, isTextBox: true });
const sp1 = nm("Sparkle"), sp2 = nm("Sparkle");
s.addImage({ path: IMG("sparkle.png"), x: 3.3, y: 4.95, w: 0.8, h: 0.8, objectName: sp1, altText: "" });
s.addImage({ path: IMG("sparkle.png"), x: 9.25, y: 5.75, w: 0.7, h: 0.7, objectName: sp2, altText: "" });
click([{ name: n, type: "pop", delay: 0, dur: 700 }, { name: sp1, type: "spin", delay: 300, dur: 700 }, { name: sp2, type: "spin", delay: 450, dur: 700 }]);
snow(16);
s.addNotes("Only use if two teams are tied. Click to reveal: 221 ft (67.36 m) Douglas fir, Northgate Shopping Center, Seattle, December 1950 (Guinness World Records).");

scoreboard("Final Scores", "Finale", ["R1", "R2", "R3", "R4"]);

s = newSlide("TITLE", "Finale", { kind: "p14", el: "flythrough", attrs: 'hasBounce="1"', dur: 2000 });
[["red", 0.45, 1.0], ["gold", 1.55, 0.8], ["green", 2.6, 1.1], ["blue", 9.85, 1.05], ["gold", 11.0, 0.85], ["red", 12.0, 1.0]].forEach(([c, x, w], i) => bauble(c, x, w, 200 + i * 180));
n = nm("Star");
s.addImage({ path: IMG("star.png"), x: SW / 2 - 0.6, y: 0.3, w: 1.2, h: 1.2, objectName: n, altText: "Gold star" });
fx(n, "spin", 1200, 900); fx(n, "pulse", 2100, 1200, { scale: 112 });
n = nm("Title");
s.addText("Merry Christmas!", { x: 1, y: 1.65, w: 11.33, h: 1.6, fontSize: 90, bold: true, color: C.background1, align: "center", fontFace: THEME.headFontFace, glow: { size: 14, opacity: 0.55, color: "FFC84A" }, objectName: n, isTextBox: true });
fx(n, "pop", 1700, 1100);
n = nm("Sub");
s.addText("& a Happy New Year — thanks for playing!", { x: 2, y: 3.3, w: 9.33, h: 0.7, fontSize: 28, italic: true, color: C.accent1, align: "center", objectName: n, isTextBox: true });
fx(n, "rise", 2700, 800);
n = nm("Tree");
s.addImage({ path: IMG("tree.png"), x: 0.55, y: 3.55, w: 2.6, h: 3.58, objectName: n, altText: "Christmas tree" });
fx(n, "rise", 500, 1100);
n = nm("Gifts");
s.addImage({ path: IMG("gifts.png"), x: 9.7, y: 5.25, w: 3.1, h: 1.79, objectName: n, altText: "Presents" });
fx(n, "pop", 900, 900);
snow(36, true);

// ---------- write ----------
(async () => {
  await pres.writeFile({ fileName: OUTFILE });
  await applyTheme(OUTFILE, THEME);
  fs.writeFileSync(path.join(__dirname, "anim.json"), JSON.stringify(ANIM.map(({ trans, steps }) => ({ trans, steps })), null, 0));
  console.log("slides:", ANIM.length);
})();
