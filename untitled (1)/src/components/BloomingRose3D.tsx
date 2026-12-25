import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { motion } from 'motion/react';
import { BookOpen, RotateCcw } from 'lucide-react';
import { buildGardenRose } from '../three/roseBuilder';
import fallbackRoseImg from '../assets/images/rose_bloom_purple_pink_1796872320492.jpg';

interface BloomingRose3DProps {
  isActive?: boolean;
  isMobilePerf?: boolean;
  onReadLetterAgain: () => void;
  onSparkle: () => void;
}

function easeInOutQuart(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 8 * c * c * c * c : 1 - Math.pow(-2 * c + 2, 4) / 2;
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

const _lookTarget = new THREE.Vector3(0, 0.2, 0);

export const BloomingRose3D: React.FC<BloomingRose3DProps> = React.memo(({
  isActive = true,
  isMobilePerf = false,
  onReadLetterAgain,
  onSparkle,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pointerTargetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pulseBoostRef = useRef<number>(0);
  const elapsedRef = useRef<number>(0);
  const isActiveRef = useRef<boolean>(isActive);
  const startLoopRef = useRef<(() => void) | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [showFinalText, setShowFinalText] = useState(false);
  const [replayCount, setReplayCount] = useState(0);

  // Sync active flag and kick off the already-warmed WebGL render loop cleanly with zero freeze
  useEffect(() => {
    isActiveRef.current = isActive;
    if (isActive && startLoopRef.current) {
      startLoopRef.current();
    }
  }, [isActive]);

  // Reveal final romantic typography smoothly right as the full bloom & glowing light ring finish (~9.85s after active)
  useEffect(() => {
    if (!isActive) {
      setShowFinalText(false);
      return;
    }
    setShowFinalText(false);
    const timer = window.setTimeout(() => {
      setShowFinalText(true);
    }, 9850);
    return () => window.clearTimeout(timer);
  }, [isActive, replayCount]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        stencil: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    // Detect software WebGL directly from the active context (no extra probe context allocation!)
    const isSoftwareGl = (() => {
      try {
        const gl = renderer.getContext();
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    const dprCap = isSoftwareGl ? 1 : isMobilePerf ? 1.25 : 2;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, dprCap);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(pixelRatio);
    renderer.shadowMap.enabled = !isSoftwareGl && !isMobilePerf;
    if (renderer.shadowMap.enabled) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = isMobilePerf ? 0.68 : 0.58;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    const computeBaseZ = (aspect: number) =>
      aspect < 0.88 ? 7.9 / Math.max(0.75, aspect) : aspect < 1.08 ? 7.55 : 6.9;
    let baseZ = computeBaseZ(width / height);
    camera.position.set(0, 0.45, baseZ);
    camera.lookAt(_lookTarget);

    // 3-Point Romantic Photographic Studio Lighting matching the backlit storyboard mood
    const hemiLight = new THREE.HemisphereLight(0xfbe2ff, 0x200a2d, isMobilePerf ? 1.05 : 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe8f4, 2.3);
    keyLight.position.set(3.4, 5.4, 4.4);
    if (!isSoftwareGl && !isMobilePerf) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 16;
      const d = 3.5;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.024;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd8b4fe, 1.25);
    fillLight.position.set(-4.2, 2.4, 2.8);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xff84c8, 2.5);
    rimLight.position.set(-1.2, 4.4, -4.6);
    scene.add(rimLight);

    const underGlowLight = new THREE.PointLight(0xe879f9, 1.35, 6.5, 2);
    underGlowLight.position.set(0, -1.55, 1.2);
    scene.add(underGlowLight);

    const heartGlowLight = new THREE.PointLight(0xff99d6, 0.95, 5.5, 2);
    heartGlowLight.position.set(0, 1.55, 0.85);
    scene.add(heartGlowLight);

    const maxAnisotropy = Math.min(isMobilePerf ? 2 : 8, renderer.capabilities.getMaxAnisotropy());
    const rose = buildGardenRose(maxAnisotropy, isMobilePerf);
    rose.root.position.set(0, -0.42, 0);
    rose.root.scale.setScalar(0.68);
    rose.particleUniforms.uPointScale.value = pixelRatio;
    scene.add(rose.root);

    // Pre-compile shaders & render 1 warm-up frame silently behind the origami fold
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    renderer.render(scene, camera);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => {
      setWebglFailed(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const aspect = w / h;
      baseZ = computeBaseZ(aspect);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    elapsedRef.current = 0;
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let isLoopRunning = false;
    let camYaw = 0;
    let camPitch = 0;

    const afterDraw = (cb: () => void) => {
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
    };

    const tick = () => {
      if (disposed || !isActiveRef.current) {
        isLoopRunning = false;
        return;
      }

      const delta = Math.min(0.05, clock.getDelta());
      elapsedRef.current += delta;
      const t = elapsedRef.current;
      const swayMult = prefersReducedMotion ? 0.25 : 1.0;

      // STEP 1 (0.0s – 1.5s): TIGHTLY CLOSED POINTED ROSEBUD CLEARLY IN CENTER
      const budEmerge = easeOutCubic(t / 1.15);
      const stemLift = easeInOutCubic((t - 1.0) / 2.3);
      rose.root.position.y = THREE.MathUtils.lerp(-0.42, 0.24, stemLift);

      const budToFullScale =
        THREE.MathUtils.lerp(0.68, 0.96, budEmerge) *
        THREE.MathUtils.lerp(1.0, 1.12, easeInOutCubic((t - 3.1) / 6.2));
      const aliveBreath =
        t > 9.5 ? 1 + Math.sin((t - 9.5) * 1.1) * 0.014 * swayMult : 1;
      rose.root.scale.setScalar(budToFullScale * aliveBreath);

      rose.root.rotation.y =
        (0.14 * Math.sin(t * 0.24) + Math.min(0.24, t * 0.024)) * swayMult;
      rose.root.rotation.z = Math.sin(t * 0.56) * 0.02 * swayMult;

      // STEP 2 (1.0s – 3.1s): NATURAL GREEN STEM GROWS DOWNWARD & LEAVES UNFURL
      const stemProg = easeInOutCubic((t - 1.0) / 2.0);
      const visibleIndices = Math.floor(stemProg * rose.stemTotalIndices);
      rose.stemGeo.setDrawRange(0, visibleIndices - (visibleIndices % 3));

      for (let i = 0; i < rose.leaves.length; i++) {
        const lf = rose.leaves[i];
        const lProg = easeOutCubic((t - lf.emergeStart) / lf.emergeDuration);
        lf.pivot.scale.setScalar(Math.max(0.001, lProg * lf.targetScale));

        const tuckOffsetZ = (lf.baseRotZ >= 0 ? -0.72 : 0.72) * (1 - lProg);
        const sway =
          lProg < 0.4 ? 0 : Math.sin(t * 0.78 + lf.swayPhase) * 0.03 * lProg * swayMult;
        lf.pivot.rotation.x = lf.baseRotX + (1 - lProg) * 0.38 + sway;
        lf.pivot.rotation.z = lf.baseRotZ + tuckOffsetZ + sway * 0.6;
      }

      const rippleReveal = easeOutCubic((t - 2.3) / 1.45);
      rose.rippleUniforms.uTime.value = t;
      rose.rippleUniforms.uOpacity.value = rippleReveal;

      // STEP 3 – 5 (2.7s – 10.3s): SEPALS PEEL BACK -> OUTER -> MID -> INNER HEART
      const sepalProg = easeInOutQuart((t - 2.65) / 1.9);
      for (let i = 0; i < rose.sepals.length; i++) {
        const sp = rose.sepals[i];
        const liveSway =
          Math.sin(t * 0.85 + sp.swayPhase) * 0.022 * sepalProg * swayMult;
        sp.pivot.rotation.x =
          THREE.MathUtils.lerp(sp.closedTilt, sp.openTilt, sepalProg) + liveSway;
      }

      for (let i = 0; i < rose.petals.length; i++) {
        const p = rose.petals[i];
        const localT = (t - p.openStart) / p.openDuration;
        const openEase = easeInOutQuart(localT);

        p.pivot.position.z = THREE.MathUtils.lerp(p.closedRadius, p.openRadius, openEase);
        p.pivot.position.y = THREE.MathUtils.lerp(p.closedY, p.openY, openEase);

        const alive =
          Math.sin(t * 1.08 + p.swayPhase) * p.swayAmp * openEase * swayMult;
        const tapLift = pulseBoostRef.current * (0.04 + p.whorl * 0.015) * openEase;

        p.pivot.rotation.x =
          THREE.MathUtils.lerp(p.closedTilt, p.openTilt, openEase) + alive + tapLift;
        p.pivot.rotation.z =
          p.baseRoll +
          Math.cos(t * 0.8 + p.swayPhase) * 0.011 * openEase * swayMult;

        if (p.mesh.morphTargetInfluences) {
          p.mesh.morphTargetInfluences[0] = openEase;
        }
      }

      // STEP 6 (8.9s+): FULL BLOOM + ORBITING PINK-PURPLE LIGHT RING
      const haloReveal = easeInOutCubic((t - 8.75) / 2.0);
      rose.haloUniforms.uTime.value = t;
      rose.haloUniforms.uOpacity.value = haloReveal * (0.86 + pulseBoostRef.current * 0.25);
      rose.haloOuterUniforms.uTime.value = t;
      rose.haloOuterUniforms.uOpacity.value = haloReveal * 0.58;
      (rose.haloSparkles.material as THREE.PointsMaterial).opacity =
        haloReveal * (0.8 + Math.sin(t * 2.4) * 0.16);
      rose.haloGroup.rotation.y = 0.12 + t * 0.22 * swayMult;
      rose.haloGroup.scale.setScalar(THREE.MathUtils.lerp(0.74, 1.0, haloReveal));

      // Delicate 3D pink & purple petals drift slowly around the blooming rose
      const floatReveal = easeOutCubic((t - 3.6) / 2.6);
      for (let i = 0; i < rose.floatingPetals.length; i++) {
        const fp = rose.floatingPetals[i];
        const a = fp.angle + t * fp.angularSpeed * swayMult;
        fp.mesh.position.set(
          Math.cos(a) * fp.radius,
          fp.yBase + Math.sin(t * fp.ySpeed + fp.phase) * fp.yAmp,
          Math.sin(a) * fp.radius * 0.72
        );
        fp.mesh.rotation.set(
          t * fp.rotSpeedX + fp.phase,
          t * fp.rotSpeedY,
          t * fp.rotSpeedZ
        );
        fp.mesh.scale.setScalar(Math.max(0.001, fp.baseScale * floatReveal));
      }

      // GPU-driven glowing dust particles (zero CPU buffer uploads!)
      const sparkleReveal = easeOutCubic((t - 1.4) / 2.2);
      rose.particleUniforms.uTime.value = t;
      rose.particleUniforms.uOpacity.value =
        (0.62 + Math.sin(t * 1.4) * 0.15 + pulseBoostRef.current * 0.24) * sparkleReveal;

      pulseBoostRef.current = THREE.MathUtils.damp(pulseBoostRef.current, 0, 3.0, delta);
      heartGlowLight.intensity =
        0.78 +
        easeOutCubic((t - 4.2) / 4.5) * 1.25 +
        Math.sin(t * 1.45) * 0.2 +
        pulseBoostRef.current * 1.35;
      underGlowLight.intensity = 0.75 + rippleReveal * 0.9;

      // Smooth cinematic camera elevation
      const camLift = easeInOutCubic((t - 3.2) / 6.6);
      camYaw = THREE.MathUtils.damp(camYaw, pointerTargetRef.current.x * 0.24 * swayMult, 3.4, delta);
      camPitch = THREE.MathUtils.damp(camPitch, pointerTargetRef.current.y * 0.16 * swayMult, 3.4, delta);

      const targetY = THREE.MathUtils.lerp(0.45, 2.52, camLift) + camPitch;
      const targetZ = THREE.MathUtils.lerp(baseZ * 0.96, baseZ * 0.95, camLift);
      camera.position.set(
        Math.sin(camYaw) * targetZ,
        targetY,
        Math.cos(camYaw) * targetZ
      );
      _lookTarget.set(0, THREE.MathUtils.lerp(-0.18, 0.32, camLift), 0);
      camera.lookAt(_lookTarget);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (disposed || isLoopRunning) return;
      isLoopRunning = true;
      clock.start();
      clock.getDelta();
      tick();
    };
    startLoopRef.current = startLoop;

    if (isActiveRef.current) {
      startLoop();
    }

    return () => {
      disposed = true;
      startLoopRef.current = null;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      rose.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isMobilePerf]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobilePerf && e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
    pointerTargetRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
    pointerTargetRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
  };

  const handlePointerLeave = () => {
    pointerTargetRef.current.x = 0;
    pointerTargetRef.current.y = 0;
  };

  const handleTapRose = () => {
    if (!isActive) return;
    pulseBoostRef.current = 1.0;
    onSparkle();
  };

  const handleWatchBloomAgain = () => {
    elapsedRef.current = 0;
    pulseBoostRef.current = 0;
    setReplayCount((c) => c + 1);
    onSparkle();
  };

  return (
    <motion.div
      key="blooming-rose-3d-stage"
      initial={{ opacity: 0 }}
      animate={{ opacity: isActive ? 1 : 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      style={{ pointerEvents: isActive ? 'auto' : 'none' }}
      className="relative w-full max-w-2xl mx-auto flex flex-col items-center justify-center text-center"
    >
      {/* Centered Single-Screen Mobile-First 3D Rose Viewport — full clear visibility, zero vertical overflow */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleTapRose}
        role="button"
        tabIndex={isActive ? 0 : -1}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleTapRose();
          }
        }}
        aria-label="Blooming 3D pink and purple rose. Tap for a soft romantic shimmer."
        className="relative w-[min(86vw,310px)] h-[min(47dvh,315px)] sm:w-[430px] sm:h-[430px] mx-auto flex items-center justify-center cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-300/60 rounded-full shrink-0"
      >
        {/* Soft Pre-Feathered Purple & Pink Ambient Aura Behind the Rose (ZERO CSS blur over live WebGL!) */}
        <div
          aria-hidden="true"
          className="absolute -inset-6 sm:-inset-8 rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 44%, rgba(244,114,182,0.28) 0%, rgba(168,85,247,0.22) 34%, rgba(88,28,135,0.09) 56%, transparent 74%)',
          }}
        />

        {/* Isolated WebGL Mount Container */}
        {!webglFailed ? (
          <div ref={mountRef} className="relative z-10 w-full h-full" />
        ) : (
          <motion.img
            src={fallbackRoseImg}
            alt="Lush pink and purple garden rose in full bloom"
            referrerPolicy="no-referrer"
            initial={{ scale: 0.45, opacity: 0 }}
            animate={isActive ? { scale: 1, opacity: 1 } : { scale: 0.45, opacity: 0 }}
            transition={{ duration: 3.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-[86%] h-[86%] object-contain pointer-events-none"
            style={{
              mixBlendMode: 'lighten',
              maskImage: 'radial-gradient(circle at center, black 58%, transparent 92%)',
              WebkitMaskImage: 'radial-gradient(circle at center, black 58%, transparent 92%)',
            }}
          />
        )}
      </div>

      {/* Phase 4 — Romantic Typography Reveal (Balanced for Single-Screen Mobile Fit) */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={showFinalText ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
        transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 -mt-1 sm:-mt-3 px-2 sm:px-4 flex flex-col items-center shrink-0 will-change-transform"
      >
        <h2
          className="font-editorial italic text-[1.72rem] leading-tight sm:text-5xl font-medium tracking-tight bg-gradient-to-r from-[#ffe0f1] via-[#f79cd4] to-[#cfa4ff] bg-clip-text text-transparent"
          style={{ textWrap: 'balance' }}
        >
          Happy Birthday, Mylove ♡
        </h2>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={showFinalText ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          transition={{ duration: 0.9, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
          className="mt-1.5 sm:mt-3 flex items-center justify-center gap-2.5 sm:gap-3"
        >
          <span
            aria-hidden="true"
            className="h-[1px] w-6 sm:w-10 bg-gradient-to-r from-transparent to-pink-300/60"
          />
          <p className="text-xs sm:text-base font-ui tracking-wide bg-gradient-to-r from-pink-100/95 via-fuchsia-200/95 to-purple-200/95 bg-clip-text text-transparent whitespace-nowrap">
            Made with love, just for you.
          </p>
          <span
            aria-hidden="true"
            className="h-[1px] w-6 sm:w-10 bg-gradient-to-l from-transparent to-purple-300/60"
          />
        </motion.div>

        <motion.span
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={showFinalText ? { opacity: 0.9, scale: 1 } : { opacity: 0, scale: 0.6 }}
          transition={{ duration: 0.75, delay: 0.58, ease: [0.16, 1, 0.3, 1] }}
          className="mt-1 sm:mt-2 text-base sm:text-lg text-pink-300"
        >
          ♡
        </motion.span>

        <div className="mt-3 sm:mt-5 flex items-center justify-center gap-2 sm:gap-3 flex-nowrap">
          <motion.button
            type="button"
            onClick={handleWatchBloomAgain}
            initial={{ opacity: 0 }}
            animate={showFinalText ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.8, delay: 0.75 }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="min-h-[44px] px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-white/10 hover:bg-white/18 border border-pink-200/25 text-pink-100 font-ui text-[11px] sm:text-sm font-medium tracking-wide flex items-center gap-1.5 sm:gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-pink-300 shrink-0" />
            <span>Watch Bloom Again</span>
          </motion.button>

          <motion.button
            type="button"
            onClick={onReadLetterAgain}
            initial={{ opacity: 0 }}
            animate={showFinalText ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.8, delay: 0.85 }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="min-h-[44px] px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-white/10 hover:bg-white/18 border border-pink-200/25 text-pink-100 font-ui text-[11px] sm:text-sm font-medium tracking-wide flex items-center gap-1.5 sm:gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5 text-pink-300 shrink-0" />
            <span>Read Letter Again</span>
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
});
