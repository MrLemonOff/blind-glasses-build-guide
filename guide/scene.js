{
const {B, V, G, box, cyl, rbox, tube, decal, label, mat, COL} = M3, W = WIRING, T3 = THREE;
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches; let still = calm; try { if (localStorage.getItem("blindglasses-motion") == "1") still = false; } catch {}
const stage = document.getElementById("stage"), canvas = document.getElementById("view"), labels = document.getElementById("labels");
const R = new T3.WebGLRenderer({canvas, antialias:true, alpha:true});
R.outputEncoding = T3.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(32, 1, 1, 1500), ctl = new T3.OrbitControls(cam, canvas);
ctl.enableDamping = !still; ctl.minDistance = 14; ctl.maxDistance = 420; ctl.maxPolarAngle = 1.55;
scene.add(new T3.HemisphereLight(0xffffff, 0xd8c48a, .78));
const sun = new T3.DirectionalLight(0xfff4dc, .95); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .12; scene.add(sun, sun.target);
const floor = new T3.Mesh(new T3.PlaneGeometry(1400, 1400), new T3.ShadowMaterial({opacity:.2})); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

const hB = h => { const top = {"T+":-8.2, "T-":-9.3, "B+":8.2, "B-":9.3}[h.slice(0, 2)]; return top ? V(+h.slice(2) - 32, 0, top) : V(+h.slice(1) - 32, 0, {a:5.5, b:4.5, c:3.5, d:2.5, e:1.5, f:-1.5, g:-2.5, h:-3.5, i:-4.5, j:-5.5}[h[0]]); };
const hP = h => V(+h.slice(1) - 12.5, 0, 4.5 - "ABCDEFGHIJ".indexOf(h[0]));
const wirePts = (p, q, lift) => { const d = Math.hypot(p.x - q.x, p.z - q.z), h = lift ?? Math.min(9, 1.8 + d * .2), m = p.clone().lerp(q, .5), a = p.clone().lerp(q, .16), b = p.clone().lerp(q, .84);
  return [V(p.x, p.y - .8, p.z), V(p.x, p.y + .9, p.z), V(a.x, a.y + h * .72, a.z), V(m.x, m.y + h, m.z), V(b.x, b.y + h * .72, b.z), V(q.x, q.y + .9, q.z), V(q.x, q.y - .8, q.z)]; };
const wire = (p, q, c, lift) => { const g = G(); tube(g, wirePts(p, q, lift), .27, COL[c], {}, 70); return g; };
const cablePts = (p, q, l, pcb) => { const a = p.clone().lerp(q, .2), b = p.clone().lerp(q, .8); return [V(p.x, p.y, p.z), V(p.x, p.y + (pcb ? .2 : .1), p.z + (pcb ? 1.6 : 0)), V(a.x, a.y + l * .7, a.z), V((p.x + q.x) / 2, (p.y + q.y) / 2 + l, (p.z + q.z) / 2), V(b.x, b.y + l * .7, b.z), V(q.x, q.y + 1.6, q.z), V(q.x, q.y - .8, q.z)]; };
const underPts = (p, q, i = 0) => { const y = -.95 - (i % 3) * .3; return [V(p.x, p.y - .6, p.z), V(p.x, p.y + y, p.z), V((p.x + q.x) / 2, (p.y + q.y) / 2 + y - .12, (p.z + q.z) / 2 + (p.x == q.x || p.z == q.z ? 0 : .3)), V(q.x, q.y + y, q.z), V(q.x, q.y - .6, q.z)]; };
const under = (p, q, c, i = 0) => { const g = G(); tube(g, underPts(p, q, i), .19, COL[c], {}, 40); return g; };
const place = (g, a, b) => { g.position.copy(a).lerp(b, .5); g.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); return g; };
const part = (p, h) => { const g = G(); let o; if (p.t == "q") { o = B.q(); o.position.copy(h(p.B)); } else { const a = h(p.a), b = h(p.b || p.k), s = a.distanceTo(b); o = place(p.t == "r" ? B.resistor(p.v, s) : B.diode(s), a, b); } g.add(o); return g; };
const partHoles = p => ["E", "B", "C", "a", "b", "k"].filter(k => p[k]).map(k => p[k]);

const S = {tray:G(), bread:G(), perf:G(), glasses:G(), kit:G()}; Object.values(S).forEach(g => { g.visible = false; scene.add(g); });
const O = {bread:{}, perf:{}, glasses:{}}, reg = (s, id, g, spots = [], at, name) => { S[s].add(g); O[s][id] = {g, spots, at:at || spots[0]?.p, name}; g.visible = false; };

S.bread.add(B.breadboard()); S.bread.position.y = 3.25;
{ const x = B.xiao(); x.position.copy(V(-28, 0, -.5)); reg("bread", "xiao", x, [["D0", "d1"], ["D6", "d7"], ["5V", "h1"], ["D7", "h7"]].map(([n, h]) => ({p:hB(h), t:n + " in " + h})), V(-28, 4, -.5), "XIAO");
  for (const [k, p] of Object.entries(W.bread)) reg("bread", k, part(p, hB), partHoles(p).map(h => ({p:hB(h), t:h})));
  for (const [k, [a, b, c]] of Object.entries(W.breadWires)) reg("bread", k, wire(hB(a), hB(b), c), [a, b].map(h => ({p:hB(h), t:holeShort(h)})));
  const pos = {motorL:[-20, 17], motorR:[-9, 17], light:[2, 16], tof:[-17, -21], imu:[-5, -21], us:[11, -21], buttons:[28, -18], battery:[-52, -19]};
  for (const [k, m] of Object.entries(W.modules)) { const g = G(), body = G(), cables = []; g.add(body); let pins, o = null;
    if (k == "batwire") pins = {"BAT+":V(-25.5, .6, -1.4)};
    else { o = k == "motorL" ? B.motor("L") : k == "motorR" ? B.motor("R") : k == "battery" ? B.power() : B[k](); o.position.set(pos[k][0], k == "tof" || k == "imu" || k == "us" ? -1.2 : -3.2, pos[k][1]); body.add(o); pins = {}; for (const n in o.userData.pins) pins[n] = o.userData.pins[n].clone().add(o.position); }
    const pcb = k == "tof" || k == "imu" || k == "us";
    m.pins.forEach(([n, h, , c], i) => { const p = pins[n], q = hB(h), l = Math.min(13, 2.5 + p.distanceTo(q) * .22) + i * .5, cg = G(); if (pcb) box(cg, .8, 2.4, .8, 0x1b1b1b, p.x, p.y - .4, p.z); tube(cg, cablePts(p, q, l, pcb), .27, COL[c], {}, 80); if (k != "batwire") box(cg, .8, 2, .8, 0x1b1b1b, q.x, 1.3, q.z); g.add(cg); cables.push({g:cg, p, q, l, pcb, c, n, h, plug:k != "batwire"}); });
    if (k == "tof") { const p = pins["SPI/I2C"], q = pins.GND; tube(body, [V(p.x, p.y + 1, p.z), V(p.x, p.y + 1.6, p.z + 1.5), V(q.x, q.y + 1.6, q.z + 1.5), V(q.x, q.y + 1, q.z)], .2, COL.black).userData.grow = false; }
    reg("bread", k, g, m.pins.map(([n, h]) => ({p:hB(h), t:holeShort(h)})), k == "batwire" ? hB("i12") : V(pos[k][0], 3, pos[k][1]), m.name); Object.assign(O.bread[k], {body, cables, o, pins}); } }
const sock = (g, a, b, c) => { const p = hP(a), q = hP(b), n = Math.round(p.distanceTo(q)) + 1, s = B.sockN(n, c); place(s, p, q); g.add(s); };
const PSOCK = [["G9", "J9"], ["G11", "J11"], ["G13", "J13"], ["H15", "J15"], ["A12", "B12"], ["A18", "B18"], ["A24", "B24"]];
const perfParts = { xsock:g => { sock(g, "B1", "B7"); sock(g, "H1", "H7"); }, psock:g => PSOCK.forEach(([a, b]) => sock(g, a, b)),
  bus:g => { for (const [a, b, c] of Object.values(W.perfBus)) { const p = hP(a), q = hP(b); tube(g, [V(p.x, -.75, p.z), V((p.x + q.x) / 2, -.8, p.z), V(q.x, -.75, q.z)], .24, c == "black" ? 0x8f959e : COL[c]); } for (const k of ["lg", "lv"]) { const [a, b, c] = W.perfLinks[k]; g.add(under(hP(a), hP(b), c, 1)); } } };
for (const [k, p] of Object.entries(W.perf)) perfParts["p" + k] = g => g.add(part(p, hP));
const plugged = g => { const x = B.xiao({y:2.6}); x.position.copy(V(-8.5, 0, .5)); g.add(x); const w = wire(V(-8, 2.6, 1), hP("A8"), "red", 1.5); g.add(w); const plugs = {};
  for (const [k, m] of Object.entries(W.modules)) if (k != "batwire" && k != "battery") { const u = G(); m.pins.forEach(([, , h, c]) => { const p = hP(h), out = p.z < 1 ? -1 : 1; box(u, .85, 4, .85, 0x1b1b1b, p.x, 5.2, p.z); if (g.userData.loose) tube(u, [V(p.x, 7, p.z), V(p.x, 9.5, p.z + out), V(p.x + 1, 9, p.z + out * 6), V(p.x + 2, 4, p.z + out * 11)], .26, COL[c]); }); g.add(u); plugs[k] = u; } return {x, w, plugs}; };
S.perf.add(B.perfboard()); const turn = G(); S.perf.position.y = 6; S.perf.add(turn);
for (const k in perfParts) { const g = G(); perfParts[k](g); const src = k[0] == "p" && W.perf[k.slice(1)]; const sp = src ? partHoles(src).map(h => ({p:hP(h), t:h})) : k == "xsock" ? ["B1", "B7", "H1", "H7"].map(h => ({p:hP(h), t:h})) : k == "psock" ? PSOCK.flat().map(h => ({p:hP(h), t:h})) : ["J2", "J24", "I3", "I13", "A8", "A24"].map(h => ({p:hP(h), t:h})); reg("perf", k, g, sp); }
Object.entries(W.perfLinks).forEach(([k, [a, b, c]], i) => reg("perf", "L:" + k, under(hP(a), hP(b), c, i), [a, b].map(h => ({p:hP(h), t:h}))));
{ const g = G(), p = B.power(); p.position.set(-14, -5.6, 22); g.add(p); const cab = []; const a = hP("A22"), b = hP("B22"); cab[0] = tube(g, [V(8, -5.3, 19.4), V(10, -2, 14), V(a.x, 4, 7), V(a.x, 1.5, a.z), V(a.x, -.8, a.z)], .28, COL.red); cab[1] = tube(g, [V(3.6, -4.4, 22.5), V(8, -1, 15), V(b.x - .5, 5, 6), V(b.x, 1.8, b.z), V(b.x, -.8, b.z)], .28, COL.black); reg("perf", "pbatc", g, [{p:a, t:"red in A22"}, {p:b, t:"black in B22"}], V(-12, 0, 20), "Battery"); Object.assign(O.perf.pbatc, {o:p, cab}); }
{ const g = G(); g.userData.loose = true; const pl = plugged(g); reg("perf", "pxiao", g, [], V(-8.5, 5, .5), "XIAO"); O.perf.pxiao.pl = pl; }

const head = B.head(); S.glasses.add(head); S.glasses.position.y = 69;
{ const put = (id, o, x, y, z, rx = 0, ry = 0, rz = 0, name) => { const g = G(); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); reg("glasses", id, g, [], V(x, y, z), name); return g; }, H = Math.PI / 2;
  put("gframe", B.frame(), 0, 8, 37, 0, 0, 0, "Glasses"); O.glasses.gframe.at = V(24, 4, 38);
  const bar = put("gbar", B.bar(), 0, 23, 38.6, H, 0, 0, "Plastic bar"); for (const s of [-1, 1]) box(bar, .7, 13.4, 2.6, 0x222222, s * 22, 22, 38.4);
  const bd = G(); bd.add(B.perfboard()); for (const k in perfParts) { const g = G(); perfParts[k](g); bd.add(g); } plugged(bd); put("gboard", bd, -13.2, 23, 40.2, H, 0, 0, "Board with camera"); O.glasses.gboard.at = V(-21.7, 26, 47);
  const us = put("gus", B.us(), 9.7, 23, 39.4, H, 0, 0, "Ultrasonic"); const tf = put("gtof", B.tof(), 23.2, 23, 39.4, H, 0, 0, "Distance sensor");
  [["red", 0], ["black", 1], ["green", 2], ["purple", 3]].forEach(([c, i]) => tube(us, [V(8 + i, 20, 41.5), V(6 + i, 16.4 - i * .3, 43), V(0, 17.5 - i * .3, 46), V(-1 - i * .4, 25 + i, 46)], .26, COL[c]));
  [["red", 0], ["black", 1], ["blue", 2], ["white", 3]].forEach(([c, i]) => tube(tf, [V(21 + i, 20, 41.5), V(19 + i, 15.2 - i * .3, 43), V(4, 15 - i * .3, 47), V(-4 - i * .3, 25 + i, 47)], .26, COL[c]));
  { const g = G(); for (const x of [-25, -21.6]) { const l = B.led(); l.children[0].visible = l.children[1].visible = false; l.rotation.x = H; l.position.set(x, 16, 38.6); g.add(l); } reg("glasses", "gled", g, [], V(-23.3, 15.5, 42), "2 LEDs"); }
  for (const [id, s, n] of [["gml", 1, "Motor L"], ["gmr", -1, "Motor R"]]) { const g = G(), m = B.motorOnly(); m.rotation.z = s * H; m.position.set(s * 27.6, 12, 4); g.add(m); tube(g, [V(s * 29.3, 13.4, 5), V(s * 29.4, 14, 20), V(s * 28.4, 15, 36), V(s * 24, 17, 41)], .3, COL.black); tube(g, [V(s * 29.3, 13.9, 5), V(s * 29.5, 14.6, 20), V(s * 28.5, 15.6, 36), V(s * 24, 17.6, 41)], .3, COL.red); reg("glasses", id, g, [], V(s * 29.6, 12, 4), n); O.glasses[id].ring = true; }
  { const g = G(), a = B.btn("round"), b = B.btn("sq"); a.position.set(-28.8, 12, 24); b.position.set(-28.8, 12, 17); a.rotation.z = b.rotation.z = H; g.add(a, b); reg("glasses", "gbtn", g, [], V(-32.6, 12, 20.5), "Talk + SOS"); }
  put("gimu", B.imu(), 29, 12, 19, 0, H, -H, "Motion sensor");
  { const g = G(), p = []; for (let i = 0; i <= 20; i++) { const a = Math.PI * i / 20; p.push(V(30 * Math.cos(a), 12 - 2 * Math.sin(a), -11 - 32 * Math.sin(a))); } const s = tube(g, p, 1.3, 0x3b4250, {r:.95}, 60); s.scale.y = 1; reg("glasses", "gstrap", g, [], V(-26, 12, -27), "Elastic strap"); }
  { const g = G(); const p = rbox(g, 23, 5, 15, 2.4, 0x3b4250, 0, 9, -45, {r:.95}); p.rotation.x = H; const t = new T3.Mesh(new T3.PlaneGeometry(15, 5), new T3.MeshStandardMaterial({map:label("BATTERY", 512, 170, null, "#fff", 90), transparent:true})); t.position.set(0, 9, -47.7); t.rotation.y = Math.PI; g.add(t); const s = B.sw(true); s.position.set(-15, 11, -41); s.rotation.set(-H, 0, 0); g.add(s); reg("glasses", "gbat", g, [], V(0, 12, -48), "Battery pouch"); }
  { const g = G(); for (const [c, d] of [["red", 0], ["black", .8]]) tube(g, [V(-14, 13 + d, -43), V(-28, 14.4 + d, -28), V(-30.6, 14.6 + d, -6), V(-30, 14.6 + d, 20), V(-29.4, 16 + d, 35), V(-22, 17.6 + d, 43), V(-3, 18.6 + d, 43)], .34, COL[c], {}, 90); reg("glasses", "gcable", g, [], V(-31, 15, -8), "Battery cable"); } }

const lab = (g, t, x, y, z) => (g.userData.labs ||= []).push({p:V(x, y, z), t});
const kitMake = {
  laptop:g => { g.add(B.laptop()); const x = B.xiao(); x.position.set(34, 1, 4); g.add(x); tube(g, [V(20, 1, -2), V(25, .6, 0), V(26, .6, 5), V(29.4, 3, 4)], .5, 0x26282d); return {r:36, at:[5, 8, -4], el:26}; },
  later:g => { const p = B.phone(); p.position.set(-26, 0, 0); p.rotation.y = .25; g.add(p); const f = B.frame(); f.position.set(18, 9.5, 12); f.rotation.y = -.3; f.scale.setScalar(.7); g.add(f); const h = B.headset(); h.position.set(14, 0, 28); g.add(h); lab(g, "phone app + AI, later", -22, 4, 31); lab(g, "open-ear headset", 14, 3, 28); lab(g, "your glasses", 18, 17, 12); return {r:45, at:[-2, 0, 8], el:46}; }
};
const kits = {}, kit = n => { if (n && !kits[n]) { const g = G(); g.userData.fit = kitMake[n](g); S.kit.add(g); kits[n] = g; } for (const k in kits) kits[k].visible = k == n; return kits[n]; };

const trayItems = {}, ghost = new T3.MeshStandardMaterial({color:0x7a5a00, transparent:true, opacity:.26, roughness:.9, depthWrite:false});
{ const mk = {cam:"camera", btn:"buttons", bat:"battery", bb:"breadboard", perf:"perfboard", r1k:() => B.resistor("1k"), r220:() => B.resistor("220k"), r47:() => B.resistor("47"), motor:() => B.motorOnly(), xiao:() => B.xiao()};
  PARTS.filter(g => !g.tools).flatMap(g => g.items).forEach((it, i) => { const c = i % 7, r = i / 7 | 0, x = (c - 3) * 16, z = (r - 1.5) * 17, g = G(); g.position.set(x, 0, z); g.userData.part = it.id;
    const tile = rbox(g, 15, .8, 16, 1.6, 0xffffff, 0, .4, 0, {r:.9}); tile.material = tile.material.clone(); const f = typeof mk[it.id] == "function" ? mk[it.id] : B[mk[it.id] || it.id], o = f(), bb = new T3.Box3().setFromObject(o), s = bb.getSize(V()), k = Math.min(3, 11.5 / Math.max(s.x, s.z * 1.15, s.y * 1.2)), ce = bb.getCenter(V()); const h = G(); h.add(o); o.position.sub(V(ce.x, bb.min.y, ce.z)); h.scale.setScalar(k); h.position.set(0, .9, -1.2); g.add(h);
    const d = decal(g, 14, 2.6, label(it.short || SHORT[it.id] || it.n, 700, 130, null, "#161616", 66), 0, .84, 6.2); d.castShadow = false; const ms = []; h.traverse(m => m.isMesh && ms.push([m, m.material, m.castShadow])); trayItems[it.id] = {g, h, tile, ms}; S.tray.add(g); }); }
const owned = (id, on) => { const t = trayItems[id]; if (!t) return; t.tile.material.color.set(on ? 0xffffff : 0xffe28a); t.tile.material.transparent = !on; t.tile.material.opacity = on ? 1 : .55; for (const [m, a, s] of t.ms) { m.material = on ? a : ghost; m.castShadow = on && s; } };

let tweens = [], clock = new T3.Clock(), now = 0, mode = "", tags = [], marks = [];
const ease = t => t * t * (3 - 2 * t);
const fly = (at, r, az = -18, el = 44, quick, dur = .9) => { const asp = cam.aspect, d = r / Math.tan(cam.fov * Math.PI / 360) / Math.min(1, asp * .92) * 1.06, a = az * Math.PI / 180, e = el * Math.PI / 180, p = V(at.x + d * Math.sin(a) * Math.cos(e), at.y + d * Math.sin(e), at.z + d * Math.cos(a) * Math.cos(e)), p0 = cam.position.clone(), t0 = ctl.target.clone();
  sun.target.position.copy(at); sun.position.set(at.x - r * 1.1, at.y + r * 2.4, at.z + r * 1.1); const sc = sun.shadow.camera, q = r * 1.9; sc.left = sc.bottom = -q; sc.right = sc.top = q; sc.near = .5; sc.far = r * 7 + 60; sc.updateProjectionMatrix();
  tweens = []; const f = t => { t = ease(t); cam.position.lerpVectors(p0, p, t); ctl.target.lerpVectors(t0, at, t); }; if (quick || still) f(1); else tweens.push({a:now, d:dur, fn:f}); fly.last = [at, r, az, el]; };
const show = m => { for (const k in S) S[k].visible = k == m; mode = m; };
const tag = (t, p, parent, kind = "", mid) => { const e = document.createElement("span"); e.className = "tag " + kind; e.textContent = t; labels.append(e); const o = {e, p, parent, mid, on:true}; tags.push(o); return o; };
const mark = (o, parent) => { parent.add(o); marks.push(o); return o; };
const ring = (p, parent, size = 1, over) => { const m = new T3.Mesh(new T3.TorusGeometry(.62 * size, .13 * Math.sqrt(size), 8, 32), new T3.MeshBasicMaterial({color:0x1746d1, transparent:true, depthTest:!over})); m.rotation.x = Math.PI / 2; m.position.copy(p); m.renderOrder = 5; m.userData.pulse = true; return mark(m, parent); };
const clear = () => { tags.forEach(t => t.e.remove()); tags = []; marks.forEach(r => r.parent?.remove(r)); marks = []; };
const faded = new Map(), fade = (g, on) => g.traverse(m => { if (!m.userData.grow) return; const a = m.userData.full ||= m.material; if (on && !faded.has(a)) { const c = a.clone(); c.transparent = true; c.opacity = .2; c.depthWrite = false; faded.set(a, c); } m.material = on ? faded.get(a) : a; m.castShadow = !on; });
const extra = on => { for (const id of ["flip", "above"]) document.getElementById(id).hidden = !on || (id == "flip" && mode != "perf"); };
function showTray(sel, quick) { clear(); window.PLAYER?.stop(); show("tray"); extra(false); floor.position.y = -.05; const t = sel && trayItems[sel]; if (t) { fly(t.g.position.clone().add(V(0, 2, 0)), 11, -16, 38, quick); t.h.userData.spin = true; } else { fly(V(0, 0, 1), Math.max(41, Math.min(55, 61 / cam.aspect)), 0, 58, quick); fly.last = null; } for (const k in trayItems) if (k != sel) trayItems[k].h.userData.spin = false; }
function showKit(n) { clear(); window.PLAYER?.stop(); show("kit"); extra(false); const g = kit(n), f = g.userData.fit; (g.userData.labs || []).forEach(l => tag(l.t, l.p, g)); floor.position.y = -.05; fly(V(...f.at), f.r, f.az ?? -20, f.el ?? 44); }

const size = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (fly.last) fly(...fly.last, true); else if (mode == "tray") showTray(null, true); window.SCREEN3?.fit(); };
new ResizeObserver(size).observe(stage); ctl.addEventListener("start", () => tweens = []);
const tmp = V(); let tick = null;
function frame() { requestAnimationFrame(frame); if (document.hidden) return; const dt = Math.min(clock.getDelta(), .05); now += dt; tick?.(dt); draw(); }
function draw() {
  tweens = tweens.filter(t => { const k = (now - t.a) / t.d; t.fn(Math.min(1, Math.max(0, k))); return k < 1; });
  ctl.update();
  if (!still) { marks.forEach((r, i) => { if (!r.userData.pulse) return; const s = 1 + .2 * Math.sin(now * 5 + i * .4); r.scale.set(s, s, s); }); for (const k in trayItems) { const h = trayItems[k].h; h.rotation.y = h.userData.spin ? h.rotation.y + .012 : h.rotation.y * .9; } }
  R.render(scene, cam);
  const w = stage.clientWidth, h = stage.clientHeight, put = []; for (const t of tags) { tmp.copy(t.p); t.parent.localToWorld(tmp).project(cam); t.x = (tmp.x + 1) / 2 * w; t.y = (1 - tmp.y) / 2 * h; t.off = !t.on || tmp.z > 1 || t.x < 0 || t.x > w || t.y < 0 || t.y > h; }
  tags.sort((a, b) => a.y - b.y); for (const t of tags) { if (t.off) { t.e.style.visibility = "hidden"; continue; } t.w ||= t.e.offsetWidth; t.h ||= t.e.offsetHeight; let x = Math.max(4, Math.min(w - t.w - 4, t.x - t.w / 2)), y = t.mid ? t.y - t.h / 2 : t.y - t.h - 12; for (const q of put) if (Math.abs(q.x + q.w / 2 - x - t.w / 2) < (q.w + t.w) / 2 + 2 && y < q.y + q.h + 2 && y + t.h > q.y) y = q.y + q.h + 2; t.e.style.transform = `translate(${x}px,${y}px)`; t.e.style.visibility = ""; put.push({x, y, w:t.w, h:t.h}); } }
let down = null; canvas.addEventListener("pointerdown", e => down = [e.clientX, e.clientY]); canvas.addEventListener("pointerup", e => { if (mode != "tray" || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; const b = canvas.getBoundingClientRect(), rc = new T3.Raycaster(); rc.setFromCamera({x:(e.clientX - b.left) / b.width * 2 - 1, y:1 - (e.clientY - b.top) / b.height * 2}, cam); let o = rc.intersectObjects(S.tray.children, true)[0]?.object; while (o && !o.userData.part) o = o.parent; if (o) window.pickPart?.(o.userData.part); });
size(); frame();
window.STAGE = {S, O, W, hB, hP, wirePts, cablePts, underPts, PSOCK, tag, ring, mark, clear, fade, fly, show, kit, extra, ease, floor, stage, cam, ctl, draw, onTick:f => tick = f, now:() => now, calm, isStill:() => still, motion() { still = false; try { localStorage.setItem("blindglasses-motion", "1"); } catch {} }};
window.VIEW = {showTray, showKit, owned, above:() => { const l = fly.last; if (l) { fly(l[0], l[1], 0, 89); fly.last = l; } }, reset:() => fly.last ? fly(...fly.last) : showTray(null)};
}
