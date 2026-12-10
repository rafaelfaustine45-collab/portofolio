import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { playMcSound } from '../utils/mcAudio';

function createPixelCanvas(drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d');
  drawFn(ctx);
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function seededNoise(x, y, seed = 1) {
  const n = Math.sin(x * 12.9898 + y * 78.233 + seed * 43.12) * 43758.5453;
  return n - Math.floor(n);
}

function drawDirt(ctx, seed = 1) {
  const tones = ['#79553A', '#866043', '#6A4930', '#926A4A', '#5D3F29'];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const idx = Math.floor(seededNoise(x, y, seed) * tones.length);
      ctx.fillStyle = tones[idx];
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

function drawGrassTop(ctx) {
  const tones = ['#5B9E32', '#66AE39', '#4E8B29', '#73BC43', '#457D23'];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const idx = Math.floor(seededNoise(x, y, 7) * tones.length);
      ctx.fillStyle = tones[idx];
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

function drawGrassSide(ctx) {
  drawDirt(ctx, 3);
  const grassTones = ['#5B9E32', '#66AE39', '#4E8B29', '#73BC43'];
  for (let x = 0; x < 16; x++) {
    const drop = 3 + Math.floor(seededNoise(x, 0, 11) * 3);
    for (let y = 0; y < drop; y++) {
      const idx = Math.floor(seededNoise(x, y, 15) * grassTones.length);
      ctx.fillStyle = grassTones[idx];
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

function drawStoneBase(ctx, seed = 9) {
  const tones = ['#7B7B7B', '#6E6E6E', '#888888', '#616161', '#929292'];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const idx = Math.floor(seededNoise(x, y, seed) * tones.length);
      ctx.fillStyle = tones[idx];
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

function drawDiamondOre(ctx) {
  drawStoneBase(ctx, 21);
  const specks = [
    [3, 3], [4, 3], [3, 4],
    [11, 2], [12, 2], [12, 3],
    [7, 7], [8, 7], [8, 8], [7, 8],
    [2, 11], [3, 12],
    [11, 11], [12, 11], [12, 12],
  ];
  specks.forEach(([x, y], i) => {
    ctx.fillStyle = i % 3 === 0 ? '#A8FCF8' : '#3CE3DC';
    ctx.fillRect(x, y, 1, 1);
  });
}

function drawEmeraldBlock(ctx) {
  ctx.fillStyle = '#179A2C';
  ctx.fillRect(0, 0, 16, 16);
  ctx.fillStyle = '#55E066';
  ctx.fillRect(1, 1, 14, 14);
  ctx.fillStyle = '#24B83A';
  ctx.fillRect(2, 2, 12, 12);
  ctx.fillStyle = '#A3FFAC';
  ctx.fillRect(3, 3, 4, 4);
  ctx.fillRect(9, 4, 3, 2);
  ctx.fillStyle = '#117521';
  ctx.fillRect(3, 12, 10, 1);
  ctx.fillRect(12, 4, 1, 9);
}

function drawCraftingTop(ctx) {
  ctx.fillStyle = '#A8794A';
  ctx.fillRect(0, 0, 16, 16);
  ctx.fillStyle = '#57391E';
  ctx.fillRect(0, 0, 16, 1);
  ctx.fillRect(0, 15, 16, 1);
  ctx.fillRect(0, 0, 1, 16);
  ctx.fillRect(15, 0, 1, 16);
  for (let gy = 0; gy < 3; gy++) {
    for (let gx = 0; gx < 3; gx++) {
      ctx.fillStyle = (gx + gy) % 2 === 0 ? '#8B5D34' : '#734A26';
      ctx.fillRect(2 + gx * 4, 2 + gy * 4, 3, 3);
    }
  }
}

function drawCraftingSide(ctx) {
  ctx.fillStyle = '#A8794A';
  ctx.fillRect(0, 0, 16, 16);
  ctx.fillStyle = '#6E4725';
  ctx.fillRect(0, 0, 16, 3);
  ctx.fillRect(0, 0, 1, 16);
  ctx.fillRect(15, 0, 1, 16);
  ctx.fillRect(0, 14, 16, 2);
  ctx.fillStyle = '#C9D2D9';
  ctx.fillRect(3, 5, 4, 5);
  ctx.fillStyle = '#4A311B';
  ctx.fillRect(4, 10, 2, 3);
  ctx.fillRect(10, 5, 2, 8);
  ctx.fillStyle = '#7E878E';
  ctx.fillRect(8, 5, 5, 2);
}

const BLOCK_LABELS = [
  { id: 'grass', name: 'Grass Block', color: '#55D146', hex: 0x5bc942 },
  { id: 'crafting', name: 'Crafting Table', color: '#C68B59', hex: 0xc68b59 },
  { id: 'diamond', name: 'Diamond Ore', color: '#4BE3DC', hex: 0x4be3dc },
  { id: 'emerald', name: 'Emerald Block', color: '#41D855', hex: 0x41d855 },
];

export default function MinecraftVoxelScene({ sfxEnabled = true, onUnlock }) {
  const mountRef = useRef(null);
  const [webglReady, setWebglReady] = useState(true);
  const [activeBlock, setActiveBlock] = useState('grass');
  const activeBlockRef = useRef('grass');
  const spinBoostRef = useRef(0);
  const triggerBurstRef = useRef(null);

  useEffect(() => {
    activeBlockRef.current = activeBlock;
    spinBoostRef.current = 0.28;
  }, [activeBlock]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    let frameId = 0;
    let disposed = false;

    const textures = [];
    const geometries = [];
    const materials = [];

    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(container.clientWidth || 320, container.clientHeight || 240);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      container.innerHTML = '';
      container.appendChild(renderer.domElement);
    } catch {
      setWebglReady(false);
      return undefined;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      (container.clientWidth || 320) / (container.clientHeight || 240),
      0.1,
      100
    );
    camera.position.set(0, 1.35, 5.2);
    camera.lookAt(0, 0, 0);

    const ambient = new THREE.AmbientLight(0xffffff, 0.92);
    scene.add(ambient);

    const sun = new THREE.DirectionalLight(0xfff4d2, 1.35);
    sun.position.set(4, 7, 5);
    scene.add(sun);

    const rim = new THREE.DirectionalLight(0x7ff5f0, 0.45);
    rim.position.set(-5, 2, -4);
    scene.add(rim);

    const grassTop = createPixelCanvas(drawGrassTop);
    const grassSide = createPixelCanvas(drawGrassSide);
    const dirt = createPixelCanvas((ctx) => drawDirt(ctx, 2));
    const craftTop = createPixelCanvas(drawCraftingTop);
    const craftSide = createPixelCanvas(drawCraftingSide);
    const diamondTex = createPixelCanvas(drawDiamondOre);
    const emeraldTex = createPixelCanvas(drawEmeraldBlock);
    textures.push(grassTop, grassSide, dirt, craftTop, craftSide, diamondTex, emeraldTex);

    function makeBlockMats(sides) {
      return sides.map((tex) => {
        const mat = new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.85,
          metalness: 0.05,
        });
        materials.push(mat);
        return mat;
      });
    }

    const boxGeoLarge = new THREE.BoxGeometry(1.55, 1.55, 1.55);
    const boxGeoSmall = new THREE.BoxGeometry(0.95, 0.95, 0.95);
    const orbGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
    const debrisGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
    geometries.push(boxGeoLarge, boxGeoSmall, orbGeo, debrisGeo);

    const grassMesh = new THREE.Mesh(
      boxGeoLarge,
      makeBlockMats([grassSide, grassSide, grassTop, dirt, grassSide, grassSide])
    );

    const craftMesh = new THREE.Mesh(
      boxGeoSmall,
      makeBlockMats([craftSide, craftSide, craftTop, dirt, craftSide, craftSide])
    );

    const diamondMesh = new THREE.Mesh(
      boxGeoSmall,
      makeBlockMats([diamondTex, diamondTex, diamondTex, diamondTex, diamondTex, diamondTex])
    );

    const emeraldMesh = new THREE.Mesh(
      boxGeoSmall,
      makeBlockMats([emeraldTex, emeraldTex, emeraldTex, emeraldTex, emeraldTex, emeraldTex])
    );

    const group = new THREE.Group();
    grassMesh.position.set(0, 0.1, 0);
    craftMesh.position.set(-2.05, -0.2, -0.45);
    diamondMesh.position.set(2.05, -0.15, -0.35);
    emeraldMesh.position.set(0.05, 1.35, -1.35);
    emeraldMesh.scale.set(0.8, 0.8, 0.8);

    group.add(grassMesh, craftMesh, diamondMesh, emeraldMesh);
    scene.add(group);

    // Floating 3D XP Orbs
    const xpOrbs = [];
    const orbMatGreen = new THREE.MeshBasicMaterial({ color: 0x80ff20 });
    const orbMatGold = new THREE.MeshBasicMaterial({ color: 0xfcd036 });
    materials.push(orbMatGreen, orbMatGold);

    for (let i = 0; i < 18; i++) {
      const orb = new THREE.Mesh(orbGeo, i % 3 === 0 ? orbMatGold : orbMatGreen);
      const radius = 1.6 + seededNoise(i, 1, 5) * 2.1;
      const angle = (i / 18) * Math.PI * 2;
      const yOffset = (seededNoise(i, 2, 9) - 0.5) * 2.2;
      orb.userData = {
        radius,
        angle,
        speed: 0.25 + seededNoise(i, 3, 4) * 0.35,
        yOffset,
      };
      scene.add(orb);
      xpOrbs.push(orb);
    }

    // Debris Particles for Mine Burst
    const debrisList = [];
    function spawnDebris(blockId) {
      const blockInfo = BLOCK_LABELS.find((b) => b.id === blockId) || BLOCK_LABELS[0];
      const sourceMesh = meshMap[blockId] || grassMesh;
      const origin = new THREE.Vector3();
      sourceMesh.getWorldPosition(origin);

      const mat = new THREE.MeshStandardMaterial({
        color: blockInfo.hex,
        roughness: 0.7,
        transparent: true,
        opacity: 1,
      });
      materials.push(mat);

      for (let i = 0; i < 16; i++) {
        const piece = new THREE.Mesh(debrisGeo, mat);
        piece.position.copy(origin);
        piece.userData = {
          vx: (Math.random() - 0.5) * 0.14,
          vy: 0.06 + Math.random() * 0.12,
          vz: (Math.random() - 0.5) * 0.14,
          life: 1.0,
          mat,
        };
        scene.add(piece);
        debrisList.push(piece);
      }
    }

    triggerBurstRef.current = spawnDebris;

    const meshMap = {
      grass: grassMesh,
      crafting: craftMesh,
      diamond: diamondMesh,
      emerald: emeraldMesh,
    };

    let dragActive = false;
    let movedDuringPointer = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = 0.45;
    let targetRotX = 0.12;

    const canvasEl = renderer.domElement;
    canvasEl.style.touchAction = 'none';
    canvasEl.style.cursor = 'grab';

    const onDown = (e) => {
      dragActive = true;
      movedDuringPointer = false;
      prevX = e.clientX;
      prevY = e.clientY;
      canvasEl.style.cursor = 'grabbing';
    };

    const onMove = (e) => {
      if (!dragActive) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) movedDuringPointer = true;
      prevX = e.clientX;
      prevY = e.clientY;
      targetRotY += dx * 0.012;
      targetRotX = Math.max(-0.55, Math.min(0.65, targetRotX + dy * 0.009));
    };

    const onUp = () => {
      if (dragActive && !movedDuringPointer) {
        spawnDebris(activeBlockRef.current);
        spinBoostRef.current = 0.42;
      }
      dragActive = false;
      canvasEl.style.cursor = 'grab';
    };

    canvasEl.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const resize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 240;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const start = performance.now();
    const animate = (now) => {
      if (disposed) return;
      const t = (now - start) * 0.001;

      if (!dragActive) {
        targetRotY += 0.0045 + spinBoostRef.current;
        spinBoostRef.current *= 0.92;
      }

      group.rotation.y += (targetRotY - group.rotation.y) * 0.09;
      group.rotation.x += (targetRotX - group.rotation.x) * 0.09;

      grassMesh.position.y = 0.05 + Math.sin(t * 1.8) * 0.11;
      craftMesh.position.y = -0.2 + Math.sin(t * 1.6 + 1.2) * 0.14;
      diamondMesh.position.y = -0.15 + Math.sin(t * 1.7 + 2.4) * 0.14;
      emeraldMesh.position.y = 1.25 + Math.sin(t * 2.0 + 0.6) * 0.12;

      xpOrbs.forEach((orb, idx) => {
        const d = orb.userData;
        const a = d.angle + t * d.speed;
        orb.position.set(
          Math.cos(a) * d.radius,
          d.yOffset + Math.sin(t * 1.5 + idx) * 0.25,
          Math.sin(a) * d.radius * 0.7 - 0.5
        );
        orb.rotation.x += 0.03;
        orb.rotation.y += 0.04;
      });

      for (let i = debrisList.length - 1; i >= 0; i--) {
        const p = debrisList[i];
        const d = p.userData;
        p.position.x += d.vx;
        p.position.y += d.vy;
        p.position.z += d.vz;
        d.vy -= 0.006;
        d.life -= 0.024;
        p.rotation.x += 0.14;
        p.rotation.y += 0.14;
        p.scale.setScalar(Math.max(0.01, d.life));
        if (d.life <= 0) {
          scene.remove(p);
          debrisList.splice(i, 1);
        }
      }

      Object.entries(meshMap).forEach(([key, mesh]) => {
        const isSelected = key === activeBlockRef.current;
        const targetScale = key === 'emerald' ? (isSelected ? 1.0 : 0.78) : isSelected ? 1.12 : 0.92;
        mesh.scale.x += (targetScale - mesh.scale.x) * 0.1;
        mesh.scale.y += (targetScale - mesh.scale.y) * 0.1;
        mesh.scale.z += (targetScale - mesh.scale.z) * 0.1;
        if (isSelected) {
          mesh.rotation.y += 0.015;
        }
      });

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      ro.disconnect();
      canvasEl.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, []);

  function handleSelectBlock(id) {
    setActiveBlock(id);
    playMcSound('break', sfxEnabled);
    triggerBurstRef.current?.(id);
    onUnlock?.('voxel', 'Master Crafter!', '⛏');
  }

  return (
    <div className="mc-voxel-widget mc-gui-panel">
      <div className="mc-voxel-bar">
        <span className="mc-voxel-title">3D VOXEL WORKBENCH</span>
        <span className="mc-voxel-hint">Seret untuk putar · Klik blok untuk Mine Burst</span>
      </div>

      {webglReady ? (
        <div
          ref={mountRef}
          className="mc-voxel-canvas"
          aria-label="Adegan 3D blok Minecraft interaktif"
        />
      ) : (
        <div className="mc-css3d-fallback" aria-label="Blok 3D Minecraft">
          <div className="mc-css-cube">
            <span className="face front" />
            <span className="face back" />
            <span className="face right" />
            <span className="face left" />
            <span className="face top" />
            <span className="face bottom" />
          </div>
        </div>
      )}

      <div className="mc-voxel-tabs" role="group" aria-label="Pilih blok 3D">
        {BLOCK_LABELS.map((b) => (
          <button
            key={b.id}
            type="button"
            className={`mc-voxel-tab${activeBlock === b.id ? ' active' : ''}`}
            onClick={() => handleSelectBlock(b.id)}
          >
            <span
              className="mc-voxel-swatch"
              style={{ background: b.color }}
              aria-hidden="true"
            />
            <span>{b.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
