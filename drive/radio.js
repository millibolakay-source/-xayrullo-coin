// Mashina radiosi: shu o'yin uchun yozilgan 8 ta kuy. Oqim bo'lib yuklanadi, gap aytilganda pasayadi
export const KUY = ["Shahrixon oqshomi", "Bozor ritmi", "Pichoqchi", "Shox koʻcha", "Soy boʻyi", "Tungi reys", "Toʻy karvoni", "Choyxona"];
export function makeRadio(A) { // A: { au, SAVE, save, $, uz, toast }
  const { SAVE, $ } = A; let el = null, g = null, f = null, ulan = false, xato = 0, joy = 0, bor = false;
  if (!(SAVE.kuy >= 0 && SAVE.kuy < KUY.length)) SAVE.kuy = Math.random() * KUY.length | 0; if (SAVE.radio === undefined) SAVE.radio = 1;
  function yasa() { if (el) return; el = new Audio(); el.preload = "none"; el.crossOrigin = "anonymous"; el.addEventListener("ended", () => almash(1, true)); el.addEventListener("playing", () => { xato = 0; }); el.addEventListener("error", () => { if (++xato < 3 && kerak()) setTimeout(() => kerak() && almash(1, true), 2500); }); qoy(); }
  const qoy = () => { el.src = `./assets/radio/r${SAVE.kuy + 1}.mp3?v=1.8.1`; };
  const kerak = () => bor && SAVE.radio && SAVE.snd && !document.hidden;
  // brauzer cheklovi: ovoz faqat bosishdan keyin yoqiladi, WebAudio orqali o'tsa iPhone'da ham balandligi boshqariladi
  function yur() { if (!kerak()) return tin(); yasa(); const a = A.au(); if (a && !ulan) { try { const s = a.c.createMediaElementSource(el); g = a.c.createGain(); f = a.c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 16000; g.gain.value = .0001; s.connect(f); f.connect(g); g.connect(a.c.destination); ulan = true; } catch (_) { ulan = false; } } const p = el.play(); p && p.catch(() => {}); }
  function tin() { if (el && !el.paused) el.pause(); }
  function almash(k, jim) { SAVE.kuy = (SAVE.kuy + k + KUY.length) % KUY.length; A.save(); if (el) { qoy(); yur(); } if (!jim || bor) A.toast("♫ " + KUY[SAVE.kuy]); ui(); }
  function ui() { $("rdN").textContent = A.uz(KUY[SAVE.kuy]); $("rdR").textContent = A.uz(SAVE.radio ? "Yoqilgan" : "Oʻchirilgan"); $("rdO").textContent = A.uz(SAVE.snd ? "Yoqilgan" : "Oʻchirilgan"); $("mus").classList.toggle("on", !!(SAVE.radio && SAVE.snd)); }
  return { yur, tin, almash, ui, kir() { const b = bor; bor = true; yur(); if (!b && kerak()) setTimeout(() => bor && A.toast("♫ " + KUY[SAVE.kuy]), 6500); }, chiq() { bor = false; tin(); }, tugma() { SAVE.radio = SAVE.radio ? 0 : 1; A.save(); yur(); ui(); },
    // mashina ichida to'liq, piyoda uzoqdan bo'g'iq eshitiladi
    qadam(o) { if (!el) return; if (kerak() && el.paused && !el.ended && performance.now() > joy) { joy = performance.now() + 3000; yur(); } if (!ulan) { el.volume = o.gap ? .12 : .4; return; } const t = A.au().c.currentTime, k = o.ich ? 1 : Math.max(0, 1 - o.uzoq / 22) * .5; g.gain.setTargetAtTime((o.gap ? .1 : .42) * k, t, .12); f.frequency.setTargetAtTime(o.ich ? 16000 : 900, t, .2); },
    get holat() { return { el, ulan, bor }; } };
}
