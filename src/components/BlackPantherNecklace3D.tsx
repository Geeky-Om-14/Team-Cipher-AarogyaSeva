import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/**
 * Custom faceted 3D Vibranium Talon / Claw BufferGeometry
 * Features a beveled diamond-triangle cross section with a sharp central spine
 * tapering down to a razor tip at local Y = -length.
 */
function createFacetedFangGeometry(length: number, width: number, depth: number): THREE.BufferGeometry {
  const hw = width * 0.5;
  const tipY = -length;

  // Key vertices for a sharp, 3D multi-faceted Black Panther fang
  // Base shoulder at y = 0.06, mid bevel ridge at y = -length * 0.22, tip at y = -length
  const vTopLeft = [-hw, 0.05, 0.01];
  const vTopRight = [hw, 0.05, 0.01];
  const vTopSpine = [0, 0.07, depth];
  const vTopBack = [0, 0.05, -depth * 0.45];

  const midY = -length * 0.18;
  const midW = hw * 0.78;
  const midD = depth * 0.88;
  const vMidLeft = [-midW, midY, 0.01];
  const vMidRight = [midW, midY, 0.01];
  const vMidSpine = [0, midY, midD];
  const vMidBack = [0, midY, -midD * 0.42];

  const vTip = [0, tipY, 0.02];

  const positions: number[] = [];
  const pushTri = (a: number[], b: number[], c: number[]) => {
    positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  };

  // Top cap
  pushTri(vTopLeft, vTopRight, vTopSpine);
  pushTri(vTopRight, vTopLeft, vTopBack);

  // Upper beveled facets (collar junction to mid-ridge)
  pushTri(vTopLeft, vTopSpine, vMidSpine);
  pushTri(vTopLeft, vMidSpine, vMidLeft);

  pushTri(vTopSpine, vTopRight, vMidRight);
  pushTri(vTopSpine, vMidRight, vMidSpine);

  pushTri(vTopRight, vTopBack, vMidBack);
  pushTri(vTopRight, vMidBack, vMidRight);

  pushTri(vTopBack, vTopLeft, vMidLeft);
  pushTri(vTopBack, vMidLeft, vMidBack);

  // Lower blade facets (mid-ridge tapering cleanly to razor tip)
  pushTri(vMidLeft, vMidSpine, vTip);
  pushTri(vMidSpine, vMidRight, vTip);
  pushTri(vMidRight, vMidBack, vTip);
  pushTri(vMidBack, vMidLeft, vTip);

  const rawGeo = new THREE.BufferGeometry();
  rawGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  rawGeo.computeVertexNormals();
  return rawGeo;
}

/**
 * Creates the recessed Vibranium energy inlay strip along the front spine of each fang.
 */
function createFangInlayGeometry(length: number, width: number, depth: number): THREE.BufferGeometry {
  const hw = width * 0.16;
  const positions: number[] = [
    -hw, -0.02, depth * 0.94,
    hw, -0.02, depth * 0.94,
    0, -length * 0.68, depth * 0.42,

    -hw, -0.02, depth * 0.94,
    0, -length * 0.68, depth * 0.42,
    0, -0.01, depth * 1.04,

    hw, -0.02, depth * 0.94,
    0, -0.01, depth * 1.04,
    0, -length * 0.68, depth * 0.42,
  ];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Fallback crisp SVG necklace if WebGL is unavailable.
 */
function NecklaceSvgFallback() {
  return (
    <div className="flex h-[380px] w-full items-center justify-center sm:h-[460px] lg:h-[520px]">
      <svg viewBox="0 0 420 340" className="h-full w-full max-w-[440px] omni-float" aria-hidden="true">
        <defs>
          <linearGradient id="bp-silver" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="50%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
        </defs>
        <path
          d="M 55 110 C 80 235, 340 235, 365 110"
          fill="none"
          stroke="url(#bp-silver)"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <polygon points="210,195 198,295 222,195" fill="url(#bp-silver)" />
        <polygon points="175,190 156,272 188,192" fill="url(#bp-silver)" />
        <polygon points="245,190 264,272 232,192" fill="url(#bp-silver)" />
        <polygon points="140,178 112,245 152,182" fill="url(#bp-silver)" />
        <polygon points="280,178 308,245 268,182" fill="url(#bp-silver)" />
      </svg>
    </div>
  );
}

export function BlackPantherNecklace3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Software WebGL guard per Three.js production guide
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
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
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 480;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Studio reflection environment so metallic Vibranium surfaces gleam realistically
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 0.25, 6.2);
    camera.lookAt(0, -0.1, 0);

    // Three-point + Vibranium Violet Rim Studio Lighting
    const hemi = new THREE.HemisphereLight(0xc7d2fe, 0x090714, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.8);
    keyLight.position.set(3.5, 4.5, 5.2);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x818cf8, 1.4);
    fillLight.position.set(-4.5, 1.2, 3.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xa855f7, 2.3);
    rimLight.position.set(0.5, 2.8, -4.5);
    scene.add(rimLight);

    const vibraniumUnderLight = new THREE.PointLight(0x7c6bf2, 3.2, 8, 1.8);
    vibraniumUnderLight.position.set(0, -1.6, 2.0);
    scene.add(vibraniumUnderLight);

    // Master Pivot Group for the Black Panther Necklace (ONLY the necklace)
    const necklacePivot = new THREE.Group();
    necklacePivot.position.set(0, 0.15, 0);
    // Slight proud chest angle tilt so fangs and collar curve read clearly in 3D
    necklacePivot.rotation.x = 0.22;
    scene.add(necklacePivot);

    // Reusable Materials (varied roughness & metalness across adjacent parts)
    const vibraniumSilverMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbe2ee,
      metalness: 0.96,
      roughness: 0.16,
      clearcoat: 0.45,
      clearcoatRoughness: 0.15,
      anisotropy: 0.75,
      envMapIntensity: 1.5,
    });

    const collarTitaniumMat = new THREE.MeshStandardMaterial({
      color: 0x262938,
      metalness: 0.88,
      roughness: 0.42,
      envMapIntensity: 1.1,
    });

    const lugMat = new THREE.MeshStandardMaterial({
      color: 0x8b95a8,
      metalness: 0.92,
      roughness: 0.28,
      envMapIntensity: 1.3,
    });

    const vibraniumEnergyMat = new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      emissive: 0x7c3aed,
      emissiveIntensity: 1.15,
      metalness: 0.3,
      roughness: 0.25,
    });

    // 1. Sculpted 3D Ergonomic Collar Band (CatmullRomCurve3)
    const collarSamples: THREE.Vector3[] = [];
    const innerChannelSamples: THREE.Vector3[] = [];
    const sampleCount = 72;
    const rx = 1.56;
    const rz = 1.36;

    for (let i = 0; i < sampleCount; i++) {
      const theta = (i / sampleCount) * Math.PI * 2;
      const x = rx * Math.sin(theta);
      const z = rz * Math.cos(theta);
      const y = -0.34 * Math.cos(theta) - 0.14 * Math.cos(2 * theta) + 0.18;
      collarSamples.push(new THREE.Vector3(x, y, z));

      // Slightly recessed inner dark titanium trim band
      innerChannelSamples.push(new THREE.Vector3(x * 0.965, y + 0.015, z * 0.965));
    }

    const collarCurve = new THREE.CatmullRomCurve3(collarSamples, true);
    const innerCurve = new THREE.CatmullRomCurve3(innerChannelSamples, true);

    const collarGeo = new THREE.TubeGeometry(collarCurve, 128, 0.068, 18, true);
    const collarMesh = new THREE.Mesh(collarGeo, vibraniumSilverMat);
    necklacePivot.add(collarMesh);

    const innerGeo = new THREE.TubeGeometry(innerCurve, 128, 0.044, 14, true);
    const innerMesh = new THREE.Mesh(innerGeo, collarTitaniumMat);
    necklacePivot.add(innerMesh);

    // 2. Back Vibranium Locking Clasp Assembly (theta = PI -> u = 0.5)
    const claspGroup = new THREE.Group();
    const claspPos = collarCurve.getPointAt(0.5);
    claspGroup.position.copy(claspPos);
    const claspGeo = new THREE.BoxGeometry(0.32, 0.14, 0.18);
    const claspMesh = new THREE.Mesh(claspGeo, lugMat);
    const claspCoreGeo = new THREE.BoxGeometry(0.14, 0.07, 0.2);
    const claspCoreMesh = new THREE.Mesh(claspCoreGeo, vibraniumEnergyMat);
    claspGroup.add(claspMesh, claspCoreMesh);
    necklacePivot.add(claspGroup);

    // 3. Symmetric Array of 11 Sculpted Vibranium Fangs / Claws & Collar Brackets
    // Placed symmetrically around the front & shoulders (-108 deg to +108 deg)
    const fangSpecs = [
      { deg: 0, length: 0.72, width: 0.19, depth: 0.075 },
      { deg: 17, length: 0.62, width: 0.17, depth: 0.068 },
      { deg: -17, length: 0.62, width: 0.17, depth: 0.068 },
      { deg: 35, length: 0.53, width: 0.155, depth: 0.062 },
      { deg: -35, length: 0.53, width: 0.155, depth: 0.062 },
      { deg: 54, length: 0.45, width: 0.14, depth: 0.056 },
      { deg: -54, length: 0.45, width: 0.14, depth: 0.056 },
      { deg: 75, length: 0.37, width: 0.125, depth: 0.05 },
      { deg: -75, length: 0.37, width: 0.125, depth: 0.05 },
      { deg: 98, length: 0.3, width: 0.11, depth: 0.044 },
      { deg: -98, length: 0.3, width: 0.11, depth: 0.044 },
    ];

    const disposables: { dispose: () => void }[] = [
      collarGeo,
      innerGeo,
      claspGeo,
      claspCoreGeo,
      vibraniumSilverMat,
      collarTitaniumMat,
      lugMat,
      vibraniumEnergyMat,
    ];

    const worldUp = new THREE.Vector3(0, 1, 0);
    const basisMat = new THREE.Matrix4();

    fangSpecs.forEach((spec) => {
      // Map degrees (-180..180) to curve parameter u in [0, 1)
      let u = spec.deg / 360;
      if (u < 0) u += 1;

      const pos = collarCurve.getPointAt(u);
      const tangent = collarCurve.getTangentAt(u).normalize();
      const radialOut = new THREE.Vector3(pos.x, 0, pos.z).normalize();

      // Fangs sweep downward and slightly outward along the chest line
      const fangDownDir = new THREE.Vector3()
        .addScaledVector(radialOut, 0.48)
        .addScaledVector(worldUp, -0.88)
        .normalize();

      const localY = fangDownDir.clone().negate(); // local -Y points down along fang
      const localZ = new THREE.Vector3().crossVectors(tangent, localY).normalize();
      const localX = new THREE.Vector3().crossVectors(localY, localZ).normalize();

      basisMat.makeBasis(localX, localY, localZ);

      const fangAnchor = new THREE.Group();
      fangAnchor.position.copy(pos);
      fangAnchor.quaternion.setFromRotationMatrix(basisMat);

      // Collar Clamp / Wrap Lug gripping the ring
      const lugGeo = new THREE.CylinderGeometry(0.088, 0.088, spec.width * 1.15, 14);
      lugGeo.rotateZ(Math.PI / 2);
      const lugMesh = new THREE.Mesh(lugGeo, lugMat);
      fangAnchor.add(lugMesh);

      // Tapered Triangular Collar Guard Shoulder
      const shoulderGeo = new THREE.BoxGeometry(spec.width * 1.12, 0.075, 0.14);
      shoulderGeo.translate(0, -0.02, 0.015);
      const shoulderMesh = new THREE.Mesh(shoulderGeo, collarTitaniumMat);
      fangAnchor.add(shoulderMesh);

      // Faceted Silver Vibranium Claw
      const fangGeo = createFacetedFangGeometry(spec.length, spec.width, spec.depth);
      const fangMesh = new THREE.Mesh(fangGeo, vibraniumSilverMat);
      fangMesh.position.set(0, -0.04, 0.04);
      fangAnchor.add(fangMesh);

      // Kinetic Violet Vibranium Vein Inlay
      const inlayGeo = createFangInlayGeometry(spec.length, spec.width, spec.depth);
      const inlayMesh = new THREE.Mesh(inlayGeo, vibraniumEnergyMat);
      inlayMesh.position.set(0, -0.04, 0.042);
      fangAnchor.add(inlayMesh);

      disposables.push(lugGeo, shoulderGeo, fangGeo, inlayGeo);
      necklacePivot.add(fangAnchor);
    });

    // 4. Subtle Ambient Floating Vibranium Energy Motes in Deep Background
    const moteCount = 48;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      const a = (i / moteCount) * Math.PI * 2;
      const rad = 2.0 + ((i * 37) % 100) / 80;
      motePos[i * 3] = Math.cos(a) * rad;
      motePos[i * 3 + 1] = (((i * 53) % 100) / 100 - 0.5) * 2.4;
      motePos[i * 3 + 2] = Math.sin(a) * rad * 0.7 - 0.8;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xa99bff,
      size: 0.038,
      transparent: true,
      opacity: 0.55,
      sizeAttenuation: true,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);
    disposables.push(moteGeo, moteMat);

    // Interactive pointer tilt + drag-to-orbit support
    let pointerX = 0;
    let pointerY = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragOffsetRotY = 0;
    let targetDragRotY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (isDragging) {
        const dx = (e.clientX - dragStartX) / rect.width;
        targetDragRotY = dragOffsetRotY + dx * Math.PI * 1.8;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragStartX = e.clientX;
      dragOffsetRotY = targetDragRotY;
    };

    const handlePointerUp = () => {
      isDragging = false;
    };

    const handlePointerLeave = () => {
      isDragging = false;
      pointerX = 0;
      pointerY = 0;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointermove', handlePointerMove);
    domEl.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    domEl.addEventListener('pointerleave', handlePointerLeave);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    domEl.addEventListener('webglcontextlost', handleContextLost);

    // ResizeObserver for crisp responsive viewport
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(100, entry.contentRect.width);
        const h = Math.max(100, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    // Smooth 3D Animation Loop with Software-WebGL Pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let currentRotY = 0;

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
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        // Gentle continuous hovering & rhythmic 3D showcase turn
        const autoSwayY = Math.sin(elapsed * 0.72) * 0.42;
        const targetY = autoSwayY + targetDragRotY + pointerX * 0.28;
        currentRotY = THREE.MathUtils.damp(currentRotY, targetY, 4.5, dt);

        necklacePivot.rotation.y = currentRotY;
        necklacePivot.rotation.x = THREE.MathUtils.damp(
          necklacePivot.rotation.x,
          0.22 + Math.sin(elapsed * 0.55) * 0.06 + pointerY * 0.18,
          4.5,
          dt
        );
        necklacePivot.rotation.z = THREE.MathUtils.damp(
          necklacePivot.rotation.z,
          Math.cos(elapsed * 0.48) * 0.05,
          4.0,
          dt
        );
        necklacePivot.position.y = 0.16 + Math.sin(elapsed * 1.3) * 0.08;

        // Subtle Vibranium kinetic energy pulse
        vibraniumEnergyMat.emissiveIntensity = 0.9 + Math.sin(elapsed * 2.1) * 0.35;
        motes.rotation.y = elapsed * 0.08;
      }

      renderer.render(scene, camera);
      if (prefersReducedMotion) return;

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      domEl.removeEventListener('pointermove', handlePointerMove);
      domEl.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      domEl.removeEventListener('pointerleave', handlePointerLeave);
      domEl.removeEventListener('webglcontextlost', handleContextLost);
      disposables.forEach((d) => d.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, []);

  return (
    <div className="relative flex h-[380px] w-full items-center justify-center sm:h-[460px] lg:h-[520px]">
      {/* Subtle deep indigo/violet ambient studio glow behind the necklace */}
      <div
        className="pointer-events-none absolute inset-0 rounded-full opacity-75 blur-[80px]"
        style={{
          background:
            'radial-gradient(circle at 52% 48%, rgba(124, 107, 242, 0.28) 0%, rgba(22, 91, 255, 0.14) 45%, rgba(3, 2, 8, 0) 75%)',
        }}
        aria-hidden="true"
      />

      {webglFailed ? (
        <NecklaceSvgFallback />
      ) : (
        <div
          ref={containerRef}
          className="relative z-10 h-full w-full cursor-grab active:cursor-grabbing"
          aria-label="Interactive 3D Black Panther Vibranium Necklace — drag to rotate"
        />
      )}
    </div>
  );
}
