let sharedCtx = null;

function ensureAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx || sharedCtx.state === 'closed') {
    sharedCtx = new Ctx();
  }
  return sharedCtx;
}

export async function unlockAudio() {
  try {
    const ctx = ensureAudioContext();
    if (!ctx) return null;
    if (ctx.state === 'suspended') {
      // Play a silent 1-sample buffer inside the user gesture for Safari / mobile browsers
      try {
        const buffer = ctx.createBuffer(1, 1, 22050);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start(0);
      } catch {
        // Ignore silent buffer fallback error
      }
      await ctx.resume().catch(() => {});
    }
    return ctx;
  } catch {
    return null;
  }
}

function withActiveContext(callback) {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  if (ctx.state === 'running') {
    callback(ctx);
  } else {
    unlockAudio().then((resumed) => {
      if (resumed && resumed.state === 'running') {
        callback(resumed);
      }
    });
  }
}

export function playMcSound(type, enabled = true) {
  if (!enabled) return;
  try {
    withActiveContext((ctx) => {
      const now = ctx.currentTime;

      if (type === 'click') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.035);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.045);
        return;
      }

      if (type === 'pop') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(410, now);
        osc.frequency.exponentialRampToValueAtTime(840, now + 0.055);
        gain.gain.setValueAtTime(0.075, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.07);
        return;
      }

      if (type === 'break') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.exponentialRampToValueAtTime(78, now + 0.07);
        gain.gain.setValueAtTime(0.065, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.08);
        return;
      }

      if (type === 'xp') {
        [784, 1175].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + i * 0.055;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.06, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.15);
        });
      }
    });
  } catch {
    // Audio playback safely ignored if blocked
  }
}

/* ---- C418-inspired calm felt piano + warm ambient pad BGM ---- */
let bgmTimer = null;
let bgmMaster = null;
let bgmSessionId = 0;

// Warm D Major / B minor nostalgic progression reminiscent of Minecraft Calm tracks
const MC_PROGRESSIONS = [
  { bass: 146.83, pad: [220.0, 277.18, 369.99], melody: [587.33, 440.0, 369.99, 329.63] },
  { bass: 123.47, pad: [185.0, 293.66, 369.99], melody: [493.88, 369.99, 329.63, 293.66] },
  { bass: 98.0, pad: [196.0, 293.66, 369.99], melody: [440.0, 392.0, 369.99, 293.66] },
  { bass: 110.0, pad: [220.0, 277.18, 329.63], melody: [554.37, 440.0, 329.63, 277.18] },
];

function triggerFeltNote(ctx, dest, freq, startOffset, durationSec, peakGain, waveType = 'triangle') {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + startOffset;

  osc.type = waveType;
  osc.frequency.setValueAtTime(freq, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(peakGain, start + 0.045);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

  osc.connect(gain);
  gain.connect(dest);
  osc.start(start);
  osc.stop(start + durationSec + 0.05);
}

export function stopMinecraftBgm() {
  bgmSessionId += 1;
  if (bgmTimer) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }
  if (bgmMaster) {
    try {
      bgmMaster.disconnect();
    } catch {
      // Ignore already disconnected node
    }
    bgmMaster = null;
  }
}

export function startMinecraftBgm() {
  stopMinecraftBgm();
  const mySession = bgmSessionId;
  const ctx = ensureAudioContext();
  if (!ctx) return false;

  const beginLoop = (activeCtx) => {
    if (mySession !== bgmSessionId || activeCtx.state !== 'running') return;

    const filter = activeCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1080;
    filter.Q.value = 0.7;

    const master = activeCtx.createGain();
    master.gain.value = 0.78;
    filter.connect(master);
    master.connect(activeCtx.destination);
    bgmMaster = master;

    let bar = 0;
    const playBar = () => {
      if (mySession !== bgmSessionId || !bgmMaster || activeCtx.state === 'closed') return;
      if (activeCtx.state === 'suspended') {
        activeCtx.resume().catch(() => {});
        return;
      }

      const chord = MC_PROGRESSIONS[bar % MC_PROGRESSIONS.length];
      bar += 1;

      triggerFeltNote(activeCtx, filter, chord.bass, 0, 5.2, 0.14, 'sine');
      chord.pad.forEach((f, idx) => {
        triggerFeltNote(activeCtx, filter, f, 0.06 + idx * 0.08, 4.6, 0.055, 'sine');
      });

      const offsets = [0.4, 1.5, 2.7, 4.0];
      chord.melody.forEach((freq, idx) => {
        if (idx === 3 && bar % 2 === 0) return;
        triggerFeltNote(activeCtx, filter, freq, offsets[idx], 3.0, 0.145, 'triangle');
        triggerFeltNote(activeCtx, filter, freq * 2, offsets[idx] + 0.015, 1.4, 0.025, 'sine');
      });
    };

    playBar();
    bgmTimer = setInterval(playBar, 5400);
  };

  if (ctx.state === 'running') {
    beginLoop(ctx);
  } else {
    unlockAudio().then((resumed) => {
      if (resumed && resumed.state === 'running') {
        beginLoop(resumed);
      }
    });
  }
  return true;
}
