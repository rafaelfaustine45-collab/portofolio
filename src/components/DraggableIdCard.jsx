import { useCallback, useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolioData';
import { playMcSound } from '../utils/mcAudio';

const BASE_STRAP_LENGTH = 56;

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function rubberBand(val, min, max) {
  if (val < min) return min - Math.pow(min - val, 0.72);
  if (val > max) return max + Math.pow(val - max, 0.72);
  return val;
}

export default function DraggableIdCard({ sfxEnabled = true, onUnlock }) {
  const [pos, setPos] = useState({
    x: 0,
    y: 0,
    rx: 0,
    ry: 0,
    rz: 0,
    glareX: 50,
    glareY: 30,
  });
  const [dragging, setDragging] = useState(false);

  const stateRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    rx: 0,
    ry: 0,
    rz: 0,
    dragging: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    lastTime: 0,
    rafId: 0,
  });

  const stopAnimation = useCallback(() => {
    if (stateRef.current.rafId) {
      cancelAnimationFrame(stateRef.current.rafId);
      stateRef.current.rafId = 0;
    }
  }, []);

  const startSpringReturn = useCallback(() => {
    stopAnimation();
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      Object.assign(stateRef.current, {
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        rx: 0,
        ry: 0,
        rz: 0,
      });
      setPos({ x: 0, y: 0, rx: 0, ry: 0, rz: 0, glareX: 50, glareY: 30 });
      return;
    }

    const stiffness = 0.14;
    const damping = 0.84;

    const step = () => {
      const s = stateRef.current;
      if (s.dragging) return;

      const ax = -s.x * stiffness;
      const ay = -s.y * stiffness;
      s.vx = (s.vx + ax) * damping;
      s.vy = (s.vy + ay) * damping;
      s.x += s.vx;
      s.y += s.vy;
      s.rz = clamp(s.x * 0.14 + s.vx * 0.45, -24, 24);
      s.ry = clamp(s.x * 0.16, -20, 20);
      s.rx = clamp(-s.y * 0.1, -16, 16);

      setPos((prev) => ({
        ...prev,
        x: s.x,
        y: s.y,
        rx: s.rx,
        ry: s.ry,
        rz: s.rz,
      }));

      if (
        Math.hypot(s.x, s.y) < 0.25 &&
        Math.hypot(s.vx, s.vy) < 0.25 &&
        Math.abs(s.rz) < 0.25
      ) {
        Object.assign(s, { x: 0, y: 0, vx: 0, vy: 0, rx: 0, ry: 0, rz: 0, rafId: 0 });
        setPos({ x: 0, y: 0, rx: 0, ry: 0, rz: 0, glareX: 50, glareY: 30 });
        return;
      }

      s.rafId = requestAnimationFrame(step);
    };

    stateRef.current.rafId = requestAnimationFrame(step);
  }, [stopAnimation]);

  useEffect(() => {
    return () => stopAnimation();
  }, [stopAnimation]);

  function handlePointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    stopAnimation();

    const s = stateRef.current;
    s.dragging = true;
    s.startX = e.clientX;
    s.startY = e.clientY;
    s.originX = s.x;
    s.originY = s.y;
    s.vx = 0;
    s.vy = 0;
    s.lastTime = performance.now();
    setDragging(true);
  }

  function handlePointerMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    const relY = clamp((e.clientY - rect.top) / rect.height, 0, 1);

    const s = stateRef.current;
    if (!s.dragging) {
      if (e.pointerType === 'mouse') {
        const hoverRy = (relX - 0.5) * 20;
        const hoverRx = (0.5 - relY) * 16;
        setPos((prev) => ({
          ...prev,
          rx: hoverRx,
          ry: hoverRy,
          glareX: relX * 100,
          glareY: relY * 100,
        }));
      }
      return;
    }

    const rawX = s.originX + (e.clientX - s.startX);
    const rawY = s.originY + (e.clientY - s.startY);

    const nextX = rubberBand(rawX, -135, 135);
    const nextY = rubberBand(rawY, -18, 165);

    const now = performance.now();
    const dt = Math.max(8, now - s.lastTime);
    s.vx = ((nextX - s.x) / dt) * 16;
    s.vy = ((nextY - s.y) / dt) * 16;
    s.lastTime = now;

    s.x = nextX;
    s.y = nextY;
    s.rz = clamp(nextX * 0.14 + s.vx * 0.35, -24, 24);
    s.ry = clamp(nextX * 0.16, -22, 22);
    s.rx = clamp(-nextY * 0.1, -16, 16);

    setPos({
      x: s.x,
      y: s.y,
      rx: s.rx,
      ry: s.ry,
      rz: s.rz,
      glareX: relX * 100,
      glareY: relY * 100,
    });
  }

  function handlePointerLeave() {
    if (stateRef.current.dragging) return;
    setPos((prev) => ({ ...prev, rx: 0, ry: 0, glareX: 50, glareY: 30 }));
  }

  function handlePointerUp(e) {
    const s = stateRef.current;
    if (!s.dragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const movedDist = Math.hypot(s.x, s.y);
    s.dragging = false;
    setDragging(false);
    startSpringReturn();
    if (movedDist > 18) {
      playMcSound('pop', sfxEnabled);
      onUnlock?.('idcard', 'Tactile Inspector!', '🪪');
    }
  }

  function handleKeyboardNudge(e) {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      stateRef.current.y = 52;
      stateRef.current.x = (Math.random() > 0.5 ? 1 : -1) * 32;
      stateRef.current.vx = 0;
      stateRef.current.vy = 0;
      startSpringReturn();
    }
  }

  const strapHeight = Math.max(24, BASE_STRAP_LENGTH + pos.y);
  const strapAngleDeg = -Math.atan2(pos.x, strapHeight) * (180 / Math.PI);
  const strapLength = Math.hypot(pos.x, strapHeight);
  const isAtRest = !dragging && pos.x === 0 && pos.y === 0 && pos.rx === 0 && pos.ry === 0;

  return (
    <div className="id-rig" aria-label="Kartu ID 3D Interaktif Rafael Latief Faustine">
      {/* Top Pin Anchor */}
      <div className="id-anchor" aria-hidden="true">
        <span className="id-anchor-screw" />
        <span className="id-anchor-plate">SPAWN PIN</span>
        <span className="id-anchor-screw" />
      </div>

      {/* Dynamic Stretching Lanyard Strap */}
      <div
        className="id-lanyard-wrap"
        style={{
          height: `${strapLength}px`,
          transform: `rotate(${strapAngleDeg}deg)`,
        }}
        aria-hidden="true"
      >
        <div className="id-lanyard-strap" />
        <div className="id-lanyard-clasp" />
      </div>

      {/* 3D Hanging Pullable Minecraft ID Card */}
      <div
        className={`id-card-swing${isAtRest ? ' is-idle' : ''}${
          dragging ? ' is-dragging' : ''
        }`}
        style={{
          transform: `perspective(1000px) translate3d(${pos.x}px, ${pos.y}px, 0) rotateX(${pos.rx}deg) rotateY(${pos.ry}deg) rotateZ(${pos.rz}deg)`,
        }}
        role="button"
        tabIndex={0}
        aria-label="Tarik dan lepaskan kartu ID 3D Rafael Latief Faustine"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onKeyDown={handleKeyboardNudge}
      >
        {/* 3D Extruded Card Depth Layer */}
        <div className="id-card-depth" aria-hidden="true" />

        {/* Dynamic Specular 3D Sheen */}
        <div
          className="id-card-glare"
          style={{
            background: `radial-gradient(circle at ${pos.glareX}% ${pos.glareY}%, rgba(255,255,255,0.22), transparent 62%)`,
          }}
          aria-hidden="true"
        />

        {/* Card Clip Hole */}
        <div className="id-card-hole" aria-hidden="true" />

        {/* Minecraft Grass Top Strip */}
        <div className="id-card-grass" aria-hidden="true" />

        {/* Card Header */}
        <div className="id-card-header">
          <span className="id-card-pass">MINECRAFT DEV PASS</span>
          <span className="id-card-lvl mc-enchanted">LVL 16</span>
        </div>

        {/* Portrait Photo (3D Lifted) */}
        <div className="id-card-photo-wrap">
          <img
            src={PROFILE.portrait}
            alt={PROFILE.fullName}
            id="hero-img"
            draggable={false}
          />
          <span className="id-photo-status">
            <span className="mc-pixel-dot" aria-hidden="true" />
            ONLINE
          </span>
        </div>

        {/* Card Identity Data */}
        <div className="id-card-meta">
          <div className="id-card-name">{PROFILE.fullName}</div>
          <div className="id-card-role">
            {PROFILE.eyebrowSchool} · {PROFILE.eyebrowLocation}
          </div>

          <div className="id-card-stats-row">
            <span className="id-card-chip">{PROFILE.portraitTag}</span>
          </div>

          <div className="id-card-footer">
            <div className="id-hearts" aria-hidden="true">
              <span className="id-heart" />
              <span className="id-heart" />
              <span className="id-heart" />
            </div>
            <span className="id-drag-hint">
              {dragging ? 'Lepas!' : '↕ Tarik Kartu 3D'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
