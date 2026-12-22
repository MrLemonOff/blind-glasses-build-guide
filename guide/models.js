{
THREE.ColorManagement.legacyMode = false;
const T3 = THREE, V = (x, y, z) => new T3.Vector3(x, y, z), cache = {};
const COL = {red:0xd92b2b, black:0x222222, blue:0x1f5fd6, green:0x1f9d55, white:0xf4f4f0, orange:0xf07a13, purple:0x8a3fd1};
const mat = (c, o = {}) => { const k = c + JSON.stringify(o); return cache[k] ||= new T3.MeshStandardMaterial({color:c, roughness:o.r ?? .55, metalness:o.m ?? 0, transparent:!!o.o, opacity:o.o ?? 1, emissive:o.e ?? 0, side:o.s ? T3.DoubleSide : T3.FrontSide}); };
const METAL = {r:.3, m:.75};
const add = (g, geo, m, x = 0, y = 0, z = 0) => { const k = new T3.Mesh(geo, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; g.add(k); return k; };
const box = (g, w, h, d, c, x, y, z, o) => add(g, new T3.BoxGeometry(w, h, d), mat(c, o), x, y, z);
const cyl = (g, r, h, c, x, y, z, o, r2) => add(g, new T3.CylinderGeometry(r2 ?? r, r, h, 28), mat(c, o), x, y, z);
const rbox = (g, w, h, d, r, c, x = 0, y = 0, z = 0, o) => {
  const s = new T3.Shape(), a = w / 2, b = d / 2;
  s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b);
  s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
  const e = new T3.ExtrudeGeometry(s, {depth:h, bevelEnabled:false, curveSegments:6}); e.rotateX(-Math.PI / 2); e.translate(0, -h / 2, 0);
  return add(g, e, mat(c, o), x, y, z);
};
const texts = [];
const tex = (w, h, draw) => { const c = document.createElement("canvas"), q = c.getContext("2d"); c.width = w; c.height = h; draw(q, w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; texts.push(() => { q.clearRect(0, 0, w, h); draw(q, w, h); t.needsUpdate = true; }); return t; };
document.fonts?.load("600 40px Lexend").then(f => f.length && texts.forEach(d => d())).catch(() => {});
const decal = (g, w, d, t, x, y, z, under) => { const m = new T3.Mesh(new T3.PlaneGeometry(w, d), new T3.MeshStandardMaterial({map:t, roughness:.7, transparent:true, polygonOffset:true, polygonOffsetFactor:-2})); m.rotation.x = under ? Math.PI / 2 : -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };
const tube = (g, pts, r, c, o, seg) => { const m = add(g, new T3.TubeGeometry(new T3.CatmullRomCurve3(pts, false, "centripetal"), seg || 40, r, 8), mat(c, o)); m.userData.grow = true; return m; };
const G = () => new T3.Group();
const label = (s, w = 512, h = 96, bg = null, fg = "#161616", f = 46) => tex(w, h, (c) => { if (bg) { c.fillStyle = bg; c.fillRect(0, 0, w, h); } c.fillStyle = fg; c.font = `600 ${f}px Lexend, Arial, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; const L = s.split("\n"); L.forEach((l, i) => c.fillText(l, w / 2, h / 2 + (i - (L.length - 1) / 2) * f * 1.15, w - 12)); });
const pinRow = (g, names, x0, z, y = 0, pins, len = 2.4) => names.forEach((n, i) => { box(g, .25, len, .25, 0xc9a227, x0 + i, y - len / 2 + .5, z, METAL); if (pins && n) pins[n] = V(x0 + i, y - len + .6, z); });

const B = {};
B.breadboard = () => { const g = G(); rbox(g, 64.6, 3.2, 21.6, .5, 0xf7f6f1, 0, -1.62, 0);
  const s = 48; decal(g, 64, 21.2, tex(64 * s, Math.round(21.2 * s), (c, w, h) => {
    const X = x => (x + 32) * s, Z = z => (z + 10.6) * s;
    c.fillStyle = "#f7f6f1"; c.fillRect(0, 0, w, h); c.fillStyle = "#dedbd0"; c.fillRect(0, Z(-.55), w, 1.1 * s);
    const line = (z, col) => { c.fillStyle = col; c.fillRect(X(-31), Z(z) - 3, 62 * s, 6); };
    line(7.55, "#d92b2b"); line(9.95, "#1f5fd6"); line(-7.55, "#d92b2b"); line(-9.95, "#1f5fd6");
    const hole = (x, z) => { c.fillStyle = "#cfccc0"; c.fillRect(X(x) - 13, Z(z) - 13, 26, 26); c.fillStyle = "#26241f"; c.fillRect(X(x) - 9, Z(z) - 9, 18, 18); };
    for (let i = 1; i <= 63; i++) { for (const z of [5.5, 4.5, 3.5, 2.5, 1.5, -1.5, -2.5, -3.5, -4.5, -5.5]) hole(i - 32, z); if (i > 1 && i < 63) for (const z of [8.2, 9.3, -8.2, -9.3]) hole(i - 32, z); }
    c.fillStyle = "#6d6a60"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "600 26px Lexend, Arial";
    for (let i = 1; i <= 63; i++) if (i == 1 || i % 5 == 0) { c.fillText(i, X(i - 32), Z(6.45)); c.fillText(i, X(i - 32), Z(-6.45)); }
    "abcde".split("").forEach((l, i) => { c.fillText(l, X(-31.65), Z(5.5 - i)); c.fillText(l, X(31.65), Z(5.5 - i)); });
    "fghij".split("").forEach((l, i) => { c.fillText(l, X(-31.65), Z(-1.5 - i)); c.fillText(l, X(31.65), Z(-1.5 - i)); });
  }), 0, 0, 0); return g; };
B.perfboard = () => { const g = G(); rbox(g, 27.4, .6, 11.8, .4, 0x1c7a4d, 0, -.32, 0); const s = 64;
  const face = under => tex(27 * s, Math.round(11.4 * s), (c, w, h) => { const X = x => (x + 13.5) * s, Z = z => (under ? (5.7 - z) : (z + 5.7)) * s;
    c.fillStyle = "#1c7a4d"; c.fillRect(0, 0, w, h); c.textAlign = "center"; c.textBaseline = "middle"; c.font = "600 26px Lexend, Arial";
    for (let r = 0; r < 10; r++) for (let i = 1; i <= 24; i++) { c.beginPath(); c.arc(X(i - 12.5), Z(4.5 - r), 21, 0, 7); c.fillStyle = "#d9a441"; c.fill(); c.beginPath(); c.arc(X(i - 12.5), Z(4.5 - r), 10, 0, 7); c.fillStyle = "#17271f"; c.fill(); }
    c.fillStyle = "#eafff3"; for (let r = 0; r < 10; r++) { c.fillText("ABCDEFGHIJ"[r], X(-12.75), Z(4.5 - r)); c.fillText("ABCDEFGHIJ"[r], X(12.75), Z(4.5 - r)); }
    for (let i = 1; i <= 24; i++) { c.fillText(i, X(i - 12.5), Z(5.28)); c.fillText(i, X(i - 12.5), Z(-5.28)); } });
  decal(g, 27, 11.4, face(false), 0, 0, 0); decal(g, 27, 11.4, face(true), 0, -.63, 0, true); return g; };
B.xiao = (o = {}) => { const g = G(), y = o.y ?? 0;
  const L = ["D0", "D1", "D2", "D3", "D4", "D5", "D6"], R = ["5V", "GND", "3V3", "D10", "D9", "D8", "D7"], pins = {};
  if (!o.nopins) for (const [n, z] of [[L, 3], [R, -3]]) { box(g, 7, 1, .9, 0x1b1b1b, 0, y + .5, z); n.forEach((k, i) => { box(g, .25, 2.4, .25, 0xc9a227, i - 3, y, z, METAL); }); }
  rbox(g, 8.3, .45, 7, .5, 0x16181d, 0, y + 1.25, 0);
  box(g, 3.1, 1.25, 3.5, 0xb9bec6, -3, y + 2.1, 0, METAL); box(g, .1, .6, 2.6, 0x111111, -4.56, y + 2.1, 0);
  box(g, 3.6, .7, 4.4, 0xc4c9d0, 1.4, y + 1.85, 0, METAL);
  if (o.sense !== false) { rbox(g, 7.4, .4, 6.6, .5, 0x16181d, .45, y + 3.4, 0);
    decal(g, 7.2, 6.4, tex(720, 640, (c, w, h) => { c.fillStyle = "#16181d"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "600 40px Lexend, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; const X = i => (i - 3 + 3.6 - .45) * 100; L.forEach((k, i) => i && c.fillText(k, X(i), 600)); R.forEach((k, i) => i && c.fillText(k, X(i), 42)); c.font = "600 34px Lexend, Arial"; c.fillText("D0", 34, 600); c.fillText("5V", 34, 42); }), .45, y + 3.62, 0);
    if (o.cam !== false) { box(g, .9, .45, 3.6, 0x0d0d0d, 3.4, y + 3.8, 0); const c = B.cam(); c.position.set(-.2, y + 4.1, 0); g.add(c); const rb = new T3.Group(); tubeFlat(rb, [V(3.4, y + 4, 0), V(4.6, y + 4.3, 0), V(3.4, y + 4.75, 0), V(1.3, y + 4.6, 0)], 2.4); g.add(rb); } }
  L.forEach((k, i) => pins[k] = V(i - 3, y + 1, 3)); R.forEach((k, i) => pins[k] = V(i - 3, y + 1, -3)); g.userData.pins = pins; return g; };
function tubeFlat(g, pts, w, c = 0xd08a2c) { const cu = new T3.CatmullRomCurve3(pts), n = 16, p = [], ix = []; for (let i = 0; i <= n; i++) { const q = cu.getPoint(i / n); p.push(q.x, q.y, q.z - w / 2, q.x, q.y, q.z + w / 2); if (i < n) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const b = new T3.BufferGeometry(); b.setAttribute("position", new T3.Float32BufferAttribute(p, 3)); b.setIndex(ix); b.computeVertexNormals(); add(g, b, mat(c, {s:1, r:.6})); }
B.cam = () => { const g = G(); rbox(g, 3.4, .9, 3.4, .3, 0x111214, 0, .45, 0); cyl(g, 1.25, 1.1, 0x1d1f23, 0, 1.4, 0); cyl(g, .85, .15, 0x0a1a3a, 0, 1.98, 0, {r:.05, m:.4}); cyl(g, .35, .17, 0x2f6fd0, 0, 2, 0, {r:.05}); return g; };
B.camera = () => { const g = B.cam(); tubeFlat(g, [V(1.4, .3, 0), V(4, .35, 0), V(7, .15, 0), V(9, .15, 0)], 2.4); box(g, .9, .2, 2.8, 0x222222, 9, .2, 0); return g; };
B.antenna = () => { const g = G(); rbox(g, 13, .12, 3.2, .3, 0x1a1a1a, 5, .1, 5); tube(g, [V(-1, .2, 5), V(-4, .4, 4), V(-5, .5, 1), V(-3, .4, 0)], .18, 0x222222); cyl(g, .55, .4, 0xd3a53a, -3, .4, 0, METAL); return g; };
const pcb = (w, d, c, names, txt, chip) => { const g = G(), pins = {}; rbox(g, w, .4, d, .4, c, 0, .6, 0); pinRow(g, names, -(names.length - 1) / 2, d / 2 - .6, .6, pins, 2.2);
  decal(g, w - .3, d - .3, tex((w - .3) * 90 | 0, (d - .3) * 90 | 0, (q, W, H) => { q.fillStyle = "#fff"; q.textAlign = "center"; q.font = "600 24px Lexend, Arial"; names.forEach((n, i) => { q.save(); q.translate(W / 2 + (i - (names.length - 1) / 2) * 90, H - 98); q.rotate(-Math.PI / 2.6); q.textAlign = "left"; q.fillText(n, -6, 8); q.restore(); }); q.font = "600 34px Lexend, Arial"; q.fillText(txt, W / 2, 42); }), 0, .83, 0); chip(g); g.userData.pins = pins; return g; };
B.tof = () => pcb(9.4, 6.4, 0x14613f, ["", "VIN", "GND", "SDA", "SCL", "SPI/I2C", "", ""], "VL53L8CX", g => { box(g, 2.6, .7, 1.2, 0x0c0c0e, 0, 1.15, -1); for (const x of [-.8, .8]) cyl(g, .3, .06, 0x5a1616, x, 1.53, -1, {r:.1}); });
B.imu = () => pcb(10, 7, 0x1b2a55, ["VIN", "", "GND", "SCL", "SDA", "", "", ""], "LSM6DSOX", g => box(g, 1.2, .5, 1, 0x0c0c0e, 0, 1.05, -.9));
B.us = () => { const g = G(), pins = {}; rbox(g, 17.7, .5, 7.9, .3, 0x1c4fa0, 0, .6, 0); for (const x of [-5.1, 5.1]) { cyl(g, 3.1, 4.6, 0xc9ced6, x, 3.1, -.4, METAL); cyl(g, 2.6, .1, 0x35383e, x, 5.42, -.4, {r:.9}); } pinRow(g, ["VCC", "Trig", "Echo", "GND", ""], -2, 3.3, .6, pins, 2.4);
  decal(g, 6, 1.6, label("VCC Trig Echo GND GND", 760, 160, null, "#fff", 62), 0, .87, 2.2); decal(g, 4, 1.2, label("US-100", 400, 120, null, "#fff", 74), 0, .87, -3); g.userData.pins = pins; return g; };
const BANDS = {"1k":[0x6b3a16, 0x111111, 0xd92b2b, 0xc99a1e], "220k":[0xd92b2b, 0xd92b2b, 0xf0c419, 0xc99a1e], "47":[0xf0c419, 0x7a3fc0, 0x111111, 0xc99a1e]};
const legs = (g, s, y, c = 0xb9bec6) => { tube(g, [V(-s / 2, -1, 0), V(-s / 2, y - .15, 0), V(-s / 2 + .2, y, 0), V(s / 2 - .2, y, 0), V(s / 2, y - .15, 0), V(s / 2, -1, 0)], .1, c, METAL, 60).userData.grow = false; };
B.resistor = (v = "1k", s = 4) => { const g = G(); legs(g, s, .7); const b = cyl(g, .42, 2.3, 0xd9b98a, 0, .7, 0); b.rotation.z = Math.PI / 2; for (const x of [-1, 1]) add(g, new T3.SphereGeometry(.5, 16, 12), mat(0xd9b98a), x, .7, 0); BANDS[v].forEach((c, i) => { const k = cyl(g, i == 0 ? .51 : .45, .22, c, [-.95, -.45, .05, .8][i], .7, 0); k.rotation.z = Math.PI / 2; }); return g; };
B.diode = (s = 4) => { const g = G(); legs(g, s, .7); const b = cyl(g, .52, 2, 0x17181b, 0, .7, 0); b.rotation.z = Math.PI / 2; const k = cyl(g, .54, .38, 0xe2e4e8, .65, .7, 0); k.rotation.z = Math.PI / 2; return g; };
B.q = () => { const g = G(); for (const x of [-1, 0, 1]) tube(g, [V(x, -1, 0), V(x, .9, 0), V(x * .5, 1.8, 0), V(x * .5, 2.4, 0)], .11, 0xb9bec6, METAL, 20).userData.grow = false;
  const s = new T3.Shape(); s.absarc(0, 0, .98, Math.PI * .18, Math.PI * .82, true); s.closePath(); const e = new T3.ExtrudeGeometry(s, {depth:1.9, bevelEnabled:false, curveSegments:24}); e.rotateX(Math.PI / 2); add(g, e, mat(0x17181b), 0, 4.2, 0).rotation.y = 0;
  const f = new T3.Mesh(new T3.PlaneGeometry(1.5, 1.4), new T3.MeshStandardMaterial({map:label("2N\n2222", 200, 190, null, "#dfe3ea", 62), transparent:true})); f.position.set(0, 3.25, .555); g.add(f); return g; };
const TEAL = 0x159a93;
const finger = (g, pts, r) => { tube(g, pts, r, TEAL, {r:.7}, 24).userData.grow = false; for (const p of [pts[0], pts[pts.length - 1]]) add(g, new T3.SphereGeometry(r, 16, 12), mat(TEAL, {r:.7}), p.x, p.y, p.z); };
B.hand = () => { const w = G(), g = G(); g.scale.setScalar(.62); w.add(g);
  finger(g, [V(.35, .4, -.6), V(1.1, 2, -1.5), V(1.7, 3.7, -3), V(1.6, 4.6, -5.6)], .82); finger(g, [V(-.45, .4, .35), V(-1.5, 1.7, .1), V(-1.9, 3.1, -1.6), V(-.8, 4.1, -5)], .92);
  finger(g, [V(3.1, 4.7, -5.8), V(3.4, 3.8, -3.4), V(3, 2.4, -3.6)], .82); finger(g, [V(4.6, 4.6, -6.2), V(4.9, 3.8, -4), V(4.5, 2.6, -4.2)], .78);
  const p = add(g, new T3.SphereGeometry(1, 24, 18), mat(TEAL, {r:.7}), 1.9, 4.9, -7.4); p.scale.set(3.9, 1.7, 3.8); const a = cyl(g, 1.9, 15, TEAL, 2.4, 6.4, -16.6, {r:.7}, 2.3); a.rotation.x = -1.4; const cuff = cyl(g, 2.6, 2, 0xffffff, 2.3, 6, -13, {r:.8}, 2.6); cuff.rotation.x = -1.4; return w; };
B.palm = () => { const g = G(); rbox(g, 6.4, 1.3, 6.6, 1.6, TEAL, 0, .7, 0, {r:.7}); for (let i = 0; i < 4; i++) finger(g, [V(-2.4 + i * 1.6, .7, 2.6), V(-2.6 + i * 1.75, .8, 5), V(-2.7 + i * 1.8, .6, [6.8, 7.8, 8, 7.2][i])], .72); finger(g, [V(-2.6, .7, -1.4), V(-4.8, .7, .6), V(-5.6, .6, 2.8)], .8); const a = cyl(g, 2, 14, TEAL, 0, 1, -9.6, {r:.7}, 2.3); a.rotation.x = -Math.PI / 2; return g; };
const tilted = (rx, rz) => { const g = G(), i = G(); i.rotation.set(rx, 0, rz); g.add(i); return [g, i]; };
B.iron = () => { const [g, i] = tilted(-.55, -.5); cyl(i, .06, 1.6, 0xb9bec6, 0, .8, 0, METAL, .34); cyl(i, .34, 4, 0xc9ced6, 0, 3.6, 0, METAL); cyl(i, .75, 1, 0x26282d, 0, 6, 0); cyl(i, .85, 9, 0x1746d1, 0, 11, 0); tube(g, [V(0, .1, 0), V(-1.6, 1.2, 1), V(-4.6, 3, 2), V(-9, 4.2, 1.6)], .11, 0xdfe3ea, METAL).userData.grow = false; return g; };
B.glue = () => { const [g, i] = tilted(-.5, -.4); cyl(i, .12, 1.4, 0xb9bec6, 0, .7, 0, METAL, .4); cyl(i, .8, 7, 0xd92b2b, 0, 4.8, 0); const h = box(i, 1.5, 5.5, 1.7, 0x26282d, 2.4, 6.6, 0); h.rotation.z = -1; return g; };
B.cut = () => { const [g, i] = tilted(-.6, 0); const arms = [-1, 1].map(s => { const a = G(); a.position.set(0, 2, 0); const j = box(a, .5, 2.2, .7, 0xb9bec6, s * .28, -1, 0, METAL); j.rotation.z = s * .12; const h = cyl(a, .5, 9, 0xd92b2b, s * -1.2, 4.6, 0); h.rotation.z = s * .24; i.add(a); return a; }); g.userData.open = t => arms.forEach((a, n) => a.rotation.z = (n ? 1 : -1) * .38 * t); g.userData.open(1); return g; };
B.meter = () => { const g = G(); rbox(g, 11, 2.6, 17, 1.4, 0x26282d, 0, 1.4, 0); rbox(g, 9.6, .2, 15.6, 1, 0xf07a13, 0, 2.75, 0); const cv = document.createElement("canvas"), q = cv.getContext("2d"); cv.width = 512; cv.height = 230; const t = new T3.CanvasTexture(cv); t.encoding = T3.sRGBEncoding; let last;
  g.userData.say = (s, col = "#12210f") => { if (s == last) return; last = s; q.fillStyle = "#cfe0b4"; q.fillRect(0, 0, 512, 230); q.fillStyle = col; q.font = "700 118px Lexend, Arial"; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText(s, 256, 122, 490); t.needsUpdate = true; }; g.userData.say("0.00");
  decal(g, 8.6, 3.9, t, 0, 2.88, -5); cyl(g, 2.7, .7, 0x16171a, 0, 3, 2, {}); box(g, .5, .2, 2.2, 0xffffff, 0, 3.4, 1.2); return g; };
B.probe = (c) => { const [g, i] = tilted(-.35, c == COL.red ? -.45 : .45); cyl(i, .05, 1.6, 0xc9ced6, 0, .8, 0, METAL, .16); cyl(i, .5, 7, c, 0, 5, 0); return g; };
B.plugC = () => { const g = G(); box(g, 1.6, .8, 2.2, 0xc9ced6, .8, 0, 0, METAL); box(g, 4, 1.4, 2.8, 0x26282d, -2, 0, 0); return g; };
B.led = () => { const g = G(); tube(g, [V(-.5, -3.2, 0), V(-.5, 1, 0)], .1, 0xb9bec6, METAL).userData.grow = false; tube(g, [V(.5, -4.6, 0), V(.5, 1, 0)], .1, 0xb9bec6, METAL).userData.grow = false; cyl(g, 1.12, .4, 0xf2f5ff, 0, 1, 0, {o:.9}); const m = mat(0xffffff, {o:.72, r:.1}).clone(); add(g, new T3.CylinderGeometry(.98, .98, 2.2, 24), m, 0, 2.2, 0); add(g, new T3.SphereGeometry(.98, 24, 16, 0, 7, 0, 1.6), m, 0, 3.3, 0); g.userData.led = m; return g; };
B.motorOnly = () => { const g = G(); cyl(g, 1.97, 1.1, 0xc9ced6, 0, .6, 0, METAL); cyl(g, 1.6, .04, 0xe9ebef, 0, 1.17, 0, METAL); return g; };
B.motor = (t = "L") => { const g = B.motorOnly(); decal(g, 2, 2, label(t, 128, 128, null, "#161616", 100), 0, 1.2, 0); g.userData.pins = {red:V(-.5, .5, -1.9), black:V(.5, .5, -1.9)}; return g; };
B.btn = (shape) => { const g = G(); cyl(g, 1.9, 2.2, 0x1b1c20, 0, 1.1, 0); cyl(g, 2.3, .5, 0x2b2d33, 0, 2.3, 0); if (shape == "sq") box(g, 2.6, 1.1, 2.6, 0xf07a13, 0, 3, 0); else cyl(g, 1.35, 1.1, 0x1f9d55, 0, 3, 0); return g; };
B.buttons = () => { const g = G(), a = B.btn("round"), b = B.btn("sq"); a.position.x = -3.2; b.position.x = 3.2; g.add(a, b); decal(g, 5, 1.6, label("Talk", 300, 96, null, "#161616", 70), -3.2, .06, 3.4); decal(g, 5, 1.6, label("SOS", 300, 96, null, "#161616", 70), 3.2, .06, 3.4); g.userData.pins = {Talk:V(-3.2, .4, 1.9), SOS:V(3.2, .4, 1.9), GND:V(0, .4, 1.9)}; return g; };
B.light = () => { const g = G(); for (const x of [-1.6, 1.6]) { const l = B.led(); l.rotation.x = 0; l.position.set(x, .2, 0); l.children[0].visible = l.children[1].visible = false; g.add(l); (g.userData.leds ||= []).push(l.userData.led); } g.userData.pins = {red:V(1.4, .5, -1), black:V(-1.4, .5, -1)}; return g; };
B.battery = () => { const g = G(); rbox(g, 19.7, 2.3, 13.4, .9, 0xc6cbd3, 0, 1.2, 0, {r:.35, m:.35}); decal(g, 15, 9, label("LiPo 3.7 V\n1000 mAh", 640, 384, "#2b59c3", "#fff", 90), -.8, 2.4, 0); box(g, 1.6, 1.4, 12.8, 0xe0b020, 9.6, 1.2, 0); g.userData.pins = {red:V(10.4, 1.2, -1), black:V(10.4, 1.2, 1)}; return g; };
B.jst = () => { const g = G(); box(g, 2.4, 1.8, 2.8, 0xf1efe8, 0, .9, 0); tube(g, [V(1.2, .9, -.5), V(4, 1, -.7), V(8, .4, -1.6)], .28, COL.red); tube(g, [V(1.2, .9, .5), V(4, 1, .7), V(8, .4, 1.6)], .28, COL.black); return g; };
B.sw = (on) => { const g = G(); box(g, 4.4, 1.6, 2, 0x26282d, 0, 1.5, 0); box(g, 2.4, .1, .9, 0x0c0c0e, 0, 2.32, 0); g.userData.knob = box(g, 1, 1.1, .8, 0xe9e9e4, on ? .6 : -.6, 2.7, 0); for (const x of [-1, 0, 1]) box(g, .25, 1.4, .3, 0xc9a227, x, .2, 0, METAL); return g; };
B.power = () => { const g = G(), batt = G(); batt.add(B.battery()); box(batt, 2.2, 1.8, 2.8, 0xf1efe8, 14.2, 1.2, 0); tube(batt, [V(10, 1.2, -1), V(13.1, 1.2, -.5)], .28, COL.red); tube(batt, [V(10, 1.2, 1), V(13.1, 1.2, .5)], .28, COL.black); g.add(batt); box(g, 2.2, 1.9, 2.9, 0xdad6c9, 16.5, 1.2, 0); const s = B.sw(true); s.position.set(21, 0, -2.6); g.add(s); g.userData.batt = batt; g.userData.knob = s.userData.knob;
  tube(g, [V(17.6, 1.2, -.5), V(19, .6, -1.8), V(20.9, .3, -2.6)], .28, COL.red); g.userData.pins = {"red (after the switch)":V(22, .3, -2.6), black:V(17.6, 1.2, .5)}; return g; };
const pack = (cs, n = 1) => () => { const g = G(); cs.forEach((c, i) => { const z = (i - cs.length / 2) * .75; tube(g, [V(-7, .4, z), V(-3, .5, z * 1.3), V(2, .6, z * .7), V(7, .4, z)], .3, c); box(g, 1.6, .55, .55, 0x1b1b1b, -7.4, .4, z); box(g, 1.6, .55, .55, 0x1b1b1b, 7.4, .4, z); if (n) box(g, .9, .16, .16, 0xc9a227, 8.5, .4, z, METAL); if (n > 1) box(g, .9, .16, .16, 0xc9a227, -8.5, .4, z, METAL); }); return g; };
B.jump = pack([COL.red, COL.black, COL.blue, COL.green, COL.white, COL.orange, COL.purple], 2); B.dup = pack([0x8b5a2b, COL.red, COL.orange, 0xe6c229, COL.green, COL.blue], 1);
B.sockN = (n, c = 0x1b1c20) => { const g = G(); box(g, n, 3.3, .95, c, 0, 1.65, 0); for (let i = 0; i < n; i++) { box(g, .45, .06, .45, 0x000000, i - (n - 1) / 2, 3.31, 0); box(g, .22, 1.2, .22, 0xc9a227, i - (n - 1) / 2, -.6, 0, METAL); } return g; };
B.sock = () => B.sockN(16);
B.wire = () => { const g = G(); [COL.red, COL.black, COL.blue, COL.white].forEach((c, i) => { const s = G(); for (let k = 0; k < 5; k++) add(s, new T3.TorusGeometry(1.7, .24, 8, 32), mat(c), 0, .3 + k * .42, 0).rotation.x = Math.PI / 2; s.position.set((i % 2) * 4.4 - 2.2, 0, (i > 1) * 4.4 - 2.2); g.add(s); }); return g; };
B.tube = () => { const g = G(); [[COL.red, .9], [COL.black, .7], [COL.blue, .5], [COL.black, .45], [COL.red, .4]].forEach(([c, r], i) => { const m = add(g, new T3.CylinderGeometry(r, r, 9, 20, 1, true), mat(c, {s:1}), 0, r, i * 1.9 - 3.6); m.rotation.z = Math.PI / 2; }); return g; };
B.usb = () => { const g = G(); box(g, 4, 1.3, 2.4, 0x26282d, -6, .8, 0); box(g, 2, .8, 2, 0xc9ced6, -9, .8, 0, METAL); box(g, 4, 1.3, 3.2, 0x26282d, 7, .8, 3); box(g, 3, 1, 2.8, 0xc9ced6, 10.4, .8, 3, METAL); tube(g, [V(-4, .8, 0), V(0, .5, 2.4), V(-2, .5, 6), V(2, .5, 6), V(5, .8, 3)], .5, 0x26282d); return g; };
const FR = 0x2a2c31;
B.frame = (o = {}) => { const g = G();
  for (const s of [-1, 1]) { const h = new T3.Shape(); const R = (sh, w, hh, r) => { sh.moveTo(-w + r, -hh); sh.lineTo(w - r, -hh); sh.quadraticCurveTo(w, -hh, w, -hh + r); sh.lineTo(w, hh - r); sh.quadraticCurveTo(w, hh, w - r, hh); sh.lineTo(-w + r, hh); sh.quadraticCurveTo(-w, hh, -w, hh - r); sh.lineTo(-w, -hh + r); sh.quadraticCurveTo(-w, -hh, -w + r, -hh); };
    R(h, 12, 9, 4); const i = new T3.Path(); R(i, 10.4, 7.4, 3.2); h.holes.push(i); add(g, new T3.ExtrudeGeometry(h, {depth:1.4, bevelEnabled:false}), mat(FR), s * 14.6, 0, -.7);
    const l = new T3.Shape(); R(l, 10.4, 7.4, 3.2); const lens = add(g, new T3.ShapeGeometry(l), mat(0x5d6b7c, {o:.42, r:.1, s:1}), s * 14.6, 0, 0); lens.castShadow = false;
    box(g, 1.4, 3.4, 48, FR, s * 28.3, 4, -24); const e = box(g, 1.4, 3, 12, FR, s * 28.3, 1.2, -51); e.rotation.x = -.5; box(g, 3, 4, 2, FR, s * 27.2, 4, -.4); }
  box(g, 6, 2, 1.4, FR, 0, 3.2, 0); return g; };
B.bar = () => { const g = G(); rbox(g, 55, 1.2, 11.8, 1.4, 0xf4f4f0, 0, 0, 0); return g; };
B.strap = () => { const g = G(); add(g, new T3.TorusGeometry(6, 1.5, 4, 40), mat(0x30333a, {r:.9}), 0, 1.2, 0).rotation.x = Math.PI / 2; rbox(g, 10, 2.6, 7.4, 1.6, 0x3b4250, 11.5, 1.4, 0, {r:.95}); return g; };
B.tape = () => { const g = G(); for (const [x, c] of [[-4.6, 0x222222], [4.6, 0xf4f4f0]]) { const m = add(g, new T3.TorusGeometry(2.7, 1.15, 4, 40), mat(c, {r:.8}), x, 1, 0); m.rotation.x = Math.PI / 2; m.scale.z = 1.4; } for (let i = 0; i < 3; i++) box(g, 13, .2, .6, 0x222222, 0, .2, 5 + i * 1.1); return g; };
B.laptop = () => { const g = G(); rbox(g, 40, 1.2, 27, 1.4, 0xb9bec6, 0, .6, 0, {r:.4, m:.4}); decal(g, 34, 13, tex(850, 325, c => { c.fillStyle = "#a4aab3"; c.fillRect(0, 0, 850, 325); c.fillStyle = "#26282d"; for (let r = 0; r < 5; r++) for (let k = 0; k < 14; k++) c.fillRect(8 + k * 60, 8 + r * 63, 52, 54); }), 0, 1.22, -4); decal(g, 11, 6.6, label("", 8, 8, "#a4aab3"), 0, 1.22, 8.4);
  const s = G(); rbox(s, 40, 1, 26, 1.4, 0xb9bec6, 0, 0, 0, {r:.4, m:.4}); decal(s, 37.6, 23.6, tex(1200, 750, (c, w, h) => { c.fillStyle = "#fbfbf8"; c.fillRect(0, 0, w, h); c.fillStyle = "#0a7f86"; c.fillRect(0, 0, w, 96); c.fillStyle = "#fff"; c.font = "600 42px Lexend, Arial"; c.fillText("Arduino", 200, 62); for (const x of [56, 136]) { c.beginPath(); c.arc(x, 48, 28, 0, 7); c.fill(); } c.fillStyle = "#fff"; c.fillRect(420, 22, 560, 54); c.fillStyle = "#161616"; c.font = "500 34px Lexend, Arial"; c.fillText("XIAO_ESP32S3", 446, 61); ["void setup() {", "  pinMode(LED_BUILTIN, OUTPUT);", "}", "", "void loop() {", "  digitalWrite(LED_BUILTIN, LOW);", "  delay(500);", "}"].forEach((l, i) => { c.fillStyle = "#1f5fd6"; c.font = "34px Consolas, monospace"; c.fillText(l, 60, 170 + i * 56); }); c.fillStyle = "#22262b"; c.fillRect(0, 650, w, 100); c.fillStyle = "#8ff0b0"; c.fillText("Done uploading.", 60, 712); }), 0, .52, 0); s.position.set(0, 13.2, -16.6); s.rotation.x = Math.PI / 2 - .28; g.add(s); return g; };
B.phone = () => { const g = G(); rbox(g, 28, 3, 59, 4, 0x202227, 0, 1.5, 0); decal(g, 26, 56, tex(650, 1400, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#eceae2"; c.fillRect(24, 60, w - 48, 80); c.fillStyle = "#161616"; c.font = "500 38px Lexend, Arial"; c.fillText("192.168.4.1", 56, 113); c.font = "600 52px Lexend, Arial"; c.fillText("Glasses camera", 40, 240); c.fillStyle = "#1746d1"; c.font = "500 38px Lexend, Arial"; c.fillText("New photo", 40, 320); c.fillText("With light", 300, 320); c.fillStyle = "#cfe3ee"; c.fillRect(40, 370, 570, 430); c.fillStyle = "#9c6b3f"; c.fillRect(40, 660, 570, 140); c.fillStyle = "#fff"; c.fillRect(120, 440, 180, 250); c.fillRect(310, 440, 180, 250); c.fillStyle = "#555"; for (let i = 0; i < 9; i++) { c.fillRect(138, 465 + i * 23, 140, 7); c.fillRect(330, 465 + i * 23, 140, 7); } }), 0, 3.02, 0); return g; };
B.head = () => { const g = G(), m = 0xf1e9dc, h = add(g, new T3.SphereGeometry(1, 48, 36), mat(m, {r:.8}), 0, 2, 0); h.scale.set(27, 40, 36); const j = add(g, new T3.SphereGeometry(1, 40, 30), mat(m, {r:.8}), 0, -20, 8); j.scale.set(20, 24, 24); const n = add(g, new T3.ConeGeometry(4.4, 13, 24), mat(m, {r:.8}), 0, -8, 36); n.rotation.x = -.35; cyl(g, 14, 40, m, 0, -46, -4, {r:.8}); cyl(g, 25, 4, 0x2a2c31, 0, -67, -4, {r:.8}); for (const s of [-1, 1]) { const e = add(g, new T3.SphereGeometry(1, 24, 18), mat(m, {r:.8}), s * 27, -4, -6); e.scale.set(3, 9, 6); } return g; };
B.headset = () => { const g = G(); const t = add(g, new T3.TorusGeometry(9, .8, 10, 40, Math.PI * 1.25), mat(0x26282d), 0, 1, 0); t.rotation.set(Math.PI / 2, 0, -.4); return g; };
window.M3 = {B, V, G, add, box, cyl, rbox, tube, decal, label, tex, mat, COL, METAL};
}
