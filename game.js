(() => {
  "use strict";

  const STAGE_W = 824;
  const STAGE_H = 1216;
  let BOSS_MAX_HP = 8000;
  const PLAYER_MAX_HP = 150;

  // DOM refs
  const stageWrap = document.getElementById("stage-wrap");
  const glCanvas = document.getElementById("gl-canvas");
  const fxCanvas = document.getElementById("fx-canvas");
  const fxCtx = fxCanvas.getContext("2d");

  const hudTop = document.getElementById("hud-top");
  const phaseBadge = document.getElementById("phase-badge");
  const bossHpFill = document.getElementById("boss-hp-fill");
  const bossHpTrail = document.getElementById("boss-hp-trail");
  const bossHpText = document.getElementById("boss-hp-text");
  const playerHpFill = document.getElementById("player-hp-fill");
  const playerHpWrap = document.querySelector(".player-hp");
  const playerHpText = document.getElementById("player-hp-text");
  const spFill = document.getElementById("sp-fill");
  const spText = document.getElementById("sp-text");

  const warnBanner = document.getElementById("warn-banner");
  const warnText = document.getElementById("warn-text");
  const counterBanner = document.getElementById("counter-banner");
  const subtitleBox = document.getElementById("subtitle-box");
  const subtitleText = document.getElementById("subtitle-text");

  const btnSpecial = document.getElementById("btn-special");
  const controlsDock = document.getElementById("controls-dock");
  const btnDodgeL = document.getElementById("btn-dodge-left");
  const btnDodgeR = document.getElementById("btn-dodge-right");
  const btnGuard = document.getElementById("btn-guard");
  const btnBgm = document.getElementById("btn-bgm");
  const btnSfx = document.getElementById("btn-sfx");

  const overlayTitle = document.getElementById("overlay-title");
  const btnStart = document.getElementById("btn-start");
  const loadStatus = document.getElementById("load-status");
  const overlayEnd = document.getElementById("overlay-end");
  const endKicker = document.getElementById("end-kicker");
  const endTitle = document.getElementById("end-title");
  const endSub = document.getElementById("end-sub");
  const statTime = document.getElementById("stat-time");
  const statCombo = document.getElementById("stat-combo");
  const statDodge = document.getElementById("stat-dodge");
  const statGuard = document.getElementById("stat-guard");
  const btnRetry = document.getElementById("btn-retry");
  const btnNextStage = document.getElementById("btn-next-stage");

  // ---------- Asset Manifest ----------
  const IMG_LIST = {
    bg: "assets/img/bg.png",
    boss_title: "assets/img/boss_title.png",
    boss_battle: "assets/img/boss_battle.png",
    boss_hit_right: "assets/img/boss_hit_right.png",
    boss_hit_left: "assets/img/boss_hit_left.png",
    boss_thrust: "assets/img/boss_thrust.png",
    boss_slap_wu_left: "assets/img/boss_slap_wu_left.png",
    boss_self_slap_right: "assets/img/boss_self_slap_right.png",
    boss_slap_wu_right: "assets/img/boss_slap_wu_right.png",
    boss_self_slap_left: "assets/img/boss_self_slap_left.png",
    boss_self_slap_left_arm: "assets/img/boss_self_slap_left_arm.png",
    boss_self_slap_right_arm: "assets/img/boss_self_slap_right_arm.png",
    boss_defeated: "assets/img/boss_defeated.jpg",
    aya_battle: "assets/img/aya_battle.png",
    aya_hit_right: "assets/img/aya_hit_right.png",
    aya_hit_left: "assets/img/aya_hit_left.png",
    aya_thrust: "assets/img/aya_thrust.png",
    aya_slap_wu_left: "assets/img/aya_slap_wu_left.png",
    aya_self_slap_right: "assets/img/aya_self_slap_right.png",
    aya_slap_wu_right: "assets/img/aya_slap_wu_right.png",
    aya_self_slap_left: "assets/img/aya_self_slap_left.png",
    aya_self_slap_left_arm: "assets/img/aya_self_slap_left_arm.png",
    aya_self_slap_right_arm: "assets/img/aya_self_slap_right_arm.png",
    aya_ko: "assets/img/aya_ko.png",
    kaori_battle: "assets/img/kaori_battle.png",
    kaori_hit_right: "assets/img/kaori_hit_right.png",
    kaori_hit_left: "assets/img/kaori_hit_left.png",
    kaori_thrust: "assets/img/kaori_thrust.png",
    kaori_slap_wu_left: "assets/img/kaori_slap_wu_left.png",
    kaori_slap_wu_right: "assets/img/kaori_slap_wu_right.png",
    kaori_self_slap_left: "assets/img/kaori_self_slap_left.png",
    kaori_self_slap_right: "assets/img/kaori_self_slap_right.png",
    kaori_self_slap_left_arm: "assets/img/kaori_self_slap_left_arm.png",
    kaori_self_slap_right_arm: "assets/img/kaori_self_slap_right_arm.png",
    kaori_ko: "assets/img/kaori_ko.png",
    minion_battle: "assets/img/minion_battle.png",
    minion_hit_right: "assets/img/minion_hit_right.png",
    minion_hit_left: "assets/img/minion_hit_left.png",
    minion_thrust: "assets/img/minion_thrust.png",
    player_idle: "assets/img/player.png",
    player_right: "assets/img/player_punch_right.png",
    player_left: "assets/img/player_punch_left.png",
    player_guard: "assets/img/player_guard.png",
    player_dodge_right: "assets/img/player_dodge_right.png",
    player_dodge_left: "assets/img/player_dodge_left.png",
    face_normal: "assets/img/face_normal.png",
    face_blink: "assets/img/face_blink.png",
    face_talk: "assets/img/face_talk.png",
    face_hit: "assets/img/face_hit.png",
    face_heavy_hit: "assets/img/face_heavy_hit.png",
    face_windup: "assets/img/face_windup.png",
    face_dizzy: "assets/img/face_dizzy.png",
  };

  const images = {};
  let playerMeta = null;
  let faceMeta = null;
  let voiceMeta = null;
  let ayaVoiceMeta = null; // v14: アヤ専用ボイス（STAGE 2）
  let kaoriVoiceMeta = null; // v17: カオリ専用ボイス（STAGE 3）
  function activeVoiceMeta() {
    if (typeof currentStage !== "undefined" && currentStage === 2 && ayaVoiceMeta) return ayaVoiceMeta;
    if (typeof currentStage !== "undefined" && currentStage === 3 && kaoriVoiceMeta) return kaoriVoiceMeta;
    return voiceMeta;
  }
  function voiceBufKey(k) {
    const m = activeVoiceMeta();
    return (m === ayaVoiceMeta ? "aya:" : m === kaoriVoiceMeta ? "kaori:" : "misa:") + k;
  }

  // ---------- Audio Engine (iPhone Safari Safe WebAudio + HTML5 Fallback) ----------
  const audio = {
    ctx: null,
    analyser: null,
    analyserData: null,
    unlocked: false,
    sfxEnabled: true,
    bgmEnabled: true,
    buffers: {},
    selfSlapBuf: null,
    selfSlapEl: null,
    selfSlapLoading: false,
    punchBuf: null,
    punchEl: null,
    punchLoading: false,
    currentVoiceSrc: null,
    currentVoiceEnd: 0,
    voicePriority: 0,
    bgmTimer: null,
    bgmStep: 0,
    mouthOpen: false,

    unlock() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!this.ctx && AC) {
        this.ctx = new AC();
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 256;
        this.analyserData = new Uint8Array(this.analyser.frequencyBinCount);
        this.analyser.connect(this.ctx.destination);
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      if (!this.unlocked && this.ctx) {
        // Play silent 1-sample buffer to unlock iOS Safari audio
        const b = this.ctx.createBuffer(1, 1, 22050);
        const s = this.ctx.createBufferSource();
        s.buffer = b;
        s.connect(this.ctx.destination);
        s.start(0);
        this.unlocked = true;
        this.preloadVoices();
        this.preloadSelfSlap();
        this.preloadPunch();
      }
      if (!this.punchEl) {
        this.punchEl = new Audio("assets/sfx/player_punch.mp3?v=20");
        this.punchEl.preload = "auto";
      }
      if (this.punchEl && !this.punchPrimed) {
        this.punchPrimed = true;
        try {
          const pp = this.punchEl.play();
          if (pp && pp.then) pp.then(() => { this.punchEl.pause(); this.punchEl.currentTime = 0; }).catch(() => {});
        } catch (_) {}
      }
      if (!this.selfSlapEl) {
        this.selfSlapEl = new Audio("assets/sfx/self_slap.mp3?v=20");
        this.selfSlapEl.preload = "auto";
      }
      if (this.selfSlapEl && !this.selfSlapPrimed) {
        this.selfSlapPrimed = true;
        try {
          const p = this.selfSlapEl.play();
          if (p && p.then) p.then(() => { this.selfSlapEl.pause(); this.selfSlapEl.currentTime = 0; }).catch(() => {});
        } catch (_) {}
      }
    },

    async preloadPunch() {
      if (this.punchBuf || this.punchLoading || !this.ctx) return;
      this.punchLoading = true;
      const url = "assets/sfx/player_punch.mp3?v=20";
      try {
        const resp = await fetch(url);
        const arr = await resp.arrayBuffer();
        this.punchBuf = await this.ctx.decodeAudioData(arr);
      } catch (_) {}
      this.punchLoading = false;
    },

    async preloadSelfSlap() {
      if (this.selfSlapBuf || this.selfSlapLoading || !this.ctx) return;
      this.selfSlapLoading = true;
      const url = "assets/sfx/self_slap.mp3?v=20";
      if (!this.selfSlapEl) {
        this.selfSlapEl = new Audio(url);
        this.selfSlapEl.preload = "auto";
        this.selfSlapEl.load();
      }
      try {
        const resp = await fetch(url);
        const arr = await resp.arrayBuffer();
        this.selfSlapBuf = await this.ctx.decodeAudioData(arr);
      } catch (_) {}
      this.selfSlapLoading = false;
    },

    async preloadVoices() {
      if (!voiceMeta || !this.ctx) return;
      const banks = [["misa:", voiceMeta], ["aya:", ayaVoiceMeta], ["kaori:", kaoriVoiceMeta]];
      // Decode in small batches so mobile stays snappy
      for (const [pfx, meta] of banks) {
       if (!meta) continue;
       for (const k of Object.keys(meta)) {
        const bk = pfx + k;
        if (this.buffers[bk]) continue;
        try {
          const resp = await fetch(meta[k].file + "?v=20");
          const arr = await resp.arrayBuffer();
          this.buffers[bk] = await this.ctx.decodeAudioData(arr);
          } catch (_) {}
       }
      }
    },

    playVoice(key, priority = 1) {
      if (state.minion && state.minion.active && state.minion.phase !== "bossintro") return;
      const vm = activeVoiceMeta();
      if (!vm || !vm[key]) return;
      const now = performance.now();
      if (now < this.currentVoiceEnd - 150 && priority < this.voicePriority) return;

      const info = vm[key];
      const bk = voiceBufKey(key);
      window.__lastVoice = { stage: currentStage, key, file: info.file, text: info.text };
      showSubtitle(info.text, Math.max(1.8, info.duration + 0.45));

      if (!this.sfxEnabled) return;
      this.voicePriority = priority;
      this.currentVoiceEnd = now + info.duration * 1000;

      if (this.currentVoiceSrc) {
        try { this.currentVoiceSrc.stop(); } catch (_) {}
        this.currentVoiceSrc = null;
      }

      if (this.ctx && this.buffers[bk]) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.buffers[bk];
        const gain = this.ctx.createGain();
        gain.gain.value = 1.05;
        src.connect(gain);
        gain.connect(this.analyser);
        src.start(0);
        this.currentVoiceSrc = src;
        src.onended = () => {
          if (this.currentVoiceSrc === src) this.currentVoiceSrc = null;
        };
      } else {
        // Fallback while decoding
        const el = new Audio(info.file + "?v=20");
        el.volume = 0.95;
        el.play().catch(() => {});
        // Also decode into buffer for next time
        if (this.ctx && !this.buffers[bk]) {
          fetch(info.file + "?v=20").then(r => r.arrayBuffer()).then(a => this.ctx.decodeAudioData(a)).then(b => { this.buffers[bk] = b; }).catch(() => {});
        }
      }
    },

    updateLipSync() {
      if (!this.currentVoiceSrc || !this.analyser || !this.analyserData) {
        this.mouthOpen = false;
        return;
      }
      this.analyser.getByteTimeDomainData(this.analyserData);
      let sum = 0;
      for (let i = 0; i < this.analyserData.length; i++) {
        const v = (this.analyserData[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / this.analyserData.length);
      this.mouthOpen = rms > 0.032;
    },

    // --- Synthesized WebAudio SFX ---
    playBellyPunch(isCrit = false) {
      if (!this.sfxEnabled) return;
      // Official user-provided player punch SFX: fresh source per hit so rapid taps overlap cleanly
      if (this.ctx && this.punchBuf) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.punchBuf;
        const gain = this.ctx.createGain();
        gain.gain.value = isCrit ? 1.0 : 0.9;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
        if (isCrit) this.playCritAccent();
        return;
      }
      if (this.punchEl) {
        try {
          const el = this.punchEl.cloneNode(true);
          el.volume = isCrit ? 1.0 : 0.9;
          el.play().catch(() => {});
          this.preloadPunch();
          return;
        } catch (_) {}
      }
      this.preloadPunch();
      this.playBellyPunchSynth(isCrit);
    },

    playCritAccent() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const ch = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      ch.type = "triangle";
      ch.frequency.setValueAtTime(880, t);
      ch.frequency.exponentialRampToValueAtTime(1320, t + 0.12);
      cg.gain.setValueAtTime(0.10, t);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      ch.connect(cg); cg.connect(this.ctx.destination);
      ch.start(t); ch.stop(t + 0.16);
    },

    playBellyPunchSynth(isCrit = false) {
      if (!this.sfxEnabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      // Soft belly "puni/boing" thud
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(isCrit ? 195 : 155, t);
      osc.frequency.exponentialRampToValueAtTime(52, t + 0.12);
      osc.frequency.exponentialRampToValueAtTime(isCrit ? 96 : 78, t + 0.22);
      g.gain.setValueAtTime(isCrit ? 0.55 : 0.42, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(g); g.connect(this.ctx.destination);
      osc.start(t); osc.stop(t + 0.25);

      // Soft slap pop transient
      const buf = this.ctx.createBuffer(1, 2205, 44100);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 320);
      const ns = this.ctx.createBufferSource();
      ns.buffer = buf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.value = isCrit ? 1100 : 750;
      const ng = this.ctx.createGain();
      ng.gain.value = isCrit ? 0.38 : 0.26;
      ns.connect(flt); flt.connect(ng); ng.connect(this.ctx.destination);
      ns.start(t);

      if (isCrit) {
        const ch = this.ctx.createOscillator();
        const cg = this.ctx.createGain();
        ch.type = "triangle";
        ch.frequency.setValueAtTime(880, t);
        ch.frequency.exponentialRampToValueAtTime(1320, t + 0.14);
        cg.gain.setValueAtTime(0.22, t);
        cg.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        ch.connect(cg); cg.connect(this.ctx.destination);
        ch.start(t); ch.stop(t + 0.19);
      }
    },

    playSelfSlap() {
      if (!this.sfxEnabled) return;
      if (this.ctx && this.selfSlapBuf) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.selfSlapBuf;
        const gain = this.ctx.createGain();
        gain.gain.value = 1.0;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
        return;
      }
      if (this.selfSlapEl) {
        try {
          const el = this.selfSlapEl.cloneNode(true);
          el.volume = 1.0;
          el.play().catch(() => {});
          this.preloadSelfSlap();
          return;
        } catch (_) {}
      }
      this.preloadSelfSlap();
      this.playSelfSlapSynth();
    },

    playSelfSlapSynth() {
      if (!this.sfxEnabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      // Huge juicy smack + deep pudding boing!
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(48, t + 0.16);
      osc.frequency.exponentialRampToValueAtTime(125, t + 0.32);
      osc.frequency.exponentialRampToValueAtTime(65, t + 0.48);
      g.gain.setValueAtTime(0.65, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.50);
      osc.connect(g); g.connect(this.ctx.destination);
      osc.start(t); osc.stop(t + 0.52);

      const buf = this.ctx.createBuffer(1, 5500, 44100);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 750);
      const ns = this.ctx.createBufferSource();
      ns.buffer = buf;
      const ng = this.ctx.createGain();
      ng.gain.value = 0.5;
      ns.connect(ng); ng.connect(this.ctx.destination);
      ns.start(t);
    },

    playDodge() {
      if (!this.sfxEnabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, t);
      osc.frequency.exponentialRampToValueAtTime(860, t + 0.12);
      g.gain.setValueAtTime(0.22, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(g); g.connect(this.ctx.destination);
      osc.start(t); osc.stop(t + 0.15);
    },

    playGuard(isJust = false) {
      if (!this.sfxEnabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      // Cushioned belly thump + shield ring
      const o1 = this.ctx.createOscillator();
      const g1 = this.ctx.createGain();
      o1.type = "triangle";
      o1.frequency.setValueAtTime(isJust ? 660 : 440, t);
      o1.frequency.exponentialRampToValueAtTime(isJust ? 990 : 520, t + 0.16);
      g1.gain.setValueAtTime(0.32, t);
      g1.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o1.connect(g1); g1.connect(this.ctx.destination);
      o1.start(t); o1.stop(t + 0.24);

      const o2 = this.ctx.createOscillator();
      const g2 = this.ctx.createGain();
      o2.type = "sine";
      o2.frequency.setValueAtTime(140, t);
      o2.frequency.exponentialRampToValueAtTime(46, t + 0.18);
      g2.gain.setValueAtTime(0.45, t);
      g2.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      o2.connect(g2); g2.connect(this.ctx.destination);
      o2.start(t); o2.stop(t + 0.22);
    },

    playPlayerHit() {
      if (!this.sfxEnabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(180, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.24);
      g.gain.setValueAtTime(0.38, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      osc.connect(g); g.connect(this.ctx.destination);
      osc.start(t); osc.stop(t + 0.28);
    },

    playMinionLaunch() {
      if (!this.sfxEnabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator(); const g = this.ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.25);
      g.gain.setValueAtTime(0.6, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      o.connect(g); g.connect(this.ctx.destination); o.start(t); o.stop(t + 0.32);
      const w = this.ctx.createOscillator(); const wg = this.ctx.createGain();
      w.type = "triangle"; w.frequency.setValueAtTime(300, t + 0.05); w.frequency.exponentialRampToValueAtTime(2400, t + 0.9);
      wg.gain.setValueAtTime(0.0001, t + 0.05); wg.gain.exponentialRampToValueAtTime(0.16, t + 0.2); wg.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
      w.connect(wg); wg.connect(this.ctx.destination); w.start(t + 0.05); w.stop(t + 1.15);
      const k = this.ctx.createOscillator(); const kg = this.ctx.createGain();
      k.type = "sine"; k.frequency.setValueAtTime(2100, t + 1.05); k.frequency.exponentialRampToValueAtTime(3200, t + 1.2);
      kg.gain.setValueAtTime(0.0001, t + 1.05); kg.gain.exponentialRampToValueAtTime(0.12, t + 1.08); kg.gain.exponentialRampToValueAtTime(0.001, t + 1.3);
      k.connect(kg); kg.connect(this.ctx.destination); k.start(t + 1.05); k.stop(t + 1.32);
    },

    playMinionImpact() {
      if (!this.sfxEnabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator(); const g = this.ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(28, t + 0.45);
      g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      o.connect(g); g.connect(this.ctx.destination); o.start(t); o.stop(t + 0.52);
      const len = Math.floor(this.ctx.sampleRate * 0.3);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
      const n = this.ctx.createBufferSource(); n.buffer = buf;
      const ng = this.ctx.createGain(); ng.gain.setValueAtTime(0.5, t);
      n.connect(ng); ng.connect(this.ctx.destination); n.start(t);
    },

    playWarning() {
      if (!this.sfxEnabled || !this.ctx) return;
      const t = this.ctx.currentTime;
      [0, 0.13].forEach((off, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(idx === 0 ? 587 : 880, t + off);
        g.gain.setValueAtTime(0.08, t + off);
        g.gain.exponentialRampToValueAtTime(0.001, t + off + 0.1);
        osc.connect(g); g.connect(this.ctx.destination);
        osc.start(t + off); osc.stop(t + off + 0.11);
      });
    },

    startBgm() {
      this.stopBgm();
      if (!this.bgmEnabled || !this.ctx) return;
      const bass = [110, 110, 130.8, 146.8, 110, 110, 164.8, 146.8];
      const lead = [440, 0, 523.25, 587.3, 659.25, 0, 587.3, 523.25, 440, 0, 392, 440, 523.25, 587.3, 659.25, 0];
      this.bgmStep = 0;
      this.bgmTimer = setInterval(() => {
        if (!this.bgmEnabled || !this.ctx || state.mode !== "battle") return;
        const t = this.ctx.currentTime;
        const s = this.bgmStep++;
        const bFreq = bass[s % bass.length];
        const bo = this.ctx.createOscillator();
        const bg = this.ctx.createGain();
        bo.type = "triangle";
        bo.frequency.setValueAtTime(bFreq, t);
        bg.gain.setValueAtTime(0.055, t);
        bg.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        bo.connect(bg); bg.connect(this.ctx.destination);
        bo.start(t); bo.stop(t + 0.17);

        const lFreq = lead[s % lead.length];
        if (lFreq > 0) {
          const lo = this.ctx.createOscillator();
          const lg = this.ctx.createGain();
          lo.type = "sine";
          lo.frequency.setValueAtTime(lFreq, t);
          lg.gain.setValueAtTime(0.032, t);
          lg.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
          lo.connect(lg); lg.connect(this.ctx.destination);
          lo.start(t); lo.stop(t + 0.16);
        }
      }, 175);
    },

    stopBgm() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }
  };

  // ---------- WebGL Belly-Mesh Renderer (with Canvas 2D Fallback) ----------
  const renderer = {
    gl: null,
    ctx2d: null,
    prog: null,
    textures: {},
    meshPosBuf: null,
    meshUvBuf: null,
    meshIdxBuf: null,
    meshIdxCount: 0,
    quadPosBuf: null,
    quadUvBuf: null,
    loc: {},

    init() {
      const gl = glCanvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: true });
      if (!gl) {
        this.ctx2d = glCanvas.getContext("2d");
        return;
      }
      this.gl = gl;

      const vsSrc = `
        attribute vec2 aPos;
        attribute vec2 aUv;
        uniform vec2 uOffset;
        uniform vec2 uScale;
        uniform float uUseBelly;
        uniform vec4 uJiggle;    // x=jx, y=jy, z=squash, w=swell
        uniform vec4 uRipple;    // x=hitU, y=hitV, z=amp, w=phase
        varying vec2 vUv;

        void main() {
          vec2 pos = aPos;
          if (uUseBelly > 0.5) {
            // Calibrated Belly-Only Soft-Feathered Mask (matches belly_mask_debug.png)
            float dx = (aUv.x - 0.50) / 0.345;
            float dy = (aUv.y - 0.555) / 0.168;
            float r2 = dx * dx + dy * dy;
            float m = clamp(1.0 - r2, 0.0, 1.0);
            m = m * m * (3.0 - 2.0 * m);
            float waistCut = clamp((aUv.y - 0.385) / 0.035, 0.0, 1.0);
            float w = m * waistCut;

            // Volume-preserving squash & stretch + vertical/horizontal pudding bounce
            vec2 rel = aUv - vec2(0.50, 0.555);
            float sx = 1.0 + uJiggle.z * 0.18 + uJiggle.w * 0.14;
            float sy = 1.0 - uJiggle.z * 0.15 + uJiggle.w * 0.12;
            vec2 deformed = rel * vec2(sx, sy) - rel;

            // Radial ripple from exact punch point
            vec2 rvec = aUv - uRipple.xy;
            float dist = length(rvec) + 0.0001;
            float wave = sin(dist * 26.0 - uRipple.w * 18.0) * exp(-dist * 5.2) * uRipple.z;
            vec2 ripOff = (rvec / dist) * wave * 0.042;

            // Apply ONLY to belly (pos is in clip space -1..1, y flipped)
            vec2 uvDelta = vec2(uJiggle.x, uJiggle.y) * 0.075 + deformed + ripOff;
            pos.x += uvDelta.x * 2.0 * w;
            pos.y -= uvDelta.y * 2.0 * w;
          }
          pos = pos * uScale + uOffset;
          gl_Position = vec4(pos, 0.0, 1.0);
          vUv = aUv;
        }
      `;

      const fsSrc = `
        precision mediump float;
        uniform sampler2D uTex;
        uniform float uFlash;
        varying vec2 vUv;
        void main() {
          vec4 c = texture2D(uTex, vUv);
          if (c.a < 0.01) discard;
          c.rgb = mix(c.rgb, vec3(1.0, 0.92, 0.96), uFlash * 0.35);
          gl_FragColor = c;
        }
      `;

      const compile = (type, src) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        return sh;
      };
      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
      gl.linkProgram(prog);
      gl.useProgram(prog);
      this.prog = prog;

      this.loc = {
        aPos: gl.getAttribLocation(prog, "aPos"),
        aUv: gl.getAttribLocation(prog, "aUv"),
        uOffset: gl.getUniformLocation(prog, "uOffset"),
        uScale: gl.getUniformLocation(prog, "uScale"),
        uUseBelly: gl.getUniformLocation(prog, "uUseBelly"),
        uJiggle: gl.getUniformLocation(prog, "uJiggle"),
        uRipple: gl.getUniformLocation(prog, "uRipple"),
        uTex: gl.getUniformLocation(prog, "uTex"),
        uFlash: gl.getUniformLocation(prog, "uFlash"),
      };

      // Build 36x52 triangle mesh for boss
      const cols = 36, rows = 52;
      const positions = [], uvs = [], indices = [];
      for (let r = 0; r <= rows; r++) {
        const v = r / rows;
        const y = 1.0 - v * 2.0;
        for (let c = 0; c <= cols; c++) {
          const u = c / cols;
          const x = u * 2.0 - 1.0;
          positions.push(x, y);
          uvs.push(u, v);
        }
      }
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i0 = r * (cols + 1) + c;
          const i1 = i0 + 1;
          const i2 = i0 + (cols + 1);
          const i3 = i2 + 1;
          indices.push(i0, i2, i1, i1, i2, i3);
        }
      }
      this.meshPosBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.meshPosBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);

      this.meshUvBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.meshUvBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.STATIC_DRAW);

      this.meshIdxBuf = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.meshIdxBuf);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
      this.meshIdxCount = indices.length;

      // Simple quad for bg, face, player
      this.quadPosBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quadPosBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,1, -1,-1, 1,1, 1,-1]), gl.STATIC_DRAW);

      this.quadUvBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quadUvBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0,0, 0,1, 1,0, 1,1]), gl.STATIC_DRAW);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    },

    uploadTexture(key, img) {
      if (!this.gl) return;
      const gl = this.gl;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, key.startsWith("face_") ? gl.NEAREST : gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      this.textures[key] = tex;
    },

    drawQuad(key, offX, offY, scaleX, scaleY, flash = 0) {
      const gl = this.gl;
      if (!gl || !this.textures[key]) return;
      gl.bindTexture(gl.TEXTURE_2D, this.textures[key]);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quadPosBuf);
      gl.enableVertexAttribArray(this.loc.aPos);
      gl.vertexAttribPointer(this.loc.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quadUvBuf);
      gl.enableVertexAttribArray(this.loc.aUv);
      gl.vertexAttribPointer(this.loc.aUv, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(this.loc.uOffset, offX, offY);
      gl.uniform2f(this.loc.uScale, scaleX, scaleY);
      gl.uniform1f(this.loc.uUseBelly, 0.0);
      gl.uniform1f(this.loc.uFlash, flash);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },

    drawBossMesh(key, offX, offY, scaleX, scaleY, jx, jy, jsq, swell, hitU, hitV, ripAmp, ripPhase, flash) {
      const gl = this.gl;
      if (!gl || !this.textures[key]) return;
      gl.bindTexture(gl.TEXTURE_2D, this.textures[key]);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.meshPosBuf);
      gl.enableVertexAttribArray(this.loc.aPos);
      gl.vertexAttribPointer(this.loc.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.meshUvBuf);
      gl.enableVertexAttribArray(this.loc.aUv);
      gl.vertexAttribPointer(this.loc.aUv, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.meshIdxBuf);
      gl.uniform2f(this.loc.uOffset, offX, offY);
      gl.uniform2f(this.loc.uScale, scaleX, scaleY);
      gl.uniform1f(this.loc.uUseBelly, 1.0);
      gl.uniform4f(this.loc.uJiggle, jx, jy, jsq, swell);
      gl.uniform4f(this.loc.uRipple, hitU, hitV, ripAmp, ripPhase);
      gl.uniform1f(this.loc.uFlash, flash);
      gl.drawElements(gl.TRIANGLES, this.meshIdxCount, gl.UNSIGNED_SHORT, 0);
    }
  };

  // ---------- Game State ----------
  const state = {
    mode: "title", // title | battle | victory | gameover
    time: 0,
    battleStartTime: 0,
    bossHp: BOSS_MAX_HP,
    bossPhase: 1,
    playerHp: PLAYER_MAX_HP,
    sp: 0,
    combo: 0,
    maxCombo: 0,
    comboTimer: 0,
    selfSlaps: 0,
    guardsOk: 0,

    // Boss pose & expression
    bossPose: "boss_title",
    bossPoseTimer: 0,
    bossFlash: 0,
    faceExpr: "normal",
    faceTimer: 0,
    blinkTimer: 3.0,
    isBlinking: false,

    // Belly-only damped spring-mass physics
    jx: 0, jvx: 0,
    jy: 0, jvy: 0,
    jsq: 0, jvsq: 0,
    swell: 0,
    hitU: 0.5, hitV: 0.56,
    ripAmp: 0, ripPhase: 0,
    bodyRecoilY: 0,

    // Player animation
    playerPose: "idle", // idle | right | left | guard | dodge_right | dodge_left
    playerPoseTimer: 0,
    playerOffsetX: 0,
    playerOffsetY: 0,
    nextHand: "right",
    punchCooldown: 0,
    guardActiveTimer: 0,
    guardCooldown: 0,
    dodgeDir: 0, // -1 left, +1 right
    dodgeTimer: 0,

    // Boss Attack State Machine
    attackCooldown: 3.2,
    attack: null, // { type: "slap_left"|"slap_right"|"thrust", t: 0, windup: 1.05, resolved: false }
    counterTimer: 0,
    specialRushHits: 0,
    specialRushTimer: 0,

    // Screen FX
    shake: 0,
    redFlash: 0,
    goldFlash: 0,
    koFlash: 0,
    koTime: 0,
    particles: [],
    rings: [],
    popups: [],
  };

  let subtitleTimer = 0;
  function showSubtitle(text, dur = 2.6) {
    // v5: no in-battle subtitles; voices play as audio only
  }

  // ---------- Viewport & Coordinate Mapping ----------
  let viewW = 390, viewH = 844, dpr = 1;
  // Stage fit box in CSS px (cover horizontally, anchor nicely so full woman + player are framed!)
  let stageRect = { x: 0, y: 0, w: 390, h: 844 };

  function resize() {
    const r = stageWrap.getBoundingClientRect();
    viewW = Math.max(1, r.width);
    viewH = Math.max(1, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    glCanvas.width = Math.round(viewW * dpr);
    glCanvas.height = Math.round(viewH * dpr);
    fxCanvas.width = Math.round(viewW * dpr);
    fxCanvas.height = Math.round(viewH * dpr);
    if (renderer.gl) renderer.gl.viewport(0, 0, glCanvas.width, glCanvas.height);

    layoutStage();
  }
  // Place the character stage so the woman's head (incl. hair, breathing & upward recoil)
  // always sits at least ~14px below the live bottom of the top HUD, on any viewport height.
  const HEAD_TOP_V = 0.0235;      // top of her hair in sprite space (all 9 poses >= ~0.025)
  const UP_MOTION_V = 0.042;      // max upward breathing + hit recoil
  const REST_GAP = 16;            // v12: resting head gap below HUD in battle (px)
  const UP_BATTLE_V = 0.0225;     // v12: breathing 0.0075 + capped recoil 0.015
  let battleLayout = false;
  function layoutStage() {
    const stageAspect = STAGE_W / STAGE_H;
    const wrapTop = stageWrap.getBoundingClientRect().top;
    let topLimit = 10;
    let bottomLimit = viewH;
    const hudVisible = !hudTop.classList.contains("hidden");
    const ctlVisible = !controlsDock.classList.contains("hidden");
    battleLayout = hudVisible && ctlVisible;
    if (hudVisible) {
      const hb = hudTop.getBoundingClientRect().bottom - wrapTop;
      if (hb > 0) topLimit = hb + 14;
    }
    if (ctlVisible) {
      const ct = controlsDock.getBoundingClientRect().top - wrapTop;
      if (ct > 0 && ct < viewH) bottomLimit = ct + 10;
    }
    if (!hudVisible) {
      topLimit = Math.max(8, viewH * 0.01);
      bottomLimit = viewH;
    }
    const anchorV = HEAD_TOP_V - UP_MOTION_V;
    const avail = Math.max(120, bottomLimit - topLimit);
    let dh = avail / (1.0 - anchorV);
    let dw = dh * stageAspect;
    const maxW = viewW * (hudVisible ? 1.08 : 1.0);
    if (dw > maxW) { dw = maxW; dh = dw / stageAspect; }
    if (hudVisible) {
      // v11: in battle, fill the side background margins up to ~97% of the screen width
      // (skirt edges stay inside the screen), keeping the head clear of the top HUD.
      const targetW = viewW * 0.97;
      if (dw < targetW) { dw = targetW; dh = dw / stageAspect; }
      if (dw > viewW) { dw = viewW; dh = dw / stageAspect; }
    }
    if (hudVisible && ctlVisible) {
      // v12: lift the whole stage so the resting head sits ~16px below the HUD bottom.
      // Upward breathing + recoil is capped at UP_BATTLE_V, so the highest head stays >= ~3px below the HUD.
      const ct = controlsDock.getBoundingClientRect().top - wrapTop;
      const hb = topLimit - 14;
      stageRect.w = dw;
      stageRect.h = dh;
      stageRect.x = (viewW - dw) * 0.5;
      stageRect.y = hb + REST_GAP - HEAD_TOP_V * dh;
      window.__layout = { hudBottom: hb, ctlTop: ct, headTop: stageRect.y + HEAD_TOP_V * dh, headTopMaxUp: stageRect.y + (HEAD_TOP_V - UP_BATTLE_V) * dh, stageBottom: stageRect.y + dh, stageRect: Object.assign({}, stageRect) };
      return;
    }
    stageRect.w = dw;
    stageRect.h = dh;
    stageRect.x = (viewW - dw) * 0.5;
    stageRect.y = topLimit - anchorV * dh;
    window.__layout = { topLimit, bottomLimit, headTop: stageRect.y + HEAD_TOP_V * dh, headTopRecoiled: stageRect.y + anchorV * dh, stageRect: Object.assign({}, stageRect) };
  }
  window.addEventListener("resize", resize);
  window.addEventListener("orientationchange", () => setTimeout(resize, 250));
  if (window.visualViewport) window.visualViewport.addEventListener("resize", resize);


  function stageToClipScale() {
    const sx = stageRect.w / viewW;
    const sy = stageRect.h / viewH;
    const cx = ((stageRect.x + stageRect.w * 0.5) / viewW) * 2 - 1;
    const cy = 1 - ((stageRect.y + stageRect.h * 0.5) / viewH) * 2;
    return { sx, sy, cx, cy };
  }
  function bgCoverScale() {
    const stageAspect = STAGE_W / STAGE_H;
    const viewAspect = viewW / viewH;
    if (viewAspect < stageAspect) {
      return { sx: (viewH * stageAspect) / viewW, sy: 1.0 };
    }
    return { sx: 1.0, sy: (viewW / stageAspect) / viewH };
  }

  function clientToStageUV(clientX, clientY) {
    const r = stageWrap.getBoundingClientRect();
    const x = clientX - r.left;
    const y = clientY - r.top;
    return {
      u: (x - stageRect.x) / stageRect.w,
      v: (y - stageRect.y) / stageRect.h,
      sx: x,
      sy: y,
    };
  }

  function stageUVToCanvas(u, v) {
    return {
      x: stageRect.x + u * stageRect.w,
      y: stageRect.y + v * stageRect.h,
    };
  }

  // ---------- Belly Impulse & FX Helpers ----------
  function addBellyImpulse(u, v, power = 1.0, dirX = 0) {
    state.hitU = Math.max(0.24, Math.min(0.76, u));
    state.hitV = Math.max(0.42, Math.min(0.69, v));
    state.jvy += (12.5 + Math.random() * 3.5) * power;
    state.jvx += (dirX * 8.5 + (Math.random() - 0.5) * 4.5) * power;
    state.jvsq += 15.0 * power;
    state.ripAmp = Math.min(1.6, state.ripAmp + 0.85 * power);
    state.ripPhase = 0;
    state.bodyRecoilY = Math.min(battleLayout ? 0.015 : 0.032, state.bodyRecoilY + 0.012 * power);
  }

  function spawnHitFX(u, v, dmg, isCrit = false, label = null) {
    const p = stageUVToCanvas(u, v);
    state.rings.push({ x: p.x, y: p.y, r: 10, maxR: isCrit ? 95 : 62, life: 1.0, color: isCrit ? "#ff2a3c" : "#ffd166" });
    const count = isCrit ? 16 : 9;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = (isCrit ? 190 : 125) + Math.random() * 110;
      state.particles.push({
        x: p.x, y: p.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        size: (isCrit ? 6 : 4) + Math.random() * 4,
        life: 1.0,
        color: isCrit ? (i % 2 ? "#ffe066" : "#ff4d8d") : (i % 2 ? "#ffffff" : "#ffb3d1"),
      });
    }
    state.popups.push({
      x: p.x + (Math.random() - 0.5) * 30,
      y: p.y - 16,
      vy: -78,
      text: label ? `${label} -${dmg}` : `-${dmg}`,
      color: isCrit ? "#ffe066" : "#ffffff",
      scale: isCrit ? 1.38 : 1.0,
      life: 1.0,
    });
  }

  function spawnTextPopup(u, v, text, color = "#72efdd", scale = 1.25) {
    const p = stageUVToCanvas(u, v);
    state.popups.push({ x: p.x, y: p.y, vy: -52, text, color, scale, life: 1.2 });
  }

  // ---------- HUD Updates ----------
  function updateHUD() {
    if (typeof minionActive === "function" && minionActive() && state.minion.phase !== "bossintro") {
      const m = state.minion;
      const mPct = Math.max(0, (m.hp / m.maxHp) * 100);
      bossHpFill.style.width = mPct + "%";
      bossHpTrail.style.width = mPct + "%";
      bossHpText.textContent = Math.ceil(m.hp) + " / " + m.maxHp;
      const pPct0 = Math.max(0, (state.playerHp / PLAYER_MAX_HP) * 100);
      playerHpFill.style.width = pPct0 + "%";
      playerHpText.textContent = Math.ceil(state.playerHp) + " / " + PLAYER_MAX_HP;
      playerHpWrap.classList.toggle("low", state.playerHp <= 45);
      const spPct0 = Math.min(100, Math.floor(state.sp));
      spFill.style.width = spPct0 + "%";
      spText.textContent = spPct0 + "%";
      btnSpecial.classList.toggle("hidden", state.mode !== "battle" || spPct0 < 100 || state.specialRushHits > 0);
      return;
    }
    const bPct = Math.max(0, (state.bossHp / BOSS_MAX_HP) * 100);
    bossHpFill.style.width = bPct + "%";
    bossHpTrail.style.width = bPct + "%";
    bossHpText.textContent = `${Math.ceil(state.bossHp)} / ${BOSS_MAX_HP}`;

    const pPct = Math.max(0, (state.playerHp / PLAYER_MAX_HP) * 100);
    playerHpFill.style.width = pPct + "%";
    playerHpText.textContent = `${Math.ceil(state.playerHp)} / ${PLAYER_MAX_HP}`;
    playerHpWrap.classList.toggle("low", state.playerHp <= 45);

    const spPct = Math.min(100, Math.floor(state.sp));
    spFill.style.width = spPct + "%";
    spText.textContent = spPct + "%";
    btnSpecial.classList.toggle("hidden", state.mode !== "battle" || spPct < 100 || state.specialRushHits > 0);

  }

  // ---------- Player Actions ----------
  function doPunch(u = 0.5, v = 0.55, isSpecial = false) {
    if (state.mode !== "battle") return;
    if (minionActive()) { punchMinion(u, v, isSpecial); return; }
    if (!isSpecial && state.punchCooldown > 0) return;
    if (!isSpecial && state.dodgeTimer > 0.12) return;

    state.punchCooldown = 0.085;
    const hand = state.nextHand;
    state.nextHand = hand === "right" ? "left" : "right";

    const isCounter = state.counterTimer > 0;
    const isCrit = isSpecial || isCounter || Math.random() < 0.16;
    const baseDmg = isSpecial ? 32 : (20 + Math.floor(Math.random() * 7));
    const dmg = Math.round(baseDmg * (isCounter ? 2.0 : isCrit ? 1.5 : 1.0));

    state.bossHp = Math.max(0, state.bossHp - dmg);
    state.combo++;
    if (state.combo > state.maxCombo) state.maxCombo = state.combo;
    state.comboTimer = 2.1;
    if (!isSpecial) state.sp = Math.min(100, state.sp + (isCrit ? 6.5 : 4.2));

    // Only swap boss pose to official hit frame if boss is NOT mid-windup or self-slap
    if (!state.attack) {
      state.bossPose = hand === "right" ? "boss_hit_right" : "boss_hit_left";
      state.bossPoseTimer = 0.165;
    }
    state.bossFlash = isCrit ? 1.0 : 0.65;
    state.faceExpr = isCrit ? "heavy_hit" : "hit";
    state.faceTimer = 0.36;

    state.playerPose = hand;
    state.playerPoseTimer = 0.165;
    state.playerOffsetX = hand === "right" ? 10 : -10;
    state.playerOffsetY = -14;

    const dirX = hand === "right" ? -1 : 1;
    addBellyImpulse(u, v, isCrit ? 1.35 : 0.92, dirX);
    state.shake = Math.max(state.shake, isCrit ? 9 : 4.5);
    audio.playBellyPunch(isCrit);
    spawnHitFX(u, v, dmg, isCrit, isCounter ? "COUNTER!" : isCrit ? "CRIT!" : null);

    // Voice reaction (smart throttle so it feels lively, never spammy!)
    if (!state.attack) {
      if (isSpecial && state.specialRushHits === 12) {
        audio.playVoice("heavy_" + (1 + Math.floor(Math.random() * 4)), 3);
      } else if (isCrit && Math.random() < 0.55) {
        audio.playVoice("heavy_" + (1 + Math.floor(Math.random() * 4)), 2);
      } else if (Math.random() < 0.32) {
        audio.playVoice("hit_" + (1 + Math.floor(Math.random() * 5)), 1);
      }
    }

    checkPhaseAndVictory();
    updateHUD();
  }

  function doDodge(dir) {
    // dir: -1 = left, +1 = right
    if (state.mode !== "battle") return;
    if (state.dodgeTimer > 0.18) return;

    state.dodgeDir = dir;
    state.dodgeTimer = 0.42;
    state.playerPose = dir > 0 ? "dodge_right" : "dodge_left";
    state.playerPoseTimer = 0.42;
    state.playerOffsetX = dir * 135;
    audio.playDodge();

    // Check if player timed dodge against an Overhead Slap!
    const atk = state.attack;
    if (atk && !atk.resolved && (atk.type === "slap_left" || atk.type === "slap_right")) {
      const neededDir = atk.type === "slap_left" ? 1 : -1; // Left arm raised -> dodge RIGHT!
      const remain = atk.windup - atk.t;
      if (dir === neededDir && remain <= 0.56) {
        // SUCCESSFUL TIMED DODGE -> OFFICIAL SELF-SLAP BELLY DAMAGE!!
        atk.resolved = true;
        clearWarningUI();
        state.selfSlaps++;
        state.sp = Math.min(100, state.sp + 24);
        state.playerHp = Math.min(PLAYER_MAX_HP, state.playerHp + 10);
        state.counterTimer = 2.6;

        // Boss slams her OWN giant belly!
        const selfDmg = 320 + (state.bossPhase - 1) * 60;
        state.bossHp = Math.max(0, state.bossHp - selfDmg);
        // v14: 振りかぶった側と同じ側の手で自爆ビンタ。
        // アヤは画像名と画面側が一致（self_slap_left＝画面左の手）。ミサは自爆画像名が画面側と逆なので従来どおり入れ替える。
        const sameSide = currentStage === 2 || currentStage === 3; // v17: カオリも画像名＝画面側
        state.bossPose = (atk.type === "slap_left") === sameSide ? "boss_self_slap_left" : "boss_self_slap_right";
        state.bossPoseTimer = 0.85;
        state.playerPose = dir > 0 ? "dodge_right" : "dodge_left";
        state.playerPoseTimer = 0.85;
        state.playerOffsetX = 0; // Official dodge sprite is already positioned at the dodged X!
        state.bossFlash = 1.0;
        state.goldFlash = 0.85;
        state.shake = 16;

        addBellyImpulse(0.50, 0.59, 2.2, -dir * 1.1);
        audio.playSelfSlap();
        spawnHitFX(0.50, 0.57, selfDmg, true, "自爆ビンタ！");
        spawnTextPopup(0.50, 0.40, "JUST DODGE! COUNTER!", "#ffe066", 1.35);

        const vKey = "self_slap_" + (1 + Math.floor(Math.random() * 3));
        audio.playVoice(vKey, 4);

        state.attack = null;
        state.attackCooldown = getNextAttackDelay() + 1.0;
        checkPhaseAndVictory();
        updateHUD();
      }
    }
  }

  function doGuard() {
    if (state.mode !== "battle") return;
    if (state.guardCooldown > 0) return;

    // Crisp active guard window (0.48s) with short cooldown so player must time it!
    state.guardActiveTimer = 0.48;
    state.guardCooldown = 0.72;
    state.playerPose = "guard";
    state.playerPoseTimer = 0.48;
    state.playerOffsetX = 0;
    btnGuard.classList.add("guard-active");
    setTimeout(() => btnGuard.classList.remove("guard-active"), 420);

    // Check if player timed guard during Belly Thrust!
    const atk = state.attack;
    if (atk && !atk.resolved && atk.type === "thrust") {
      const remain = atk.windup - atk.t;
      if (remain <= 0.55) {
        resolveBellyThrustGuard(remain <= 0.24);
      }
    }
  }

  function resolveBellyThrustGuard(isJust) {
    const atk = state.attack;
    if (!atk || atk.resolved) return;
    atk.resolved = true;
    clearWarningUI();

    state.guardsOk++;
    if (isJust) state.playerHp = Math.min(PLAYER_MAX_HP, state.playerHp + 10);
    const chipDmg = isJust ? 4 : 8;
    state.playerHp = Math.max(1, state.playerHp - chipDmg);
    state.sp = Math.min(100, state.sp + (isJust ? 22 : 12));

    // Switch cleanly to official Belly Thrust + Two-Hand Guard composition!
    state.bossPose = "boss_thrust";
    state.bossPoseTimer = 0.75;
    state.playerPose = "guard";
    state.playerPoseTimer = 0.75;
    state.playerOffsetX = 0;
    state.goldFlash = isJust ? 0.6 : 0.3;
    state.shake = isJust ? 10 : 12;

    addBellyImpulse(0.50, 0.62, 1.55, 0);
    audio.playGuard(isJust);
    spawnTextPopup(0.50, 0.52, isJust ? "JUST GUARD! -4" : "GUARD! -8", isJust ? "#ffe066" : "#72efdd", 1.3);
    audio.playVoice(Math.random() < 0.5 ? "guard_ok_1" : "guard_ok_2", 3);

    state.attack = null;
    state.attackCooldown = getNextAttackDelay();
    updateHUD();
  }

  function doSpecialRush() {
    if (state.mode !== "battle" || state.sp < 100 || state.specialRushHits > 0) return;
    state.sp = 0;
    state.specialRushHits = 14;
    state.specialRushTimer = 0;
    state.goldFlash = 0.9;
    spawnTextPopup(0.50, 0.42, "🔥 必殺！超連打ラッシュ！", "#ffe066", 1.35);
    updateHUD();
  }

  // ---------- Boss AI & Phase Progression ----------
  function getNextAttackDelay() {
    const sp = stageCfg().speed;
    if (state.bossPhase === 1) return (2.8 + Math.random() * 1.4) * sp;
    if (state.bossPhase === 2) return (2.1 + Math.random() * 1.1) * sp;
    return (1.65 + Math.random() * 0.85) * sp;
  }

  function startBossAttack() {
    // Choose between Overhead Slap Left, Overhead Slap Right, and Belly Thrust!
    const roll = Math.random();
    let type;
    if (roll < 0.36) type = "slap_left";
    else if (roll < 0.72) type = "slap_right";
    else type = "thrust";

    const baseWu = state.bossPhase === 1 ? 1.18 : state.bossPhase === 2 ? 1.02 : 0.90;
    state.attack = { type, t: 0, windup: baseWu, resolved: false };
    audio.playWarning();

    btnDodgeL.classList.remove("highlight");
    btnDodgeR.classList.remove("highlight");
    btnGuard.classList.remove("highlight");

    if (type === "slap_left") {
      state.bossPose = "boss_slap_wu_left";
      state.bossPoseTimer = baseWu + 0.1;
      btnDodgeR.classList.add("highlight");
      audio.playVoice("slap_wu_" + (1 + Math.floor(Math.random() * 3)), 3);
    } else if (type === "slap_right") {
      state.bossPose = "boss_slap_wu_right";
      state.bossPoseTimer = baseWu + 0.1;
      btnDodgeL.classList.add("highlight");
      audio.playVoice("slap_wu_" + (1 + Math.floor(Math.random() * 3)), 3);
    } else {
      state.bossPose = "boss_battle";
      state.faceExpr = "windup";
      state.faceTimer = baseWu + 0.2;
      btnGuard.classList.add("highlight");
      audio.playVoice(Math.random() < 0.5 ? "thrust_wu_1" : "thrust_wu_2", 3);
    }
  }

  function clearWarningUI() {
    btnDodgeL.classList.remove("highlight");
    btnDodgeR.classList.remove("highlight");
    btnGuard.classList.remove("highlight");
  }

  function damagePlayer(amount, label) {
    state.playerHp = Math.max(0, state.playerHp - amount);
    state.combo = 0;
    state.redFlash = 0.85;
    state.shake = 16;
    audio.playPlayerHit();
    spawnTextPopup(0.50, 0.72, `${label} -${amount}`, "#ff4d6d", 1.35);
    audio.playVoice(Math.random() < 0.5 ? "player_hit_1" : "player_hit_2", 3);

    if (state.playerHp <= 0) {
      endBattle(false);
    }
    updateHUD();
  }

  function checkPhaseAndVictory() {
    if (state.bossHp <= 0) {
      endBattle(true);
      return;
    }
    const ratio = state.bossHp / BOSS_MAX_HP;
    if (state.bossPhase === 1 && ratio <= 0.60) {
      state.bossPhase = 2;
      phaseBadge.textContent = "PHASE 2 本気";
      phaseBadge.className = "phase-badge p2";
      state.bossPose = "boss_title";
      state.bossPoseTimer = 0.9;
      state.goldFlash = 0.7;
      spawnTextPopup(0.50, 0.36, "🔥 PHASE 2 メタボリオン本気！", "#ff85b3", 1.35);
      audio.playVoice("phase2", 5);
    } else if (state.bossPhase === 2 && ratio <= 0.25) {
      state.bossPhase = 3;
      phaseBadge.textContent = "FINAL!!";
      phaseBadge.className = "phase-badge p3";
      spawnTextPopup(0.50, 0.36, "⚡ FINAL PHASE!!", "#ffe066", 1.4);
    }
  }

  function startBattle() {
    audio.unlock();
    state.mode = "battle";
    state.battleStartTime = performance.now();
    state.bossHp = BOSS_MAX_HP;
    state.bossPhase = 1;
    state.playerHp = PLAYER_MAX_HP;
    state.sp = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.selfSlaps = 0;
    state.guardsOk = 0;
    state.bossPose = "boss_battle";
    state.bossPoseTimer = 0;
    state.playerPose = "idle";
    state.playerPoseTimer = 0;
    state.playerOffsetX = 0;
    state.playerOffsetY = 0;
    state.faceExpr = "normal";
    state.attack = null;
    state.attackCooldown = 2.6 * stageCfg().speed;
    state.counterTimer = 0;
    state.specialRushHits = 0;
    state.particles = [];
    state.rings = [];
    state.popups = [];

    phaseBadge.textContent = "PHASE 1";
    phaseBadge.className = "phase-badge";
    clearWarningUI();

    overlayTitle.classList.add("hidden");
    overlayEnd.classList.add("hidden");
    overlayEnd.classList.remove("victory");
    hudTop.classList.remove("hidden");
    controlsDock.classList.remove("hidden");
    resize();
    updateHUD();

    audio.startBgm();
    startMinionWave();
  }

  function endBattle(victory) {
    state.mode = victory ? "victory" : "gameover";
    state.attack = null;
    state.specialRushHits = 0;
    clearWarningUI();
    audio.stopBgm();
    controlsDock.classList.add("hidden");
    btnSpecial.classList.add("hidden");

    const elapsed = ((performance.now() - state.battleStartTime) / 1000).toFixed(1);
    statTime.textContent = elapsed + "s";
    statCombo.textContent = String(state.maxCombo);
    statDodge.textContent = String(state.selfSlaps);
    statGuard.textContent = String(state.guardsOk);

    overlayEnd.classList.toggle("victory", victory);
    if (victory) {
      state.bossPose = "boss_battle";
      state.faceExpr = "dizzy";
      state.koFlash = 1.0;
      state.koTime = 0;
      hudTop.classList.add("hidden");
      const sc = stageCfg();
      endKicker.textContent = sc.clearKicker;
      endTitle.textContent = sc.clearTitle;
      endSub.textContent = sc.clearSub;
      if (btnNextStage) {
        const nx = currentStage + 1;
        const hasNext = !!STAGES[nx];
        btnNextStage.classList.toggle("hidden", !hasNext);
        if (hasNext) {
          nextStageTarget = nx;
          btnNextStage.textContent = `▶ STAGE ${nx}：幹部・${STAGES[nx].name}へ進む！`;
          btnNextStage.dataset.next = String(nx);
        }
      }
      audio.playVoice("victory_1", 6);
    } else {
      state.bossPose = "boss_title";
      state.faceExpr = "windup";
      endKicker.textContent = "DEFEATED...";
      endTitle.textContent = "敗北…！";
      endSub.textContent = "メタボリオン幹部・" + stageCfg().name + "のビンタと下っ腹に押し潰されてしまった…！";
      if (btnNextStage) btnNextStage.classList.add("hidden");
      audio.playVoice("gameover_1", 6);
    }
    setTimeout(() => overlayEnd.classList.remove("hidden"), victory ? 1200 : 900);
  }

  // ---------- Main Update Loop ----------
  function update(dt) {
    state.time += dt;
    audio.updateLipSync();
    if (state.mode === "victory") {
      state.koTime += dt;
      state.koFlash = Math.max(0, state.koFlash - dt * 2.2);
    }

    // Subtitle timer

    // Damped spring-mass belly physics (puni/boing!)
    const kY = 190, cY = 8.8;
    const kX = 155, cX = 8.2;
    const kS = 210, cS = 9.4;
    state.jvy += (-kY * state.jy - cY * state.jvy) * dt;
    state.jy += state.jvy * dt;
    state.jvx += (-kX * state.jx - cX * state.jvx) * dt;
    state.jx += state.jvx * dt;
    state.jvsq += (-kS * state.jsq - cS * state.jvsq) * dt;
    state.jsq += state.jvsq * dt;

    // Gentle idle breathing sway on belly
    const idleSway = Math.sin(state.time * 1.35) * 0.03;
    state.jy += (idleSway - state.jy) * dt * 1.4;

    // Ripple decay
    if (state.ripAmp > 0.002) {
      state.ripPhase += dt;
      state.ripAmp *= Math.exp(-dt * 4.2);
    } else {
      state.ripAmp = 0;
    }

    // Body recoil & flashes
    state.bodyRecoilY *= Math.exp(-dt * 12);
    state.bossFlash = Math.max(0, state.bossFlash - dt * 4.5);
    state.redFlash = Math.max(0, state.redFlash - dt * 3.0);
    state.goldFlash = Math.max(0, state.goldFlash - dt * 3.2);
    state.shake *= Math.exp(-dt * 13);

    // Blinking
    state.blinkTimer -= dt;
    if (state.blinkTimer <= 0) {
      state.isBlinking = !state.isBlinking;
      state.blinkTimer = state.isBlinking ? 0.13 : (2.6 + Math.random() * 2.4);
    }

    if (state.mode !== "battle") return;
    if (minionActive()) { updateMinion(dt); return; }

    // Timers
    if (state.punchCooldown > 0) state.punchCooldown -= dt;
    if (state.guardActiveTimer > 0) state.guardActiveTimer -= dt;
    if (state.guardCooldown > 0) state.guardCooldown -= dt;
    if (state.dodgeTimer > 0) state.dodgeTimer -= dt;
    if (state.counterTimer > 0) {
      state.counterTimer -= dt;
      if (state.counterTimer <= 0) updateHUD();
    }
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) {
        state.combo = 0;
        updateHUD();
      }
    }

    // Pose return timers
    if (state.bossPoseTimer > 0) {
      state.bossPoseTimer -= dt;
      if (state.bossPoseTimer <= 0 && !state.attack) {
        state.bossPose = "boss_battle";
      }
    }
    if (state.playerPoseTimer > 0) {
      state.playerPoseTimer -= dt;
      if (state.playerPoseTimer <= 0) {
        state.playerPose = "idle";
      }
    }
    state.playerOffsetX *= Math.exp(-dt * 10);
    state.playerOffsetY *= Math.exp(-dt * 14);

    if (state.faceTimer > 0) {
      state.faceTimer -= dt;
      if (state.faceTimer <= 0) state.faceExpr = "normal";
    }

    // Special Rush auto-punches
    if (state.specialRushHits > 0) {
      state.specialRushTimer -= dt;
      if (state.specialRushTimer <= 0) {
        state.specialRushHits--;
        state.specialRushTimer = 0.095;
        const ru = 0.38 + Math.random() * 0.24;
        const rv = 0.50 + Math.random() * 0.12;
        doPunch(ru, rv, true);
      }
    }

    // Boss Attack State Machine
    if (state.attack) {
      const atk = state.attack;
      atk.t += dt;
      if (atk.type === "thrust") {
        // Belly swells dramatically during thrust telegraph!
        const p = Math.min(1, atk.t / atk.windup);
        state.swell = Math.sin(p * Math.PI * 0.85) * 1.15;
      } else {
        state.swell *= Math.exp(-dt * 8);
      }

      if (atk.t >= atk.windup && !atk.resolved) {
        if (atk.type === "thrust") {
          if (state.guardActiveTimer > 0) {
            resolveBellyThrustGuard(false);
          } else {
            atk.resolved = true;
            clearWarningUI();
            state.bossPose = "boss_thrust";
            state.bossPoseTimer = 0.55;
            state.swell = 0;
            addBellyImpulse(0.50, 0.60, 1.4, 0);
            damagePlayer(Math.round(28 * stageCfg().dmg), "下っ腹直撃！");
            state.attack = null;
            state.attackCooldown = getNextAttackDelay();
          }
        } else {
          // Overhead slap landed (player failed to dodge in time or dodged wrong side!)
          atk.resolved = true;
          clearWarningUI();
          state.bossPose = "boss_battle";
          damagePlayer(Math.round(22 * stageCfg().dmg), "ビンタ直撃！");
          state.attack = null;
          state.attackCooldown = getNextAttackDelay();
        }
      }
    } else {
      state.swell *= Math.exp(-dt * 8);
      if (state.specialRushHits === 0) {
        state.attackCooldown -= dt;
        if (state.attackCooldown <= 0) startBossAttack();
      }
    }

    // Update particles, rings, popups
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 420 * dt;
      p.life -= dt * 2.4;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.rings.length - 1; i >= 0; i--) {
      const r = state.rings[i];
      r.r += (r.maxR - r.r) * Math.min(1, dt * 14);
      r.life -= dt * 3.1;
      if (r.life <= 0) state.rings.splice(i, 1);
    }
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.y += pop.vy * dt;
      pop.vy *= Math.exp(-dt * 3.5);
      pop.life -= dt * 1.45;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }
  }

  // ---------- Render Loop ----------
  function koCoverRect() {
    const imgAspect = STAGE_W / STAGE_H;
    const viewAspect = viewW / viewH;
    let dw, dh;
    if (viewAspect < imgAspect) { dh = viewH; dw = dh * imgAspect; }
    else { dw = viewW; dh = dw / imgAspect; }
    return { x: (viewW - dw) * 0.5, y: (viewH - dh) * 0.22, w: dw, h: dh };
  }

  function drawKoTremble2D(ctx, R) {
    const img = images[koKey()];
    if (!img) return;
    const t = state.koTime;
    const cu = 0.50, cv = 0.535, ru = 0.40, rv = 0.135;
    const cxp = R.x + cu * R.w, cyp = R.y + cv * R.h;
    const rx = ru * R.w, ry = rv * R.h;
    const sy = 1 + Math.sin(t * 15.0) * 0.010 * Math.exp(-t * 0.12) + Math.sin(t * 6.5) * 0.004;
    const sx = 1 + Math.sin(t * 15.0 + 1.2) * 0.006;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cxp, cyp, rx * 0.9, ry * 0.9, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(cxp, cyp);
    ctx.scale(sx, sy);
    ctx.translate(-cxp, -cyp);
    ctx.drawImage(img, R.x, R.y, R.w, R.h);
    ctx.restore();
  }

  function renderKoScene() {
    const img = images[koKey()];
    const R = koCoverRect();
    const gl = renderer.gl;
    if (gl) {
      gl.clearColor(0.08, 0.1, 0.14, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const sx = R.w / viewW, sy = R.h / viewH;
      const cx = ((R.x + R.w * 0.5) / viewW) * 2 - 1;
      const cy = 1 - ((R.y + R.h * 0.5) / viewH) * 2;
      renderer.drawQuad(koKey(), cx, cy, sx, sy, 0);
    } else if (renderer.ctx2d && img) {
      const ctx = renderer.ctx2d;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, viewW, viewH);
      ctx.drawImage(img, R.x, R.y, R.w, R.h);
      ctx.restore();
    }
    fxCtx.save();
    fxCtx.scale(dpr, dpr);
    fxCtx.clearRect(0, 0, viewW, viewH);
    drawKoTremble2D(fxCtx, R);
    if (state.koFlash > 0.01) {
      fxCtx.fillStyle = "rgba(255, 255, 255, " + Math.min(1, state.koFlash) + ")";
      fxCtx.fillRect(0, 0, viewW, viewH);
    }
    fxCtx.restore();
    window.__koRect = R;
  }

  function render() {
    if (state.mode === "victory" && images[koKey()]) {
      renderKoScene();
      return;
    }
    if (state.mode === "battle" && minionActive()) {
      renderMinionScene();
      return;
    }
    const gl = renderer.gl;
    const { sx, sy, cx, cy } = stageToClipScale();
    const bgS = bgCoverScale();
    const shakeX = (Math.random() - 0.5) * state.shake * 2;
    const shakeY = (Math.random() - 0.5) * state.shake * 2;
    const shClipX = (shakeX / viewW) * 2;
    const shClipY = -(shakeY / viewH) * 2;

    // Gentle whole-body breathing motion (independent of static bg!)
    const breathY = Math.sin(state.time * 1.15) * 0.0075;
    const swayX = Math.sin(state.time * 0.7) * 0.0022;
    const bossOffX = cx + shClipX + swayX * sx * 2;
    const bossOffY = cy + shClipY + (breathY + state.bodyRecoilY) * sy * 2;

    if (gl) {
      gl.clearColor(0.06, 0.08, 0.12, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);

      // 1. Static Studio Background (100% viewport cover, NEVER warps or stretches!)
      renderer.drawQuad("bg", shClipX * 0.3, shClipY * 0.3, bgS.sx, bgS.sy, 0);

      // 2. Boss Mesh (belly-only jiggle physics!)
      renderer.drawBossMesh(
        state.bossPose,
        bossOffX, bossOffY,
        sx, sy,
        state.jx, state.jy, state.jsq, state.swell,
        state.hitU, state.hitV, state.ripAmp, state.ripPhase,
        state.bossFlash
      );

      // 2b. Rigid slapping-arm overlay for self-slap poses (no belly mesh distortion, moves only with the body)
      const armKey = state.bossPose + "_arm";
      if ((state.bossPose === "boss_self_slap_left" || state.bossPose === "boss_self_slap_right") && renderer.textures[armKey]) {
        renderer.drawQuad(armKey, bossOffX, bossOffY, sx, sy, state.bossFlash);
      }

      // 3. Seamless Pixel-Matched Face Expression Overlay (on boss_battle & boss_title)
      if ((state.bossPose === "boss_battle" || state.bossPose === "boss_title") && faceMeta && currentStage === 1) {
        let fKey = "face_normal";
        if (state.mode === "victory" || (state.mode === "battle" && state.bossHp / BOSS_MAX_HP <= 0.25 && state.faceExpr === "normal")) {
          fKey = "face_dizzy";
        } else if (state.faceExpr !== "normal") {
          fKey = "face_" + state.faceExpr;
        } else if (audio.mouthOpen) {
          fKey = "face_talk";
        } else if (state.isBlinking) {
          fKey = "face_blink";
        }

        const fxCenterU = (faceMeta.x + faceMeta.w * 0.5) / STAGE_W;
        const fyCenterV = (faceMeta.y + faceMeta.h * 0.5) / STAGE_H;
        const fScaleX = (faceMeta.w / STAGE_W) * sx;
        const fScaleY = (faceMeta.h / STAGE_H) * sy;
        const fOffX = bossOffX + (fxCenterU * 2 - 1) * sx;
        const fOffY = bossOffY + (1 - fyCenterV * 2) * sy;
        renderer.drawQuad(fKey, fOffX, fOffY, fScaleX, fScaleY, state.bossFlash);
      }

      // 4. Foreground Player Sprite (hidden on title screen so clean belly-hold pose shines!)
      if (state.mode !== "title" && playerMeta) {
        const pKey = state.playerPose;
        const pm = playerMeta[pKey] || playerMeta.idle;
        const texKey = "player_" + pKey;
        const bobY = pKey === "idle" ? Math.sin(state.time * 4.2) * 5 : 0;
        const pxCenterU = (pm.x + pm.w * 0.5 + state.playerOffsetX) / STAGE_W;
        const pyCenterV = (pm.y + pm.h * 0.5 + state.playerOffsetY + bobY) / STAGE_H;
        const pScaleX = (pm.w / STAGE_W) * sx;
        const pScaleY = (pm.h / STAGE_H) * sy;
        const pOffX = cx + shClipX + (pxCenterU * 2 - 1) * sx;
        const pOffY = cy + shClipY + (1 - pyCenterV * 2) * sy;
        renderer.drawQuad(texKey, pOffX, pOffY, pScaleX, pScaleY, 0);
      }
    } else if (renderer.ctx2d) {
      // Canvas 2D fallback
      const ctx = renderer.ctx2d;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, viewW, viewH);
      if (images.bg) ctx.drawImage(images.bg, stageRect.x, stageRect.y, stageRect.w, stageRect.h);
      const bImg = images[state.bossPose];
      if (bImg) ctx.drawImage(bImg, stageRect.x, stageRect.y - (breathY + state.bodyRecoilY) * stageRect.h, stageRect.w, stageRect.h);
      const aImg = images[state.bossPose + "_arm"];
      if (bImg && aImg && (state.bossPose === "boss_self_slap_left" || state.bossPose === "boss_self_slap_right")) ctx.drawImage(aImg, stageRect.x, stageRect.y - (breathY + state.bodyRecoilY) * stageRect.h, stageRect.w, stageRect.h);
      ctx.restore();
    }

    // ---------- 2D FX Overlay (Rings, Sparks, Timing Ring, Damage Popups) ----------
    fxCtx.save();
    fxCtx.scale(dpr, dpr);
    fxCtx.clearRect(0, 0, viewW, viewH);

    // Attack Telegraph Visuals on Canvas
    if (state.mode === "battle" && state.attack && !state.attack.resolved) {
      const atk = state.attack;
      const prog = Math.min(1, atk.t / atk.windup);
      const remain = atk.windup - atk.t;

      if (atk.type === "thrust") {
        // Shrinking Golden/Magenta Guard Timing Ring centered on her giant belly!
        const c = stageUVToCanvas(0.50, 0.58);
        const outerR = 135 * (1 - prog * 0.65);
        const targetR = 52;
        const inWindow = remain <= 0.55;

        fxCtx.beginPath();
        fxCtx.arc(c.x, c.y, targetR, 0, Math.PI * 2);
        fxCtx.strokeStyle = inWindow ? "rgba(114, 239, 221, 0.95)" : "rgba(255, 255, 255, 0.45)";
        fxCtx.lineWidth = inWindow ? 6 : 3;
        fxCtx.stroke();

        fxCtx.beginPath();
        fxCtx.arc(c.x, c.y, outerR, 0, Math.PI * 2);
        fxCtx.strokeStyle = inWindow ? "#ffe066" : "#ff4d8d";
        fxCtx.lineWidth = 7;
        fxCtx.stroke();
      } else {
        // Directional Slap Danger Arrow + Timing Ring!
        const fromLeft = atk.type === "slap_left";
        const c = stageUVToCanvas(fromLeft ? 0.30 : 0.70, 0.42);
        const ringR = 88 * (1 - prog * 0.62);
        const inWindow = remain <= 0.56;
        fxCtx.beginPath();
        fxCtx.arc(c.x, c.y, ringR, 0, Math.PI * 2);
        fxCtx.strokeStyle = inWindow ? "#ffe066" : "rgba(255, 60, 95, 0.85)";
        fxCtx.lineWidth = 6;
        fxCtx.stroke();
      }
    }

    // Impact rings
    for (const r of state.rings) {
      fxCtx.beginPath();
      fxCtx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      fxCtx.strokeStyle = r.color;
      fxCtx.globalAlpha = Math.max(0, r.life);
      fxCtx.lineWidth = 4 * r.life;
      fxCtx.stroke();
    }
    fxCtx.globalAlpha = 1;

    // Hit spark particles
    for (const p of state.particles) {
      fxCtx.globalAlpha = Math.max(0, p.life);
      fxCtx.fillStyle = p.color;
      fxCtx.beginPath();
      fxCtx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      fxCtx.fill();
    }
    fxCtx.globalAlpha = 1;

    // v5: floating text popups removed (text-free battle view)
    if (false) {
    fxCtx.textAlign = "center";
    fxCtx.textBaseline = "middle";
    for (const pop of state.popups) {
      fxCtx.save();
      fxCtx.globalAlpha = Math.min(1, pop.life * 1.4);
      const fontSize = Math.round(22 * pop.scale);
      fxCtx.font = `900 ${fontSize}px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif`;
      fxCtx.lineWidth = 5;
      fxCtx.strokeStyle = "rgba(15, 10, 22, 0.92)";
      fxCtx.strokeText(pop.text, pop.x, pop.y);
      fxCtx.fillStyle = pop.color;
      fxCtx.fillText(pop.text, pop.x, pop.y);
      fxCtx.restore();
    }
    }

    // v12: tall screens — if the stage ends above the bottom buttons, continue the lowest skirt /
    // player rows straight down behind the buttons so no cut-off edge shows.
    if (battleLayout && state.mode !== "victory") {
      const sb = stageRect.y + stageRect.h;
      const ct = controlsDock.getBoundingClientRect().top - stageWrap.getBoundingClientRect().top;
      if (sb < ct + 8) {
        const srcY = sb - 22;
        const dstBottom = Math.min(viewH, ct + 18);
        fxCtx.drawImage(glCanvas, 0, Math.round(srcY * dpr), glCanvas.width, Math.max(1, Math.round(dpr)), 0, srcY, viewW, dstBottom - srcY);
      }
    }

    // Villainous menace aura (Phase 2+: dark crimson/violet vignette pulsing slowly)
    if (state.mode === "battle" && state.bossPhase >= 2) {
      const pulse = 0.5 + 0.5 * Math.sin(state.time * (state.bossPhase >= 3 ? 3.2 : 1.8));
      const vg = fxCtx.createRadialGradient(viewW / 2, viewH * 0.45, Math.min(viewW, viewH) * 0.32, viewW / 2, viewH * 0.45, Math.max(viewW, viewH) * 0.78);
      const a1 = (state.bossPhase >= 3 ? 0.42 : 0.30) + 0.12 * pulse;
      vg.addColorStop(0, "rgba(60, 0, 30, 0)");
      vg.addColorStop(0.7, "rgba(90, 0, 40, " + (a1 * 0.45).toFixed(3) + ")");
      vg.addColorStop(1, "rgba(40, 0, 70, " + a1.toFixed(3) + ")");
      fxCtx.fillStyle = vg;
      fxCtx.fillRect(0, 0, viewW, viewH);
    }

    // Screen flashes (damage red / counter gold)
    if (state.redFlash > 0.01) {
      fxCtx.fillStyle = `rgba(255, 25, 65, ${state.redFlash * 0.42})`;
      fxCtx.fillRect(0, 0, viewW, viewH);
    }
    if (state.goldFlash > 0.01) {
      fxCtx.fillStyle = `rgba(255, 225, 100, ${state.goldFlash * 0.28})`;
      fxCtx.fillRect(0, 0, viewW, viewH);
    }

    fxCtx.restore();
  }

  let lastTs = 0;
  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // ---------- Input Handlers (Tap Belly + Swipe Dodge + Buttons + Keyboard) ----------
  let touchStartX = 0, touchStartY = 0, swiped = false;

  glCanvas.addEventListener("pointerdown", (e) => {
    if (state.mode !== "battle") return;
    audio.unlock();
    touchStartX = e.clientX;
    touchStartY = e.clientY;
    swiped = false;

    const uv = clientToStageUV(e.clientX, e.clientY);
    doPunch(uv.u, uv.v, false);
  });

  glCanvas.addEventListener("pointermove", (e) => {
    if (state.mode !== "battle" || swiped || !(e.buttons & 1)) return;
    const dx = e.clientX - touchStartX;
    const dy = e.clientY - touchStartY;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      swiped = true;
      doDodge(dx > 0 ? 1 : -1);
    }
  });

  btnDodgeL.addEventListener("pointerdown", (e) => { e.stopPropagation(); audio.unlock(); doDodge(-1); });
  btnDodgeR.addEventListener("pointerdown", (e) => { e.stopPropagation(); audio.unlock(); doDodge(1); });
  btnGuard.addEventListener("pointerdown", (e) => { e.stopPropagation(); audio.unlock(); doGuard(); });
  btnSpecial.addEventListener("pointerdown", (e) => { e.stopPropagation(); audio.unlock(); doSpecialRush(); });

  // ---------- v19: メタボリオン手下女性ウェーブ（各幹部戦の前） ----------
  const MINION_COUNT = 3;
  const MINION_MAX_HP = 84;        // 数発（3〜4発）で倒せる低体力
  const MINION_WINDUP = 1.35;      // ガード不能・下っ腹プレスの溜め時間
  const MINION_LAUNCH_DUR = 1.3;
  function minionActive() { return !!(state.minion && state.minion.active); }

  function setMinionHud() {
    const tag = document.querySelector(".boss-tag");
    const m = state.minion;
    if (!tag || !m) return;
    if (m.active && m.phase !== "bossintro") tag.textContent = "STAGE " + currentStage + "｜メタボリオン手下 " + Math.min(m.idx + 1, m.total) + "/" + m.total;
    else tag.textContent = stageCfg().hudTag;
  }

  function spawnMinion(idx) {
    const m = state.minion;
    m.idx = idx;
    m.hp = MINION_MAX_HP;
    m.phase = "enter";
    m.t = 0;
    m.pose = "minion_battle";
    m.poseTimer = 0;
    m.attackTimer = 2.3 + Math.random() * 0.6;
    m.wu = 0;
    m.launchT = 0;
    m.launchDir = idx % 2 === 0 ? 1 : -1;
    m.enterDir = idx % 2 === 0 ? -1 : 1;
    state.attack = null;
    clearWarningUI();
    setMinionHud();
    updateHUD();
  }

  function startMinionWave() {
    if (audio.currentVoiceSrc) { try { audio.currentVoiceSrc.stop(); } catch (_) {} audio.currentVoiceSrc = null; }

    state.minion = { active: true, idx: 0, total: MINION_COUNT, hp: MINION_MAX_HP, maxHp: MINION_MAX_HP,
      phase: "enter", t: 0, pose: "minion_battle", poseTimer: 0, attackTimer: 2.5, wu: 0,
      launchT: 0, launchDir: 1, enterDir: -1, flash: 0, hitShake: 0, introT: 0 };
    state.bossHp = BOSS_MAX_HP;
    spawnMinion(0);
    phaseBadge.textContent = "手下襲来";
    phaseBadge.className = "phase-badge";
    window.__minion = state.minion;
  }

  function beginBossIntro() {
    const m = state.minion;
    m.phase = "bossintro";
    m.introT = 0;
    state.bossPose = "boss_battle";
    state.goldFlash = 0.9;
    state.shake = Math.max(state.shake, 8);
    clearWarningUI();
    setMinionHud();
    updateHUD();
  }

  function finishMinionWave() {
    const m = state.minion;
    m.active = false;
    m.phase = "done";
    state.bossHp = BOSS_MAX_HP;
    state.bossPhase = 1;
    state.bossPose = "boss_battle";
    state.attack = null;
    state.attackCooldown = 2.6 * stageCfg().speed;
    phaseBadge.textContent = "PHASE 1";
    phaseBadge.className = "phase-badge";
    clearWarningUI();
    setMinionHud();
    audio.playVoice(Math.random() < 0.5 ? "start_1" : "start_2", 5);
    updateHUD();
  }

  function launchMinion() {
    const m = state.minion;
    m.phase = "launch";
    m.launchT = 0;
    m.pose = "minion_hit_right"; // 気絶した顔のまま彼方へ
    m.wu = 0;
    clearWarningUI();
    state.goldFlash = 0.8;
    state.shake = Math.max(state.shake, 14);
    audio.playMinionLaunch();
    updateHUD();
  }

  function punchMinion(u, v, isSpecial) {
    const m = state.minion;
    if (!m) return;
    if (m.phase !== "fight" && m.phase !== "windup" && m.phase !== "strike") return;
    if (m.phase === "strike") return; // プレス演出中は次の行動待ち
    if (!isSpecial && state.punchCooldown > 0) return;
    state.punchCooldown = 0.085;
    const hand = state.nextHand;
    state.nextHand = hand === "right" ? "left" : "right";
    const isCrit = isSpecial || Math.random() < 0.16;
    const dmg = Math.round((isSpecial ? 30 : 22 + Math.floor(Math.random() * 6)) * (isCrit ? 1.4 : 1));
    m.hp = Math.max(0, m.hp - dmg);
    state.combo++;
    if (state.combo > state.maxCombo) state.maxCombo = state.combo;
    state.comboTimer = 2.1;
    if (!isSpecial) state.sp = Math.min(100, state.sp + (isCrit ? 6.5 : 4.2));
    state.playerPose = hand;
    state.playerPoseTimer = 0.165;
    state.playerOffsetX = hand === "right" ? 10 : -10;
    state.playerOffsetY = -14;
    m.flash = isCrit ? 1.0 : 0.7;
    m.hitShake = 1;
    state.shake = Math.max(state.shake, isCrit ? 9 : 5);
    audio.playBellyPunch(isCrit);
    spawnHitFX(u, v, dmg, isCrit, isCrit ? "CRIT!" : null);
    if (m.hp <= 0) {
      launchMinion();
      return;
    }
    m.pose = hand === "right" ? "minion_hit_right" : "minion_hit_left";
    m.poseTimer = 0.2;
    if (m.phase === "windup") {
      // 殴って怯ませるとガード不能プレスを中断できる
      m.phase = "fight";
      m.wu = 0;
      m.attackTimer = 1.5;
      clearWarningUI();
    }
    updateHUD();
  }

  function updateMinion(dt) {
    const m = state.minion;
    if (state.punchCooldown > 0) state.punchCooldown -= dt;
    if (state.guardActiveTimer > 0) state.guardActiveTimer -= dt;
    if (state.guardCooldown > 0) state.guardCooldown -= dt;
    if (state.dodgeTimer > 0) state.dodgeTimer -= dt;
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) { state.combo = 0; updateHUD(); }
    }
    if (state.playerPoseTimer > 0) {
      state.playerPoseTimer -= dt;
      if (state.playerPoseTimer <= 0) state.playerPose = "idle";
    }
    state.playerOffsetX *= Math.exp(-dt * 10);
    state.playerOffsetY *= Math.exp(-dt * 14);
    m.flash = Math.max(0, m.flash - dt * 4.5);
    m.hitShake *= Math.exp(-dt * 12);
    if (m.poseTimer > 0) {
      m.poseTimer -= dt;
      if (m.poseTimer <= 0 && m.phase !== "launch" && m.phase !== "strike") m.pose = "minion_battle";
    }

    if (state.specialRushHits > 0) {
      state.specialRushTimer -= dt;
      if (state.specialRushTimer <= 0) {
        state.specialRushHits--;
        state.specialRushTimer = 0.095;
        doPunch(0.42 + Math.random() * 0.16, 0.52 + Math.random() * 0.08, true);
      }
    }

    m.t += dt;
    if (m.phase === "enter") {
      if (m.t >= 0.55) { m.phase = "fight"; m.t = 0; }
    } else if (m.phase === "fight") {
      m.attackTimer -= dt;
      if (m.attackTimer <= 0) {
        m.phase = "windup";
        m.wu = 0;
        clearWarningUI(); // ガード不能攻撃：ガードボタンは光らせない
        audio.playWarning();
      }
    } else if (m.phase === "windup") {
      m.wu += dt;
      if (m.wu >= MINION_WINDUP) {
        // ガード不能の下っ腹プレス発動（ガードしていても防げない）
        m.phase = "strike";
        m.t = 0;
        m.pose = "minion_thrust";
        clearWarningUI();
        state.shake = 30;
        audio.playMinionImpact();
        damagePlayer(Math.round(18 * stageCfg().dmg), "ガード不能！下っ腹プレス直撃！");
      }
    } else if (m.phase === "strike") {
      if (m.t >= 0.7 && state.mode === "battle") {
        m.phase = "fight";
        m.t = 0;
        m.pose = "minion_battle";
        m.attackTimer = 2.2 + Math.random() * 0.7;
      }
    } else if (m.phase === "launch") {
      m.launchT += dt;
      if (m.launchT >= MINION_LAUNCH_DUR) {
        if (m.idx + 1 < m.total) spawnMinion(m.idx + 1);
        else beginBossIntro();
      }
    } else if (m.phase === "bossintro") {
      m.introT += dt;
      if (m.introT >= 0.9) finishMinionWave();
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.life -= dt * 2.4;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.rings.length - 1; i >= 0; i--) {
      const r = state.rings[i];
      r.r += (r.maxR - r.r) * Math.min(1, dt * 14); r.life -= dt * 3.1;
      if (r.life <= 0) state.rings.splice(i, 1);
    }
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.y += pop.vy * dt; pop.vy *= Math.exp(-dt * 3.5); pop.life -= dt * 1.45;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }
  }

  function drawPlayerOnFx() {
    if (!playerMeta) return;
    const pKey = state.playerPose;
    const pm = playerMeta[pKey] || playerMeta.idle;
    const img = images["player_" + pKey] || images.player_idle;
    if (!img) return;
    const bobY = pKey === "idle" ? Math.sin(state.time * 4.2) * 5 : 0;
    const x = stageRect.x + ((pm.x + state.playerOffsetX) / STAGE_W) * stageRect.w;
    const y = stageRect.y + ((pm.y + state.playerOffsetY + bobY) / STAGE_H) * stageRect.h;
    fxCtx.drawImage(img, x, y, (pm.w / STAGE_W) * stageRect.w, (pm.h / STAGE_H) * stageRect.h);
  }

  function drawMinionLaunch(img, m) {
    const p = Math.min(1, m.launchT / MINION_LAUNCH_DUR);
    const cx0 = stageRect.x + stageRect.w * 0.5;
    const cy0 = stageRect.y + stageRect.h * 0.5;
    const dir = m.launchDir;
    const scaleAt = (q) => Math.max(0.04, 1 - 0.94 * Math.pow(q, 0.85));
    const posAt = (q) => {
      const e = 1 - Math.pow(1 - q, 1.6);
      return {
        x: cx0 + dir * stageRect.w * 0.40 * e,
        y: cy0 - stageRect.h * 0.80 * e + stageRect.h * 0.10 * q * q,
      };
    };
    if (p < 0.18) {
      const q = p / 0.18;
      fxCtx.beginPath();
      fxCtx.arc(cx0, cy0 + stageRect.h * 0.12, 30 + 260 * q, 0, Math.PI * 2);
      fxCtx.strokeStyle = "rgba(255,255,255," + (0.9 * (1 - q)) + ")";
      fxCtx.lineWidth = 14 * (1 - q) + 2;
      fxCtx.stroke();
    }
    for (let k = 6; k >= 1; k--) {
      const q = p - k * 0.035;
      if (q <= 0) continue;
      const c = posAt(q), sc = scaleAt(q);
      fxCtx.save();
      fxCtx.globalAlpha = 0.28 * (1 - k / 7) * (1 - p * 0.5);
      fxCtx.translate(c.x, c.y);
      fxCtx.rotate(dir * q * Math.PI * 5.0);
      fxCtx.scale(sc, sc);
      fxCtx.drawImage(img, -stageRect.w / 2, -stageRect.h / 2, stageRect.w, stageRect.h);
      fxCtx.restore();
    }
    const c = posAt(p), sc = scaleAt(p);
    const ease = 1 - Math.pow(1 - p, 1.6);
    fxCtx.save();
    fxCtx.globalAlpha = p > 0.85 ? Math.max(0, (1 - p) / 0.15) : 1;
    fxCtx.translate(c.x, c.y);
    fxCtx.rotate(dir * ease * Math.PI * 5.0);
    fxCtx.scale(sc, sc);
    fxCtx.drawImage(img, -stageRect.w / 2, -stageRect.h / 2, stageRect.w, stageRect.h);
    fxCtx.restore();
    if (p > 0.82) {
      const q = (p - 0.82) / 0.18;
      const R = 46 * Math.sin(q * Math.PI);
      fxCtx.save();
      fxCtx.strokeStyle = "rgba(255,250,210," + Math.sin(q * Math.PI) + ")";
      fxCtx.lineWidth = 4;
      fxCtx.beginPath();
      fxCtx.moveTo(c.x - R, c.y); fxCtx.lineTo(c.x + R, c.y);
      fxCtx.moveTo(c.x, c.y - R); fxCtx.lineTo(c.x, c.y + R);
      fxCtx.stroke();
      fxCtx.restore();
    }
  }

  function renderMinionScene() {
    const m = state.minion;
    const gl = renderer.gl;
    const { sx, sy, cx, cy } = stageToClipScale();
    const bgS = bgCoverScale();
    const shakeX = (Math.random() - 0.5) * state.shake * 2;
    const shakeY = (Math.random() - 0.5) * state.shake * 2;
    const shClipX = (shakeX / viewW) * 2;
    const shClipY = -(shakeY / viewH) * 2;
    const breathY = Math.sin(state.time * 1.15) * 0.0075;

    let slideU = 0;
    if (m.phase === "enter") {
      const q = Math.min(1, m.t / 0.55);
      slideU = m.enterDir * (1 - q) * (1 - q) * 1.3;
    }
    const hitOff = Math.sin(state.time * 70) * 0.012 * m.hitShake;
    const launching = m.phase === "launch";
    const intro = m.phase === "bossintro";

    if (gl) {
      gl.clearColor(0.06, 0.08, 0.12, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      renderer.drawQuad("bg", shClipX * 0.3, shClipY * 0.3, bgS.sx, bgS.sy, 0);

      if (intro) {
        const q = Math.min(1, m.introT / 0.7);
        const off = (1 - q) * (1 - q) * 1.4;
        renderer.drawQuad("boss_battle", cx + shClipX + off * sx * 2, cy + shClipY + breathY * sy * 2, sx, sy, (1 - q) * 0.8);
      } else if (!launching) {
        const wuPulse = m.phase === "windup" ? Math.sin(m.wu * 40) * 0.006 * (m.wu / MINION_WINDUP) : 0;
        const strikeScale = m.phase === "strike" ? 1 + 0.05 * Math.max(0, 1 - m.t / 0.25) : 1;
        renderer.drawQuad(m.pose,
          cx + shClipX + (slideU + hitOff + wuPulse) * sx * 2,
          cy + shClipY + breathY * sy * 2,
          sx * strikeScale, sy * strikeScale, m.flash);
      }

      if (playerMeta && !launching) {
        const pKey = state.playerPose;
        const pm = playerMeta[pKey] || playerMeta.idle;
        const texKey = "player_" + pKey;
        const bobY = pKey === "idle" ? Math.sin(state.time * 4.2) * 5 : 0;
        const pxCenterU = (pm.x + pm.w * 0.5 + state.playerOffsetX) / STAGE_W;
        const pyCenterV = (pm.y + pm.h * 0.5 + state.playerOffsetY + bobY) / STAGE_H;
        renderer.drawQuad(texKey, cx + shClipX + (pxCenterU * 2 - 1) * sx, cy + shClipY + (1 - pyCenterV * 2) * sy,
          (pm.w / STAGE_W) * sx, (pm.h / STAGE_H) * sy, 0);
      }
    }

    fxCtx.save();
    fxCtx.scale(dpr, dpr);
    fxCtx.clearRect(0, 0, viewW, viewH);

    if (launching && images.minion_hit_right) {
      drawMinionLaunch(images.minion_hit_right, m);
      drawPlayerOnFx();
    }

    // ガード不能プレスの予告：赤い警告リング（文字なし・ガード誘導なし）
    if (m.phase === "windup") {
      const prog = Math.min(1, m.wu / MINION_WINDUP);
      const c = stageUVToCanvas(0.50, 0.60);
      const outerR = 150 * (1 - prog * 0.68);
      const pulse = 0.6 + 0.4 * Math.sin(m.wu * 28);
      fxCtx.beginPath();
      fxCtx.arc(c.x, c.y, 50, 0, Math.PI * 2);
      fxCtx.strokeStyle = "rgba(255, 40, 60, " + (0.55 + 0.4 * pulse) + ")";
      fxCtx.lineWidth = 5;
      fxCtx.stroke();
      fxCtx.beginPath();
      fxCtx.arc(c.x, c.y, outerR, 0, Math.PI * 2);
      fxCtx.strokeStyle = "#ff1f3d";
      fxCtx.lineWidth = 8;
      fxCtx.stroke();
      const vg = fxCtx.createRadialGradient(viewW / 2, viewH * 0.5, Math.min(viewW, viewH) * 0.35, viewW / 2, viewH * 0.5, Math.max(viewW, viewH) * 0.75);
      vg.addColorStop(0, "rgba(255,0,30,0)");
      vg.addColorStop(1, "rgba(255,0,30," + ((0.18 + 0.22 * prog) * pulse) + ")");
      fxCtx.fillStyle = vg;
      fxCtx.fillRect(0, 0, viewW, viewH);
    }
    if (m.phase === "strike" && m.t < 0.2) {
      fxCtx.fillStyle = "rgba(255,255,255," + (0.55 * (1 - m.t / 0.2)) + ")";
      fxCtx.fillRect(0, 0, viewW, viewH);
    }

    for (const r of state.rings) {
      fxCtx.beginPath();
      fxCtx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      fxCtx.strokeStyle = r.color;
      fxCtx.globalAlpha = Math.max(0, r.life);
      fxCtx.lineWidth = 4 * r.life;
      fxCtx.stroke();
    }
    fxCtx.globalAlpha = 1;
    for (const p of state.particles) {
      fxCtx.globalAlpha = Math.max(0, p.life);
      fxCtx.fillStyle = p.color;
      fxCtx.beginPath();
      fxCtx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      fxCtx.fill();
    }
    fxCtx.globalAlpha = 1;

    if (battleLayout) {
      const sb = stageRect.y + stageRect.h;
      const ct = controlsDock.getBoundingClientRect().top - stageWrap.getBoundingClientRect().top;
      if (sb < ct + 8) {
        const srcY = sb - 22;
        const dstBottom = Math.min(viewH, ct + 18);
        fxCtx.drawImage(glCanvas, 0, Math.round(srcY * dpr), glCanvas.width, Math.max(1, Math.round(dpr)), 0, srcY, viewW, dstBottom - srcY);
      }
    }
    if (state.redFlash > 0.01) {
      fxCtx.fillStyle = "rgba(255, 25, 65, " + (state.redFlash * 0.42) + ")";
      fxCtx.fillRect(0, 0, viewW, viewH);
    }
    if (state.goldFlash > 0.01) {
      fxCtx.fillStyle = "rgba(255, 225, 100, " + (state.goldFlash * 0.28) + ")";
      fxCtx.fillRect(0, 0, viewW, viewH);
    }
    fxCtx.restore();
  }

  // ---------- v13/v16: Multi-stage (STAGE 1 ミサ / STAGE 2 アヤ / STAGE 3 カオリ) ----------
  const STAGES = {
    1: {
      name: "ミサ", hp: 8000, speed: 1.0, dmg: 1.0,
      hudTag: "STAGE 1｜幹部・ミサ", titleKicker: "STAGE 1　メタボリオン幹部・ミサ",
      clearKicker: "STAGE 1 CLEAR!", clearTitle: "幹部・ミサを撃破！",
      clearSub: "メタボリオン壊滅への第一歩を切り拓いた！",
      ko: "boss_defeated", fightBtn: "ミサに挑む！", storyCount: 6,
      map: null,
    },
    2: {
      name: "アヤ", hp: 10000, speed: 0.88, dmg: 1.15,
      hudTag: "STAGE 2｜幹部・アヤ", titleKicker: "STAGE 2　メタボリオン幹部・アヤ",
      clearKicker: "STAGE 2 CLEAR!", clearTitle: "幹部・アヤを撃破！",
      clearSub: "ミサに続きアヤも打ち破った！メタボリオンのさらなる幹部が待ち受ける…！",
      ko: "aya_ko", fightBtn: "アヤに挑む！", storyCount: 4,
      map: {
        boss_title: "aya_battle", boss_battle: "aya_battle",
        boss_hit_right: "aya_hit_right", boss_hit_left: "aya_hit_left", boss_thrust: "aya_thrust",
        boss_slap_wu_left: "aya_slap_wu_left", boss_slap_wu_right: "aya_slap_wu_right",
        boss_self_slap_left: "aya_self_slap_left", boss_self_slap_right: "aya_self_slap_right",
        boss_self_slap_left_arm: "aya_self_slap_left_arm", boss_self_slap_right_arm: "aya_self_slap_right_arm",
      },
    },
    3: {
      name: "カオリ", hp: 12000, speed: 0.78, dmg: 1.3,
      hudTag: "STAGE 3｜幹部・カオリ", titleKicker: "STAGE 3　メタボリオン幹部・カオリ",
      clearKicker: "STAGE 3 CLEAR!", clearTitle: "幹部・カオリを撃破！",
      clearSub: "ミサ、アヤに続き強敵カオリまで打ち破った！メタボリオンのさらなる幹部が待ち受ける…！",
      // v17: 公式バトルアクション画像（プレイヤー消去済み）を使用。v18: 専用KO画像を使用。
      ko: "kaori_ko", fightBtn: "カオリに挑む！", storyCount: 4,
      map: {
        boss_title: "kaori_battle", boss_battle: "kaori_battle",
        boss_hit_right: "kaori_hit_right", boss_hit_left: "kaori_hit_left", boss_thrust: "kaori_thrust",
        boss_slap_wu_left: "kaori_slap_wu_left", boss_slap_wu_right: "kaori_slap_wu_right",
        boss_self_slap_left: "kaori_self_slap_left", boss_self_slap_right: "kaori_self_slap_right",
        boss_self_slap_left_arm: "kaori_self_slap_left_arm", boss_self_slap_right_arm: "kaori_self_slap_right_arm",
      },
    },
  };
  let currentStage = 1;
  const misaImages = {};
  const misaTextures = {};
  const BOSS_SLOT_KEYS = ["boss_title", "boss_battle", "boss_hit_right", "boss_hit_left", "boss_thrust",
    "boss_slap_wu_left", "boss_slap_wu_right", "boss_self_slap_left", "boss_self_slap_right",
    "boss_self_slap_left_arm", "boss_self_slap_right_arm"];
  function stageCfg() { return STAGES[currentStage] || STAGES[1]; }
  function koKey() { return stageCfg().ko; }
  function selectStage(n) {
    if (!STAGES[n]) return;
    if (!images.boss_battle) { currentStage = n; return; }
    currentStage = n;
    const sc = stageCfg();
    BOSS_MAX_HP = sc.hp;
    BOSS_SLOT_KEYS.forEach((k) => {
      if (!(k in misaImages)) { misaImages[k] = images[k]; misaTextures[k] = renderer.textures[k]; }
      const src = sc.map ? sc.map[k] : k;
      if (sc.map && !src) {
        // v16: no dedicated layer for this stage (e.g. provisional sprites) -> draw nothing extra
        images[k] = null;
        delete renderer.textures[k];
      } else if (sc.map) {
        if (images[src]) images[k] = images[src];
        if (renderer.textures[src]) renderer.textures[k] = renderer.textures[src];
      } else {
        if (misaImages[k]) images[k] = misaImages[k];
        if (misaTextures[k]) renderer.textures[k] = misaTextures[k];
      }
    });
    state.bossHp = BOSS_MAX_HP;
    const tag = document.querySelector(".boss-tag");
    if (tag) tag.textContent = sc.hudTag;
    if (state.minion) state.minion.active = false;
    const tk = document.querySelector("#overlay-title .title-kicker");
    if (tk) tk.textContent = sc.titleKicker;
    document.querySelectorAll(".stage-sel-btn").forEach((b) => b.classList.toggle("on", Number(b.dataset.stage) === n));
    document.body.dataset.stage = String(n);
    updateHUD();
    window.__stage = n;
  }

  // ---------- v8: Opening story ----------
  const overlayStory = document.getElementById("overlay-story");
  const btnQuick = document.getElementById("btn-quick");
  const btnStory = document.getElementById("btn-story");
  const btnStoryNext = document.getElementById("btn-story-next");
  const btnStorySkip = document.getElementById("btn-story-skip");
  const storySlides = Array.from(document.querySelectorAll(".story-slide"));
  const storyDots = Array.from(document.querySelectorAll(".story-dots span"));
  let storyIdx = 0;
  let storyFromTitle = true;

  let storySeq = [];
  function storySlidesFor(stage) {
    return storySlides.filter((el) => Number(el.dataset.stage || 1) === stage);
  }
  function showStorySlide(i) {
    storyIdx = i;
    const el = storySeq[i];
    const cut = el.dataset.cut;
    overlayStory.dataset.slide = cut ? cut : String(el.dataset.i);
    storySlides.forEach((s) => s.classList.toggle("active", s === el));
    storyDots.forEach((d, k) => {
      d.style.display = k < storySeq.length ? "" : "none";
      d.classList.toggle("on", k === i);
    });
    overlayStory.classList.toggle("misa-cut", !!cut);
    overlayStory.classList.toggle("aya-cut", currentStage === 2);
    overlayStory.classList.toggle("kaori-cut", currentStage === 3);
    btnStoryNext.textContent = i === storySeq.length - 1 ? (storyFromTitle ? stageCfg().fightBtn : "タイトルへ戻る") : "次へ ▶";
  }
  // v9/v13: preload story cuts so they never flash white
  [1, 2, 3, 4].forEach((n) => { ["misa", "aya", "kaori"].forEach((c) => { const im = new Image(); im.src = "assets/img/story_" + c + "_" + n + ".jpg?v=20"; if (im.decode) im.decode().catch(() => {}); }); });
  function openStory(fromTitle) {
    if (btnStart.disabled) return;
    audio.unlock();
    storyFromTitle = fromTitle;
    storySeq = storySlidesFor(currentStage);
    overlayTitle.classList.add("hidden");
    overlayEnd.classList.add("hidden");
    overlayStory.classList.remove("hidden");
    state.mode = "story";
    showStorySlide(0);
  }
  function closeStory() {
    overlayStory.classList.add("hidden");
    if (storyFromTitle) { startBattle(); return; }
    state.mode = "title";
    state.bossPose = "boss_title";
    overlayTitle.classList.remove("hidden");
  }
  function storyAdvance() {
    if (storyIdx < storySeq.length - 1) showStorySlide(storyIdx + 1);
    else closeStory();
  }
  document.querySelectorAll(".stage-sel-btn").forEach((b) => b.addEventListener("click", (e) => {
    e.stopPropagation();
    selectStage(Number(b.dataset.stage));
  }));
  let nextStageTarget = 2;
  if (btnNextStage) btnNextStage.addEventListener("click", (e) => {
    e.stopPropagation();
    selectStage(nextStageTarget);
    openStory(true);
  });

  btnStoryNext.addEventListener("click", (e) => { e.stopPropagation(); storyAdvance(); });
  btnStorySkip.addEventListener("click", (e) => { e.stopPropagation(); closeStory(); });
  overlayStory.addEventListener("click", () => storyAdvance());
  btnStory.addEventListener("click", () => openStory(true));
  btnQuick.addEventListener("click", () => startBattle());
  btnStart.addEventListener("click", () => openStory(true));
  btnRetry.addEventListener("click", () => startBattle());

  btnBgm.addEventListener("click", () => {
    audio.bgmEnabled = !audio.bgmEnabled;
    btnBgm.classList.toggle("muted", !audio.bgmEnabled);
    if (audio.bgmEnabled && state.mode === "battle") audio.startBgm();
    else audio.stopBgm();
  });

  btnSfx.addEventListener("click", () => {
    audio.sfxEnabled = !audio.sfxEnabled;
    btnSfx.classList.toggle("muted", !audio.sfxEnabled);
    btnSfx.textContent = audio.sfxEnabled ? "🔊" : "🔇";
  });

  window.addEventListener("keydown", (e) => {
    if (state.mode !== "battle") {
      if (e.code === "Space" || e.code === "Enter") {
        if (!btnStart.disabled && state.mode === "title") openStory(true);
        else if (state.mode === "story") storyAdvance();
      }
      return;
    }
    if (e.code === "ArrowLeft" || e.code === "KeyA") doDodge(-1);
    else if (e.code === "ArrowRight" || e.code === "KeyD") doDodge(1);
    else if (e.code === "ArrowDown" || e.code === "KeyS" || e.code === "Space") { e.preventDefault(); doGuard(); }
    else if (e.code === "KeyJ" || e.code === "KeyK" || e.code === "Enter") doPunch(0.45 + Math.random() * 0.1, 0.54 + Math.random() * 0.05, false);
    else if (e.code === "KeyE" || e.code === "ShiftLeft") doSpecialRush();
  });

  // ---------- Boot & Asset Loading ----------
  async function boot() {
    btnStart.disabled = true;
    btnQuick.disabled = true;
    btnStory.disabled = true;
    resize();
    renderer.init();

    const [pm, fm, vm, avm] = await Promise.all([
      fetch("assets/img/player_meta.json?v=20").then(r => r.json()),
      fetch("assets/img/face_meta.json?v=20").then(r => r.json()),
      fetch("assets/voice/voices.json?v=20").then(r => r.json()),
      fetch("assets/voice/aya/voices.json?v=20").then(r => r.json()).catch(() => null),
    ]);
    playerMeta = pm;
    faceMeta = fm;
    voiceMeta = vm;
    ayaVoiceMeta = avm;
    // v18: カオリ専用ボイス（STAGE 3）
    try { kaoriVoiceMeta = await fetch("assets/voice/kaori/voices.json?v=20").then(r => r.ok ? r.json() : null); } catch (e) { kaoriVoiceMeta = null; }

    const entries = Object.entries(IMG_LIST);
    let loaded = 0;
    await Promise.all(entries.map(([key, url]) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        images[key] = img;
        renderer.uploadTexture(key, img);
        loaded++;
        loadStatus.textContent = `素材読み込み中... (${loaded}/${entries.length})`;
        resolve();
      };
      img.onerror = () => resolve();
      img.src = url + "?v=20";
    })));

    selectStage(currentStage);
    loadStatus.textContent = "準備完了！タップして音声ONでバトル開始！";
    btnStart.disabled = false;
    btnQuick.disabled = false;
    btnStory.disabled = false;
    requestAnimationFrame(loop);
  }

  boot();
})();
