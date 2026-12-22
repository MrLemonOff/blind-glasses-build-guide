{
const $ = s => document.querySelector(s), panel = $("#panel"), KEY = "blindglasses-guide-1";
const allParts = PARTS.flatMap(g => g.items); let st = {}, tab = "parts", step = 0, picked = null, file = "glasses.ino", touched = false;
try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const on = k => !!st[k], esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;"}[c]));
const setTick = (k, v) => { st[k] = v; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} if (k.startsWith("p-")) window.VIEW?.owned(k.slice(2), v); head(); };
const note = t => { $("#note").textContent = t; $("#note").hidden = false; clearTimeout(note.t); note.t = setTimeout(() => $("#note").hidden = true, 3500); };
const count = p => (p == "p-" ? allParts : STEPS).filter(x => on(p + x.id)).length;
const head = () => { const a = count("p-"), b = count("s-"); $("#pp").textContent = `${a} of ${allParts.length} parts ready`; $("#ps").textContent = `${b} of ${STEPS.length} steps done`; $("#bp").style.width = a / allParts.length * 100 + "%"; $("#bs").style.width = b / STEPS.length * 100 + "%"; };
const SW = {red:"#d92b2b", black:"#222", blue:"#1f5fd6", green:"#1f9d55", white:"#f4f4f0", orange:"#f07a13", purple:"#8a3fd1"};
const sw = c => c ? `<i class="sw" style="background:${SW[c]}"></i>` : "", copyBtn = f => `<button class="copy" data-copy="${f}">Copy code</button>`;
const hole = h => /^[TB][+-]\d/.test(h) ? holeLong(h) : /^[a-jA-J]\d+$/.test(h) ? `<b>${h}</b>` : h;
const VIEW3 = f => { if (window.VIEW) f(window.VIEW); }, stopPlay = () => { window.PLAYER?.stop(); document.body.classList.remove("build"); };

function drawParts() { stopPlay(); panel.innerHTML = `<h1>Collect the parts</h1><p>Tick what you have. It turns from a ghost into the real thing in the 3D box. Tap a name to see it close.</p><button id="need" class="line">Copy my shopping list</button>` +
  PARTS.map(g => `<h2>${g.g}</h2><ul class="list">${g.items.map(i => `<li class="${picked == i.id ? "sel" : ""}" id="li-${i.id}"><label class="tick"><input type="checkbox" id="p-${i.id}" ${on("p-" + i.id) ? "checked" : ""} aria-label="I have: ${esc(i.n)}"></label><button class="name" data-part="${i.id}"><b>${i.n}</b><span>${i.d}</span></button><em>${i.q}</em></li>`).join("")}</ul>`).join("") + `<button class="main" id="go">Start building</button>`;
  VIEW3(v => v.showTray(picked)); }

function drawStep(move = 0) { const s = STEPS[step], m = MODULES.find(x => x.id == s.m), mine = STEPS.filter(x => x.m == s.m), n = mine.indexOf(s) + 1; touched = false; document.body.classList.add("build");
  panel.innerHTML = `<nav class="mods" aria-label="Modules">${MODULES.map(x => { const l = STEPS.filter(y => y.m == x.id), d = l.filter(y => on("s-" + y.id)).length; return `<button data-mod="${x.id}" class="${x.id == s.m ? "cur" : ""}${d == l.length ? " full" : ""}" ${x.id == s.m ? 'aria-current="step"' : ""}>${x.n}<small>${d}/${l.length}</small></button>`; }).join("")}</nav>
  <p class="where">${m.n}, step ${n} of ${mine.length}</p><h1 tabindex="-1">${s.t}</h1>
  <ol class="moves">${MOVES[s.id].map((x, i) => `<li><button data-mv="${i}"><span>${x.link ? sw(x.link[3]) : ""}${x.t}</span></button></li>`).join("")}</ol>
  ${s.warn ? `<div class="warn"><b>Careful</b><p>${s.warn}</p></div>` : ""}
  ${s.ok ? `<div class="ok"><b>Good when</b><p>${s.ok}</p></div>` : ""}
  ${s.fix ? `<details><summary>It does not work</summary><ul>${s.fix.map(f => `<li>${f}</li>`).join("")}</ul></details>` : ""}
  ${s.code ? `<div class="code"><header><b>${s.code}.ino</b>${copyBtn(s.code + ".ino")}</header><pre>${esc(CODE[s.code + ".ino"])}</pre></div>` : ""}
  <label class="done"><input type="checkbox" id="s-${s.id}" ${on("s-" + s.id) ? "checked" : ""}> This step is done</label>
  <div class="nav"><button id="prev" ${step ? "" : "disabled"}>Back</button><button id="next" class="main">${step < STEPS.length - 1 ? "Next: " + STEPS[step + 1].t : "Finish"}</button></div>`;
  $("#segs").innerHTML = MOVES[s.id].map(() => "<i><b></b></i>").join(""); panel.querySelector(".mods .cur")?.scrollIntoView({block:"nearest", inline:"center"}); panel.scrollTop = 0; if (window.PLAYER) PLAYER.load(s, move); }

window.onPlayer = p => { if (tab != "build") return; $("#cap").innerHTML = p.t.replace(/<code>.*<\/code>/, "the address in the text."); $("#mcount").textContent = `${p.i + 1} of ${p.n}`; $("#mplay").textContent = p.playing ? "Pause" : p.ended ? "Play again" : "Play"; $("#mnext").textContent = p.ended ? "Next step" : "Next"; $("#bigplay").hidden = p.playing || p.i > 0 || p.k > 0 || p.ended; $("#player").classList.toggle("ended", p.ended);
  document.querySelectorAll("#segs b").forEach((b, i) => b.style.width = (i < p.i || (p.ended && i == p.i) ? 100 : i == p.i ? p.k * 100 : 0) + "%");
  panel.querySelectorAll(".moves li").forEach((l, i) => { const was = l.classList.contains("now"); l.className = i == p.i ? "now" : i < p.i ? "past" : ""; if (i == p.i && !was && !touched) { const a = l.getBoundingClientRect(), b = panel.getBoundingClientRect(); if (a.bottom > b.bottom - 20 || a.top < b.top) panel.scrollTop += a.top - b.top - b.height * .4; } }); };

function drawLinks() { const sec = (t, d, f) => { const mods = MODULES.filter(m => LINKS.some(l => l.m == m.id && f(l))); let n = 0; return `<h1>${t}</h1><p>${d}</p>` + mods.map(m => `<h2>${m.n}</h2><table class="wires links"><thead><tr><th></th><th>Take</th><th>From</th><th>To</th><th></th></tr></thead><tbody>${LINKS.filter(l => l.m == m.id && f(l)).map(l => { n++; const c = l.l[3]; return `<tr><td>${n}</td><td>${sw(c)}${l.l[0]}</td><td>${hole(l.l[1])}</td><td>${hole(l.l[2])}</td><td><button class="see" data-see="${l.step}.${l.move}">Show</button></td></tr>`; }).join("")}</tbody></table>`).join(""); };
  const f = l => l.m == "solder"; panel.innerHTML = sec("All links on the breadboard", `Every part and every wire, in the right order: ${LINKS.filter(l => !f(l)).length} links. Press Show to see the animation of one link.`, l => !f(l)) + `<div class="gap"></div>` + sec("All links on the final board", `The same circuit again, small and soldered: ${LINKS.filter(f).length} links. “Under” means under the board.`, f); showStill("desk"); }
const showStill = id => { document.body.classList.remove("build"); if (!window.PLAYER) return; const s = STEPS.find(x => x.id == id); PLAYER.load(s); PLAYER._.pause(); PLAYER._.c.hide(); STAGE.clear(); };

const pairs = (t, l) => l ? `<h2>${t}</h2><table class="wires"><tbody>${l.map(p => `<tr><td><b>${p[0]}</b></td><td>${p[1]}</td></tr>`).join("")}</tbody></table>` : "";
function drawCode() { const c = CODEINFO[file], need = LINKS.filter(l => c.n.includes(l.s)); stopPlay();
  panel.innerHTML = `<h1>The programs</h1><p>Six small tests and one final program. They have not been tried on real hardware yet, so do every test in the guide.</p><div class="files">${Object.keys(CODE).map(f => `<button data-file="${f}" class="${f == file ? "cur" : ""}">${f}</button>`).join("")}</div>
  <h2>What it does</h2><p>${c.w}</p><button class="main" data-send="${c.step}">Show me how to send it to the XIAO</button>
  <h2>Pins in this program</h2><table class="wires"><thead><tr><th>Name in the code</th><th>XIAO pin</th><th>Goes to</th></tr></thead><tbody>${c.pins.map(p => `<tr><td><b>${p[0]}</b></td><td>${p[1]}</td><td>${p[2]}</td></tr>`).join("")}</tbody></table>${pairs("You can change", c.set)}${pairs("What the buzzes mean", c.buzz)}
  <h2>Connect this first</h2>${need.length ? `<p>${need.length} links. Press Show to see one.</p><table class="wires links"><tbody>${need.map((l, i) => `<tr><td>${i + 1}</td><td>${sw(l.l[3])}${l.l[0]}</td><td>${hole(l.l[1])}</td><td>${hole(l.l[2])}</td><td><button class="see" data-see="${l.step}.${l.move}">Show</button></td></tr>`).join("")}</tbody></table>` : `<p>Only the XIAO and the USB cable${c.n.length ? ", the antenna and the camera" : ""}.</p>`}
  <h2>The program</h2><div class="code tall"><header><b>${file}</b>${copyBtn(file)}</header><pre>${esc(CODE[file])}</pre></div>`; VIEW3(v => v.showKit("laptop")); }
function drawLater() { stopPlay(); panel.innerHTML = `<h1>Link these later</h1><p>The glasses work alone without any of this. Each one plugs in later, and you do not need to rebuild the hardware.</p>${LATER.map(l => `<article><h2>${l.n}</h2><p class="how">${l.how}</p><p>${l.ready}</p></article>`).join("")}`; VIEW3(v => v.showKit("later")); }

function go(t, i, push = true, move = 0) { tab = t; if (i !== undefined) step = Math.max(0, Math.min(STEPS.length - 1, i)); document.querySelectorAll("#tabs button").forEach(b => { b.classList.toggle("cur", b.dataset.tab == t); b.setAttribute("aria-current", b.dataset.tab == t ? "page" : "false"); });
  $("#player").hidden = t != "build" || !window.PLAYER; $("#bigplay").hidden = true; ({parts:drawParts, build:() => drawStep(move), links:drawLinks, code:drawCode, later:drawLater})[t](); panel.scrollTop = 0; const h = t == "build" ? "step-" + STEPS[step].id : t; if (push && location.hash.slice(1) != h) try { history.replaceState(null, "", "#" + h); } catch {} }
const route = () => { const h = location.hash.slice(1), i = STEPS.findIndex(s => "step-" + s.id == h); if (i >= 0) go("build", i, false); else if (["parts", "links", "code", "later"].includes(h)) go(h, undefined, false); else { const f = STEPS.findIndex(s => !on("s-" + s.id)); step = Math.max(0, f); go("parts", undefined, false); } };
window.pickPart = id => { picked = id; if (tab != "parts") return; panel.querySelectorAll("li.sel").forEach(l => l.classList.remove("sel")); const l = $("#li-" + id); l?.classList.add("sel"); l?.scrollIntoView({block:"nearest"}); VIEW3(v => v.showTray(id)); };
const copy = (t, b, msg) => { const ok = () => { const o = b.textContent; b.textContent = msg; setTimeout(() => b.textContent = o, 1600); }; const old = () => { const a = document.createElement("textarea"); a.value = t; document.body.append(a); a.select(); try { document.execCommand("copy") ? ok() : note("Copy was blocked. Select the text by hand."); } catch { note("Copy was blocked. Select the text by hand."); } a.remove(); }; navigator.clipboard?.writeText ? navigator.clipboard.writeText(t).then(ok, old) : old(); };
const nextStep = () => { if (step < STEPS.length - 1) go("build", step + 1); else { const left = STEPS.length - count("s-"); note(left ? left + " steps are not ticked yet." : "All steps done. Your glasses are finished."); } };
document.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const d = b.dataset, P = window.PLAYER;
  if (d.tab) go(d.tab); else if (d.part) pickPart(d.part); else if (d.copy) copy(CODE[d.copy], b, "Copied"); else if (d.file) { file = d.file; drawCode(); panel.scrollTop = 0; }
  else if (d.mv) { P?.go(+d.mv); } else if (d.see) { const [s, m] = d.see.split("."); go("build", +s, true, +m); P?.play(); } else if (d.send) { go("build", STEPS.findIndex(s => s.id == d.send)); P?.play(); }
  else if (d.mod) { const l = STEPS.filter(s => s.m == d.mod), t = l.find(s => !on("s-" + s.id)) || l[0]; go("build", STEPS.indexOf(t)); }
  else if (b.id == "go") go("build", Math.max(0, STEPS.findIndex(s => !on("s-" + s.id)))); else if (b.id == "prev") go("build", step - 1); else if (b.id == "next") nextStep();
  else if (b.id == "need") { const l = allParts.filter(p => !on("p-" + p.id)); copy(l.length ? l.map(p => `[ ] ${p.q} x ${p.n}`).join("\n") : "Nothing. You have everything.", b, "Copied, " + l.length + " parts"); }
  else if (b.id == "mplay") P?.toggle(); else if (b.id == "bigplay") P?.play(); else if (b.id == "mprev") P?.prev(); else if (b.id == "mnext") { if (P && !P.next()) nextStep(); } else if (b.id == "slow") b.setAttribute("aria-pressed", P?.slow());
  else if (b.id == "flip") P?.flip(); else if (b.id == "above") VIEW3(v => v.above()); else if (b.id == "reset") { if (tab == "parts") { picked = null; drawParts(); } else VIEW3(v => v.reset()); } });
for (const ev of ["wheel", "touchmove"]) panel.addEventListener(ev, () => touched = true, {passive:true});
document.addEventListener("change", e => { if (/^[ps]-/.test(e.target.id)) { setTick(e.target.id, e.target.checked); if (tab == "build") { const m = STEPS[step].m, l = STEPS.filter(y => y.m == m), d = l.filter(y => on("s-" + y.id)).length, c = panel.querySelector(".mods .cur"); c.querySelector("small").textContent = d + "/" + l.length; c.classList.toggle("full", d == l.length); } } });
document.addEventListener("keydown", e => { if (tab != "build" || /INPUT|TEXTAREA|SUMMARY/.test(e.target.tagName) || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key == "ArrowRight") $("#mnext").click(); if (e.key == "ArrowLeft") $("#mprev").click(); });
addEventListener("hashchange", route);
allParts.forEach(p => VIEW3(v => v.owned(p.id, on("p-" + p.id)))); if (!window.VIEW) $("#stage").classList.add("no3d"); head(); route();
}
