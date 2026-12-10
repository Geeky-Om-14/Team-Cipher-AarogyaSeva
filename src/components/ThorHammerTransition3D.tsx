import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface ThorHammerTransition3DProps {
  triggerKey: number;
}

/**
 * Generates a brushed Uru steel metallic albedo/roughness texture procedurally.
 */
function createUruSteelTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  ctx.fillStyle = '#757c8a';
  ctx.fillRect(0, 0, size, size);

  // Subtle forged metal brushed grain & micro-scuffs
  for (let i = 0; i < 650; i++) {
    const y = (i * 47) % size;
    const x = (i * 83) % size;
    const len = 18 + (i % 42);
    const shade = 105 + ((i * 19) % 45);
    ctx.strokeStyle = `rgba(${shade}, ${shade + 4}, ${shade + 12}, 0.22)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + ((i % 3) - 1) * 1.2);
    ctx.stroke();
  }

  // Subtle weathered edge frame border
  ctx.strokeStyle = 'rgba(215, 224, 238, 0.28)';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, size - 16, size - 16);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 420; i++) {
    const x = (i * 71) % size;
    const y = (i * 59) % size;
    const v = i % 2 === 0 ? 155 : 95;
    bctx.strokeStyle = `rgba(${v}, ${v}, ${v}, 0.35)`;
    bctx.beginPath();
    bctx.moveTo(x, y);
    bctx.lineTo(x + 22, y + 1);
    bctx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

/**
 * Generates Norse Celtic knotwork filigree texture matching Mjolnir's etched side plates.
 */
function createNorseFiligreeTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 256;
  const h = 128;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d')!;

  ctx.fillStyle = '#535966';
  ctx.fillRect(0, 0, w, h);

  // Outer etched silver bezel
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, w - 12, h - 12);

  // Interlaced Nordic knotwork loops
  ctx.strokeStyle = '#d8e0ec';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let k = 0; k < 4; k++) {
    const cx = 36 + k * 60;
    const cy = h / 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 22, 34, Math.PI / 5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(cx, cy, 22, 34, -Math.PI / 5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Center horizontal Nordic spine line
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(16, h / 2);
  ctx.lineTo(w - 16, h / 2);
  ctx.stroke();

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bctx = bumpCanvas.getContext('2d')!;
  bctx.drawImage(colorCanvas, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

/**
 * Generates dark brown leather grip texture with subtle grain.
 */
function createLeatherTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#3f2218';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 320; i++) {
    const x = (i * 41) % size;
    const y = (i * 29) % size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(84, 47, 33, 0.35)' : 'rgba(26, 13, 9, 0.35)';
    ctx.fillRect(x, y, 3, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Creates a chamfered octagonal Mjolnir hammer head geometry centered at origin.
 * Dimensions: length along X, height along Y, depth along Z.
 */
function createMjolnirHeadGeometry(): THREE.ExtrudeGeometry {
  const halfH = 0.44;
  const halfD = 0.46;
  const chamfer = 0.14;

  // Cross-section in XY (height vs depth), then extruded along X
  const shape = new THREE.Shape();
  shape.moveTo(-halfD + chamfer, -halfH);
  shape.lineTo(halfD - chamfer, -halfH);
  shape.lineTo(halfD, -halfH + chamfer);
  shape.lineTo(halfD, halfH - chamfer);
  shape.lineTo(halfD - chamfer, halfH);
  shape.lineTo(-halfD + chamfer, halfH);
  shape.lineTo(-halfD, halfH - chamfer);
  shape.lineTo(-halfD, -halfH + chamfer);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.54,
    bevelEnabled: true,
    bevelThickness: 0.13,
    bevelSize: 0.08,
    bevelSegments: 2,
    steps: 1,
  });

  // Rotate so extrusion runs along X-axis (hammer head width) and center cleanly
  geo.rotateY(Math.PI / 2);
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Writes an organic 3D electric lightning arc polyline in-place to avoid per-frame allocations.
 */
function fillArcPoints(
  out: Float32Array,
  start: THREE.Vector3,
  end: THREE.Vector3,
  seed: number,
  spread: number
): void {
  const segments = 10;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const bx = THREE.MathUtils.lerp(start.x, end.x, t);
    const by = THREE.MathUtils.lerp(start.y, end.y, t);
    const bz = THREE.MathUtils.lerp(start.z, end.z, t);
    const envelope = Math.sin(t * Math.PI);
    const jx = Math.sin(seed * 13.7 + i * 5.3) * spread * envelope;
    const jy = Math.cos(seed * 9.1 + i * 7.1) * spread * envelope;
    const jz = Math.sin(seed * 17.3 + i * 4.7) * spread * envelope;
    out[i * 3] = bx + jx;
    out[i * 3 + 1] = by + jy;
    out[i * 3 + 2] = bz + jz;
  }
}

const DURATION_MS = 920;

export function ThorHammerTransition3D({ triggerKey }: ThorHammerTransition3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  const animRef = useRef<{
    active: boolean;
    startTime: number;
    startLoop: (() => void) | null;
  }>({
    active: false,
    startTime: 0,
    startLoop: null,
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.setSize(window.innerWidth, window.innerHeight);

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.pointerEvents = 'none';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      38,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      60
    );
    camera.position.set(0, 0.1, 6.8);
    camera.lookAt(0, 0, 0);

    // Three-Point Cool Storm + Warm Edge Studio Lighting
    const hemi = new THREE.HemisphereLight(0xc7d2fe, 0x090714, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.6);
    keyLight.position.set(4, 5, 5.5);
    scene.add(keyLight);

    const stormRimLight = new THREE.DirectionalLight(0x93c5fd, 2.4);
    stormRimLight.position.set(-4.5, 2.2, -3.5);
    scene.add(stormRimLight);

    const violetFillLight = new THREE.DirectionalLight(0x8b5cf6, 1.5);
    violetFillLight.position.set(-3, -2, 4);
    scene.add(violetFillLight);

    const strikeGlow = new THREE.PointLight(0x93c5fd, 0, 9, 1.6);
    strikeGlow.position.set(0, 0, 1.4);
    scene.add(strikeGlow);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const uruTex = createUruSteelTextures(maxAniso);
    const filigreeTex = createNorseFiligreeTextures(maxAniso);
    const leatherTex = createLeatherTexture(maxAniso);

    // Materials (varied metalness & roughness across adjacent hammer components)
    const uruHeadMat = new THREE.MeshPhysicalMaterial({
      color: 0x8b92a1,
      map: uruTex.map,
      bumpMap: uruTex.bumpMap,
      bumpScale: 0.015,
      metalness: 0.92,
      roughness: 0.28,
      anisotropy: 0.72,
      clearcoat: 0.25,
      clearcoatRoughness: 0.22,
      envMapIntensity: 1.5,
    });

    const filigreeMat = new THREE.MeshStandardMaterial({
      color: 0xd8e0ee,
      map: filigreeTex.map,
      bumpMap: filigreeTex.bumpMap,
      bumpScale: 0.03,
      metalness: 0.9,
      roughness: 0.34,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      envMapIntensity: 1.4,
    });

    const silverTrimMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      metalness: 0.96,
      roughness: 0.16,
      clearcoat: 0.4,
      envMapIntensity: 1.6,
    });

    const leatherMat = new THREE.MeshStandardMaterial({
      color: 0x5c3424,
      map: leatherTex,
      metalness: 0.06,
      roughness: 0.74,
      envMapIntensity: 0.75,
    });

    // Assemble Composite 7-Part 3D Mjolnir Pivot Group
    const hammerGroup = new THREE.Group();
    scene.add(hammerGroup);

    const disposables: { dispose: () => void }[] = [
      uruTex.map,
      uruTex.bumpMap,
      filigreeTex.map,
      filigreeTex.bumpMap,
      leatherTex,
      uruHeadMat,
      filigreeMat,
      silverTrimMat,
      leatherMat,
    ];

    // Part 1: Octagonal Beveled Uru Hammer Head
    const headGeo = createMjolnirHeadGeometry();
    const headMesh = new THREE.Mesh(headGeo, uruHeadMat);
    headMesh.position.set(0, 0.52, 0);
    hammerGroup.add(headMesh);
    disposables.push(headGeo);

    // Part 2: Etched Norse Knotwork Plates on Side Faces & Upper Bevels
    const plateGeo = new THREE.PlaneGeometry(0.68, 0.32);
    const sideOffsets: { pos: [number, number, number]; rot: [number, number, number] }[] = [
      // Left & Right chamfered shoulder plaques
      { pos: [-0.62, 0.74, 0.44], rot: [-0.36, 0, 0] },
      { pos: [0.62, 0.74, 0.44], rot: [-0.36, 0, 0] },
      { pos: [-0.62, 0.74, -0.44], rot: [0.36, Math.PI, 0] },
      { pos: [0.62, 0.74, -0.44], rot: [0.36, Math.PI, 0] },
    ];
    sideOffsets.forEach((cfg) => {
      const p = new THREE.Mesh(plateGeo, filigreeMat);
      p.position.set(...cfg.pos);
      p.rotation.set(...cfg.rot);
      hammerGroup.add(p);
    });

    // End-cap face circular runes/etchings
    const endPlateGeo = new THREE.PlaneGeometry(0.66, 0.62);
    const endLeft = new THREE.Mesh(endPlateGeo, filigreeMat);
    endLeft.position.set(-0.915, 0.52, 0);
    endLeft.rotation.y = -Math.PI / 2;
    const endRight = new THREE.Mesh(endPlateGeo, filigreeMat);
    endRight.position.set(0.915, 0.52, 0);
    endRight.rotation.y = Math.PI / 2;
    hammerGroup.add(endLeft, endRight);
    disposables.push(plateGeo, endPlateGeo);

    // Top Uru center crown cap
    const topCapGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.06, 24);
    const topCapMesh = new THREE.Mesh(topCapGeo, silverTrimMat);
    topCapMesh.position.set(0, 1.07, 0);
    hammerGroup.add(topCapMesh);
    disposables.push(topCapGeo);

    // Part 3: Flared Silver Collar Neck Junction
    const collarPoints = [
      new THREE.Vector2(0.085, 0),
      new THREE.Vector2(0.15, 0.04),
      new THREE.Vector2(0.12, 0.12),
      new THREE.Vector2(0.105, 0.16),
    ];
    const collarGeo = new THREE.LatheGeometry(collarPoints, 24);
    const collarMesh = new THREE.Mesh(collarGeo, silverTrimMat);
    collarMesh.position.set(0, -0.05, 0);
    collarMesh.rotation.z = Math.PI;
    hammerGroup.add(collarMesh);
    disposables.push(collarGeo);

    // Part 4: Dark Brown Leather Handle Shaft
    const shaftLen = 1.62;
    const shaftGeo = new THREE.CylinderGeometry(0.088, 0.092, shaftLen, 20);
    const shaftMesh = new THREE.Mesh(shaftGeo, leatherMat);
    shaftMesh.position.set(0, -0.1 - shaftLen * 0.5, 0);
    hammerGroup.add(shaftMesh);
    disposables.push(shaftGeo);

    // Part 5: 7 Silver Metallic Grip Spacer Rings along the Handle
    const ringGeo = new THREE.TorusGeometry(0.094, 0.014, 10, 24);
    ringGeo.rotateX(Math.PI / 2);
    disposables.push(ringGeo);
    for (let i = 0; i < 7; i++) {
      const ringMesh = new THREE.Mesh(ringGeo, silverTrimMat);
      ringMesh.position.set(0, -0.24 - i * 0.2, 0);
      hammerGroup.add(ringMesh);
    }

    // Part 6: Engraved Silver Pommel Cap & Tongue Clasp
    const pommelGeo = new THREE.CylinderGeometry(0.112, 0.095, 0.16, 24);
    const pommelMesh = new THREE.Mesh(pommelGeo, silverTrimMat);
    pommelMesh.position.set(0, -0.1 - shaftLen - 0.05, 0);
    hammerGroup.add(pommelMesh);

    const tongueGeo = new THREE.BoxGeometry(0.085, 0.22, 0.04);
    const tongueMesh = new THREE.Mesh(tongueGeo, filigreeMat);
    tongueMesh.position.set(0, -0.1 - shaftLen + 0.03, 0.09);
    hammerGroup.add(tongueMesh);
    disposables.push(pommelGeo, tongueGeo);

    // Part 7: Looped Brown Leather Wrist Strap
    const strapCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, -1.78, 0),
        new THREE.Vector3(-0.36, -1.94, 0.14),
        new THREE.Vector3(-0.56, -2.26, 0.08),
        new THREE.Vector3(-0.3, -2.42, -0.06),
        new THREE.Vector3(0.02, -2.14, -0.04),
        new THREE.Vector3(0, -1.8, 0),
      ],
      false
    );
    const strapGeo = new THREE.TubeGeometry(strapCurve, 44, 0.026, 8, false);
    const strapMesh = new THREE.Mesh(strapGeo, leatherMat);
    hammerGroup.add(strapMesh);
    disposables.push(strapGeo);

    // Center Mjolnir's local visual balance slightly up so it spins cleanly around its core
    hammerGroup.position.set(0, 0.4, 0);

    // 3D Shockwave Ring (cool soothing ice-blue/violet)
    const shockRingGeo = new THREE.RingGeometry(0.45, 0.56, 48);
    const shockRingMat = new THREE.MeshBasicMaterial({
      color: 0xa99bff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const shockRing = new THREE.Mesh(shockRingGeo, shockRingMat);
    scene.add(shockRing);
    disposables.push(shockRingGeo, shockRingMat);

    // 4 Dynamic 3D Electric Arc Filaments
    const arcLines: THREE.Line[] = [];
    const arcMat = new THREE.LineBasicMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    disposables.push(arcMat);

    for (let i = 0; i < 4; i++) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(11 * 3), 3));
      const line = new THREE.Line(geo, arcMat);
      scene.add(line);
      arcLines.push(line);
      disposables.push(geo);
    }

    const arcOrigins = [
      [new THREE.Vector3(-0.8, 0.4, 0.2), new THREE.Vector3(0.9, -0.1, 0.3)],
      [new THREE.Vector3(0.7, 0.8, -0.2), new THREE.Vector3(-0.6, -0.5, 0.4)],
      [new THREE.Vector3(-0.3, 0.9, 0.4), new THREE.Vector3(0.3, -1.2, 0.1)],
      [new THREE.Vector3(0.8, -0.2, 0.3), new THREE.Vector3(-0.7, 0.7, -0.3)],
    ];

    const handleResize = () => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 45);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed || !animRef.current.active) return;

      const elapsedMs = performance.now() - animRef.current.startTime;
      const t = Math.min(1, elapsedMs / DURATION_MS);

      // Smooth cubic ease helpers
      const easeOutCubic = (v: number) => 1 - Math.pow(1 - v, 3);
      const easeInCubic = (v: number) => v * v * v;

      if (t < 0.38) {
        // Phase 1: Mjolnir swoops forward from deep right while spinning
        const p = easeOutCubic(t / 0.38);
        hammerGroup.position.set(
          THREE.MathUtils.lerp(4.6, 0.0, p),
          THREE.MathUtils.lerp(2.6, 0.45, p),
          THREE.MathUtils.lerp(-8.5, 0.3, p)
        );
        hammerGroup.rotation.set(
          THREE.MathUtils.lerp(-0.9, 0.18, p),
          THREE.MathUtils.lerp(-2.2, 0.42, p),
          THREE.MathUtils.lerp(-Math.PI * 2.1, -0.58, p)
        );
        const s = THREE.MathUtils.lerp(0.55, 1.05, p);
        hammerGroup.scale.setScalar(s);

        shockRingMat.opacity = 0;
        arcMat.opacity = p * 0.45;
        strikeGlow.intensity = p * 2.5;
      } else if (t < 0.58) {
        // Phase 2: Center Hero Strike Pose & Expanding Shockwave Ring + Electric Arcs
        const p = (t - 0.38) / 0.2;
        const strikeSway = Math.sin(p * Math.PI);
        hammerGroup.position.set(0, 0.45 - strikeSway * 0.1, 0.3 + strikeSway * 0.45);
        hammerGroup.rotation.set(
          0.18 + strikeSway * 0.12,
          0.42 + p * 0.35,
          -0.58 + strikeSway * 0.08
        );
        hammerGroup.scale.setScalar(1.05 + strikeSway * 0.12);

        // Expanding 3D Bifrost/Vibranium shockwave ring
        shockRing.position.set(0, 0.15, 0.1);
        const ringScale = 0.7 + p * 4.2;
        shockRing.scale.setScalar(ringScale);
        shockRingMat.opacity = (1 - p) * 0.65;

        arcMat.opacity = (1 - p * 0.4) * 0.78;
        strikeGlow.intensity = 4.5 * (1 - p * 0.3);
      } else {
        // Phase 3: Weighty upward-left spin recoil & clean exit
        const p = easeInCubic((t - 0.58) / 0.42);
        hammerGroup.position.set(
          THREE.MathUtils.lerp(0.0, -5.2, p),
          THREE.MathUtils.lerp(0.45, 2.7, p),
          THREE.MathUtils.lerp(0.3, -7.8, p)
        );
        hammerGroup.rotation.set(
          THREE.MathUtils.lerp(0.18, 1.1, p),
          THREE.MathUtils.lerp(0.77, 3.2, p),
          THREE.MathUtils.lerp(-0.58, -Math.PI * 2.4, p)
        );
        const s = THREE.MathUtils.lerp(1.05, 0.3, p);
        hammerGroup.scale.setScalar(s);

        shockRing.scale.setScalar(4.9 + p * 2.2);
        shockRingMat.opacity = Math.max(0, (1 - p * 2.4) * 0.2);
        arcMat.opacity = Math.max(0, (1 - p * 1.8) * 0.45);
        strikeGlow.intensity = Math.max(0, (1 - p * 2) * 2.0);
      }

      // Update dynamic 3D lightning filaments around current hammer pose
      if (arcMat.opacity > 0.02) {
        const seedBase = Math.floor(elapsedMs / 32);
        for (let i = 0; i < arcLines.length; i++) {
          const line = arcLines[i];
          const [a, b] = arcOrigins[i];
          const posAttr = line.geometry.getAttribute('position') as THREE.BufferAttribute;
          fillArcPoints(posAttr.array as Float32Array, a, b, seedBase + i * 3.1, 0.28);
          posAttr.needsUpdate = true;
          line.position.copy(hammerGroup.position);
          line.rotation.copy(hammerGroup.rotation);
          line.scale.copy(hammerGroup.scale);
        }
      }

      renderer.render(scene, camera);

      if (t >= 1) {
        animRef.current.active = false;
        setIsVisible(false);
        return;
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    animRef.current.startLoop = () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      animRef.current.active = true;
      animRef.current.startTime = performance.now();
      tick();
    };

    return () => {
      disposed = true;
      animRef.current.active = false;
      animRef.current.startLoop = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      disposables.forEach((d) => d.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    if (triggerKey === 0) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    setIsVisible(true);
    animRef.current.startLoop?.();
  }, [triggerKey]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-50 transition-opacity duration-150 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
