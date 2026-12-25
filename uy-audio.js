// 🔊 UY.audio — fayl yuklamasdan sintez qilingan tovushlar: motor, signal, sirena, yomg'ir, radar
(function () {
  const UY = (window.UY = window.UY || {});
  let ac = null, master = null, engG = null, eng = null, engF = null, rain = null, siren = null, on = true;
  try { on = localStorage.getItem("uy_snd") !== "0"; } catch (e) {}
  function init() {
    if (ac) { if (ac.state === "suspended") ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); master = ac.createGain(); master.gain.value = on ? .55 : 0; master.connect(ac.destination);
    // motor: arra to'lqini + past chastota filtri
    eng = ac.createOscillator(); eng.type = "sawtooth"; engF = ac.createBiquadFilter(); engF.type = "lowpass"; engF.frequency.value = 380; engG = ac.createGain(); const eg = engG; eg.gain.value = 0;
    eng.connect(engF); engF.connect(eg); eg.connect(master); eng.frequency.value = 38; eng.start();
    // yomg'ir: oq shovqin
    const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(); src.buffer = b; src.loop = true; const rf = ac.createBiquadFilter(); rf.type = "highpass"; rf.frequency.value = 900; rain = ac.createGain(); rain.gain.value = 0; src.connect(rf); rf.connect(rain); rain.connect(master); src.start();
  }
  function beep(f, t, type, vol, slide) { if (!ac || !on) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type || "square"; o.frequency.value = f; if (slide) o.frequency.linearRampToValueAtTime(slide, ac.currentTime + t);
    g.gain.value = vol || .12; g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + t); o.connect(g); g.connect(master); o.start(); o.stop(ac.currentTime + t + .02); }
  UY.audio = {
    init,
    get on() { return on; },
    toggle() { on = !on; try { localStorage.setItem("uy_snd", on ? "1" : "0"); } catch (e) {} if (master) master.gain.value = on ? .55 : 0; return on; },
    engine(v, running) { if (!ac) return; const s = Math.abs(v); eng.frequency.setTargetAtTime(34 + s * 5.2 + (s > 9 ? -18 : 0), ac.currentTime, .08); engG.gain.setTargetAtTime(running ? .07 + Math.min(.05, s * .004) : 0, ac.currentTime, .1); engF.frequency.setTargetAtTime(260 + s * 30, ac.currentTime, .1); },
    weather(r) { if (rain) rain.gain.setTargetAtTime(r ? .05 : 0, ac.currentTime, .4); },
    horn() { beep(392, .35, "square", .1); beep(330, .35, "square", .08); },
    radar() { beep(1760, .09, "sine", .14); setTimeout(() => beep(1760, .09, "sine", .14), 140); },
    hit(k) { beep(90, .25, "sawtooth", Math.min(.3, .05 + k * .015), 40); },
    coin() { beep(988, .1, "square", .08); setTimeout(() => beep(1319, .25, "square", .08), 90); },
    siren(onS) { if (!ac) return; if (onS && !siren) { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.type = "triangle"; o.frequency.value = 760; l.frequency.value = 1.6; lg.gain.value = 190; l.connect(lg); lg.connect(o.frequency); g.gain.value = .05; o.connect(g); g.connect(master); o.start(); l.start(); siren = { o, l, g }; }
      else if (!onS && siren) { siren.o.stop(); siren.l.stop(); siren = null; } },
    stop() { if (ac) { engG && engG.gain.setTargetAtTime(0, ac.currentTime, .05); this.siren(false); rain && rain.gain.setTargetAtTime(0, ac.currentTime, .1); } },
  };
})();
