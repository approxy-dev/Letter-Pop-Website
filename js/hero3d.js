import * as THREE from "../assets/vendor/three.module.js";

const TILES = [
  // letter, tile colour, letter colour, x, y, z, scale, rotX, rotY, rotZ
  ["A", "#ff7a5c", "#ffffff", -1.55, 1.15, 0.35, 1.12, -0.06, 0.16, -0.05],
  ["B", "#ffc93c", "#5a3c00", 0.15, 1.78, -0.55, 0.9, 0.05, -0.2, 0.1],
  ["C", "#3bb8ff", "#ffffff", 1.9, 1.05, -0.1, 1.0, 0.04, 0.22, -0.06],
  ["a", "#7a5cff", "#ffffff", -2.1, -0.78, -0.2, 0.86, 0.02, -0.26, 0.12],
  ["b", "#2fd3a5", "#07483a", -0.35, -0.45, 0.78, 1.2, -0.05, 0.12, -0.04],
  ["c", "#ff8ed4", "#ffffff", 1.15, -1.35, 0.1, 0.92, 0.03, -0.18, 0.08],
  ["1", "#ff9d4d", "#ffffff", 2.65, -0.5, -0.95, 0.62, 0.06, 0.3, -0.1],
  ["2", "#5bc8ff", "#ffffff", 0.55, -2.12, -0.4, 0.6, 0, 0.18, 0.1],
  ["3", "#ffe08a", "#5a3c00", -2.4, 0.5, -1.15, 0.55, 0, -0.22, -0.08],
];

function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r);
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r);
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return s;
}

function letterTexture(letter, color) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = color;
  ctx.font = '800 172px "Baloo 2", "Trebuchet MS", system-ui, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(letter, size / 2, size / 2 + 10);
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function initHero(canvas) {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 9.2);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xffd9c2, 1.55));

  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(-4, 6, 7);
  scene.add(key);

  const warm = new THREE.PointLight(0xff9a6b, 22, 22);
  warm.position.set(4.5, -2.5, 4);
  scene.add(warm);

  const cool = new THREE.PointLight(0x6fc8ff, 16, 22);
  cool.position.set(-5, 1.5, 2);
  scene.add(cool);

  const group = new THREE.Group();
  scene.add(group);

  const tileGeo = new THREE.ExtrudeGeometry(roundedRect(1, 1, 0.24), {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.045,
    bevelSegments: 4,
    curveSegments: 10,
  });
  tileGeo.center();

  const faceGeo = new THREE.PlaneGeometry(0.92, 0.92);
  const tiles = [];

  for (const [letter, tileColor, letterColor, x, y, z, scale, rx, ry, rz] of TILES) {
    const holder = new THREE.Group();
    holder.position.set(x, y, z);
    holder.rotation.set(rx, ry, rz);
    holder.scale.setScalar(scale);

    const body = new THREE.Mesh(
      tileGeo,
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(tileColor),
        roughness: 0.3,
        metalness: 0.02,
        clearcoat: 1,
        clearcoatRoughness: 0.22,
      })
    );
    body.userData.tile = holder;
    holder.add(body);

    const face = new THREE.Mesh(
      faceGeo,
      new THREE.MeshBasicMaterial({
        map: letterTexture(letter, letterColor),
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      })
    );
    face.position.z = 0.175;
    holder.add(face);

    holder.userData = {
      base: new THREE.Vector3(x, y, z),
      baseRot: new THREE.Euler(rx, ry, rz),
      baseScale: scale,
      phase: Math.random() * Math.PI * 2,
      speed: 0.5 + Math.random() * 0.5,
      popStart: 0,
      letter,
    };

    group.add(holder);
    tiles.push(holder);
  }

  // Soft little bubbles drifting behind the letters
  const bubbleGeo = new THREE.SphereGeometry(1, 20, 16);
  const bubbles = [];
  for (let i = 0; i < 12; i++) {
    const b = new THREE.Mesh(
      bubbleGeo,
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.05,
        metalness: 0,
        transparent: true,
        opacity: 0.22 + Math.random() * 0.22,
        clearcoat: 1,
      })
    );
    b.position.set(
      (Math.random() - 0.5) * 4.6,
      (Math.random() - 0.5) * 4,
      -1.6 - Math.random() * 2.6
    );
    b.scale.setScalar(0.05 + Math.random() * 0.13);
    b.userData = {
      baseY: b.position.y,
      speed: 0.2 + Math.random() * 0.4,
      phase: Math.random() * Math.PI * 2,
    };
    group.add(b);
    bubbles.push(b);
  }

  const pointer = new THREE.Vector2(0, 0);
  const targetRot = new THREE.Vector2(0, 0);
  const raycaster = new THREE.Raycaster();
  const hitList = tiles.map((t) => t.children[0]);

  function layout() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();

    if (w >= 1000) {
      // Place the cloud in the right-hand column in screen space, so it never
      // collides with the headline whatever the window's height is.
      const halfW = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z * camera.aspect;
      const scale = Math.min(0.98, Math.max(0.16, (halfW * 0.62) / 5.6));
      group.scale.setScalar(scale);
      group.position.set(halfW * 0.66, 0, 0);
    } else {
      group.position.set(0, 0.3, 0);
      group.scale.setScalar(0.5);
    }
  }
  layout();

  const clock = new THREE.Clock();
  let raf = 0;
  let running = true;

  function frame() {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const t = clock.getElapsedTime();
    const now = performance.now();

    targetRot.x += (-pointer.y * 0.16 - targetRot.x) * 0.05;
    targetRot.y += (pointer.x * 0.22 - targetRot.y) * 0.05;
    group.rotation.x = targetRot.x;
    group.rotation.y = targetRot.y;

    for (const tile of tiles) {
      const d = tile.userData;
      const bob = prefersReduced ? 0 : Math.sin(t * d.speed + d.phase) * 0.085;
      tile.position.y = d.base.y + bob;
      if (!prefersReduced) {
        tile.rotation.z = d.baseRot.z + Math.sin(t * d.speed * 0.6 + d.phase) * 0.045;
        tile.rotation.x = d.baseRot.x + Math.cos(t * d.speed * 0.5 + d.phase) * 0.035;
      }

      // Pop spring when tapped
      if (d.popStart) {
        const p = (now - d.popStart) / 720;
        if (p >= 1) {
          d.popStart = 0;
          tile.scale.setScalar(d.baseScale);
        } else {
          const s = 1 + Math.sin(p * Math.PI) * 0.34 * (1 - p * 0.5);
          tile.scale.setScalar(d.baseScale * s);
          tile.rotation.y = d.baseRot.y + Math.sin(p * Math.PI * 2) * 0.3;
          tile.position.z = d.base.z + Math.sin(p * Math.PI) * 0.4;
        }
      }
    }

    for (const b of bubbles) {
      b.position.y = b.userData.baseY + Math.sin(t * b.userData.speed + b.userData.phase) * 0.28;
    }

    renderer.render(scene, camera);
  }
  frame();

  function onPointerMove(e) {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  }
  window.addEventListener("pointermove", onPointerMove, { passive: true });

  function onPointerDown(e) {
    const rect = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(hitList, false);
    if (hits.length) {
      const holder = hits[0].object.userData.tile;
      if (holder) {
        holder.userData.popStart = performance.now();
        window.dispatchEvent(new CustomEvent("letterpop", { detail: { letter: holder.userData.letter } }));
      }
    }
  }
  canvas.addEventListener("pointerdown", onPointerDown);

  let resizeTimer = 0;
  const relayout = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layout, 80);
  };
  window.addEventListener("resize", relayout);
  if ("ResizeObserver" in window) {
    new ResizeObserver(relayout).observe(canvas);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      running = false;
      cancelAnimationFrame(raf);
    } else if (!running) {
      running = true;
      clock.start();
      frame();
    }
  });

  return { group, tiles };
}
