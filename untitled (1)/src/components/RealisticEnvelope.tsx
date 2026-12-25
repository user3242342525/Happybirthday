import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FloralSprig, WaxSealEmblem } from './FloralDecor';

interface RealisticEnvelopeProps {
  stage: 'sealed' | 'opening' | 'typing' | 'complete';
  onOpen: () => void;
}

interface ShimmerMote {
  id: number;
  dx: number;
  dy: number;
  size: number;
  delay: number;
}

const SEAL_SHIMMER_MOTES: readonly ShimmerMote[] = [
  { id: 1, dx: -52, dy: -36, size: 5, delay: 0.04 },
  { id: 2, dx: 48, dy: -42, size: 4, delay: 0.06 },
  { id: 3, dx: -64, dy: 8, size: 3.5, delay: 0.08 },
  { id: 4, dx: 62, dy: 12, size: 4.5, delay: 0.05 },
  { id: 5, dx: -28, dy: -60, size: 4, delay: 0.09 },
  { id: 6, dx: 24, dy: -56, size: 5.5, delay: 0.03 },
  { id: 7, dx: -38, dy: 34, size: 3.5, delay: 0.1 },
  { id: 8, dx: 40, dy: 32, size: 4, delay: 0.07 },
  { id: 9, dx: 0, dy: -66, size: 4.5, delay: 0.06 },
  { id: 10, dx: 14, dy: 42, size: 3, delay: 0.11 },
];

export const RealisticEnvelope: React.FC<RealisticEnvelopeProps> = React.memo(({
  stage,
  onOpen,
}) => {
  const isOpening = stage === 'opening';
  const [isHovered, setIsHovered] = useState(false);
  const [flapBehindLetter, setFlapBehindLetter] = useState(false);

  // Switch top flap z-index right as it passes 90deg so the rising letter slides in front of it
  useEffect(() => {
    if (!isOpening) {
      setFlapBehindLetter(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setFlapBehindLetter(true);
    }, 560);
    return () => window.clearTimeout(timer);
  }, [isOpening]);

  return (
    <div className="relative w-full max-w-[440px] sm:max-w-[510px] mx-auto pt-10 pb-6">
      {/* Warm Blush & Lavender Ambient Backlight (Pre-feathered radial gradient, zero CSS blur) */}
      <div
        className="absolute -inset-x-10 top-0 -bottom-6 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 54%, rgba(244,160,192,0.22) 0%, rgba(192,132,252,0.11) 42%, transparent 72%)',
        }}
      />

      {/* Synchronized Grounded Contact Shadow (Pre-feathered radial gradient, GPU transform only) */}
      <motion.div
        aria-hidden="true"
        animate={
          isOpening
            ? { scaleX: 1.04, scaleY: 1, opacity: 0.72 }
            : {
                scaleX: [1, 0.93, 1],
                scaleY: [1, 0.92, 1],
                opacity: [0.68, 0.48, 0.68],
              }
        }
        transition={
          isOpening
            ? { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
            : { duration: 5.4, repeat: Infinity, ease: 'easeInOut' }
        }
        className="absolute inset-x-6 -bottom-4 h-16 rounded-full pointer-events-none will-change-transform"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(10,4,14,0.68) 0%, rgba(45,18,34,0.32) 44%, rgba(45,18,34,0.08) 64%, transparent 78%)',
        }}
      />

      {/* Gentle Floating Envelope Wrapper */}
      <motion.div
        animate={
          isOpening
            ? { y: 0, rotateZ: 0 }
            : {
                y: [0, -7, 0],
                rotateZ: [-0.32, 0.32, -0.32],
              }
        }
        transition={
          isOpening
            ? { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
            : { duration: 5.4, repeat: Infinity, ease: 'easeInOut' }
        }
        whileHover={!isOpening ? { scale: 1.014, y: -4 } : undefined}
        whileTap={!isOpening ? { scale: 0.992 } : undefined}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        className="relative w-full will-change-transform"
      >
        {/* Subtle Refined Botanical Corner Accents */}
        <FloralSprig className="w-24 sm:w-32 absolute -top-4 -left-2 sm:-left-5 z-20 pointer-events-none opacity-80" />
        <FloralSprig
          flip
          className="w-24 sm:w-32 absolute -bottom-4 -right-2 sm:-right-5 z-30 pointer-events-none opacity-80"
        />

        {/* Interactive 3D Envelope Shell */}
        <div
          onClick={onOpen}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpen();
            }
          }}
          aria-label="Open birthday love letter"
          className="group relative w-full aspect-[16/10.8] rounded-[14px] sm:rounded-[16px] envelope-cotton-body cursor-pointer select-none overflow-visible focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-300/75 focus-visible:ring-offset-4 focus-visible:ring-offset-[#120b18]"
          style={{
            perspective: '1400px',
            boxShadow:
              '0 22px 44px -12px rgba(8, 3, 12, 0.65), inset 0 1px 0.5px rgba(255, 250, 252, 0.65)',
          }}
        >
          {/* LAYER 1: Inner Silk-Lined Cavity (revealed when top flap opens) */}
          <div className="absolute inset-0 rounded-[14px] sm:rounded-[16px] overflow-hidden envelope-cavity-inner z-0 pointer-events-none">
            {/* Warm Champagne-Rose Silk Liner Inset Inside Envelope Interior */}
            <div
              className="absolute inset-x-[10px] sm:inset-x-[13px] top-[7px] bottom-0 rounded-t-[8px] envelope-silk-lining"
              style={{
                boxShadow:
                  'inset 0 12px 24px -10px rgba(96, 46, 62, 0.28), inset 0 1px 0 rgba(255, 252, 246, 0.65)',
              }}
            />
            {/* Cotton Fiber Weave Overlay */}
            <div className="absolute inset-0 cotton-grain-overlay opacity-70" />
          </div>

          {/* LAYER 2: Tucked Ivory-Blush Cotton Letter Card Gliding Out on Beat 3 (Compositor-only transform/opacity) */}
          <motion.div
            initial={{ y: 12, scale: 0.96, opacity: 0.95 }}
            animate={
              isOpening
                ? {
                    y: -134,
                    scale: 1.03,
                    opacity: 1,
                  }
                : {
                    y: 12,
                    scale: 0.96,
                    opacity: 0.95,
                  }
            }
            transition={{
              duration: 0.82,
              delay: isOpening ? 0.58 : 0,
              ease: [0.16, 1, 0.3, 1],
            }}
            style={{
              boxShadow: '0 14px 30px -8px rgba(32, 10, 24, 0.32)',
            }}
            className="absolute inset-x-4 sm:inset-x-6 top-3.5 bottom-3.5 rounded-[10px] tucked-letter-paper border border-[#edd5dc]/90 px-6 py-5 flex flex-col justify-between z-10 pointer-events-none will-change-transform"
          >
            {/* Inner subtle gold stationery border */}
            <div className="absolute inset-2 rounded-[7px] border border-[#dfc286]/35 pointer-events-none" />
            <div className="relative flex items-center justify-between border-b border-rose-200/60 pb-2">
              <span className="font-editorial italic text-xs sm:text-sm text-rose-900/70 tracking-wide">
                For mylove
              </span>
              <span className="text-rose-400/80 text-xs">♡</span>
            </div>
            <p className="relative font-handwritten text-xl sm:text-2xl text-rose-950/80 line-clamp-2 text-center my-auto px-2">
              So hello, mylove! Hahaha Happy birthday po!
            </p>
            <div className="relative h-[1.5px] w-14 mx-auto rounded-full bg-gradient-to-r from-transparent via-[#d9b672]/60 to-transparent" />
          </motion.div>

          {/* LAYER 3: Realistic Layered Cotton Paper Pocket Folds (Zero SVG filter passes) */}
          <div className="absolute inset-0 rounded-[14px] sm:rounded-[16px] overflow-hidden z-20 pointer-events-none">
            <svg
              viewBox="0 0 500 338"
              preserveAspectRatio="none"
              className="w-full h-full block"
              aria-hidden="true"
            >
              <defs>
                {/* Directional matte cotton lighting gradients per fold */}
                <linearGradient id="fold-left-cotton" x1="0%" y1="0%" x2="100%" y2="85%">
                  <stop offset="0%" stopColor="#f8dce5" />
                  <stop offset="55%" stopColor="#efc7d5" />
                  <stop offset="100%" stopColor="#e2afc2" />
                </linearGradient>

                <linearGradient id="fold-right-cotton" x1="100%" y1="0%" x2="0%" y2="85%">
                  <stop offset="0%" stopColor="#f3cfd9" />
                  <stop offset="55%" stopColor="#e8bacb" />
                  <stop offset="100%" stopColor="#d9a1b6" />
                </linearGradient>

                <linearGradient id="fold-bottom-cotton" x1="50%" y1="0%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor="#f8dce6" />
                  <stop offset="46%" stopColor="#efc3d3" />
                  <stop offset="100%" stopColor="#e0a8bc" />
                </linearGradient>
              </defs>

              {/* Soft filter-free shadow strokes along side folds */}
              <polyline
                points="0,2 259,177 0,338"
                fill="none"
                stroke="#5c243a"
                strokeWidth="4"
                strokeOpacity="0.1"
              />
              <polyline
                points="500,2 241,177 500,338"
                fill="none"
                stroke="#5c243a"
                strokeWidth="4"
                strokeOpacity="0.1"
              />

              {/* Left Diagonal Cotton Fold */}
              <polygon points="0,0 258,176 0,338" fill="url(#fold-left-cotton)" />

              {/* Right Diagonal Cotton Fold */}
              <polygon points="500,0 242,176 500,338" fill="url(#fold-right-cotton)" />

              {/* Soft filter-free shadow edge beneath bottom pocket fold */}
              <path
                d="M 0,334 L 221,158 Q 250,136 279,158 L 500,334"
                fill="none"
                stroke="#582137"
                strokeWidth="7"
                strokeOpacity="0.12"
              />

              {/* Bottom Front Pocket Fold (softly rounded top peak for realistic folded paper) */}
              <path
                d="M 0,338 L 222,162 Q 250,141 278,162 L 500,338 Z"
                fill="url(#fold-bottom-cotton)"
              />

              {/* Crisp 1px matte paper edge highlight along bottom pocket rim */}
              <path
                d="M 2,337 L 222,162 Q 250,141 278,162 L 498,337"
                fill="none"
                stroke="#fff7fa"
                strokeWidth="1.2"
                strokeOpacity="0.58"
              />

              {/* Whisper-thin champagne gold inner foil line */}
              <path
                d="M 16,338 L 226,171 Q 250,152 274,171 L 484,338"
                fill="none"
                stroke="#dfc07a"
                strokeWidth="0.9"
                strokeOpacity="0.45"
              />
            </svg>

            {/* Unifying Matte Cotton Paper Weave & Subtle Edge Bevel */}
            <div className="absolute inset-0 cotton-grain-overlay" />
            <div
              className="absolute inset-0 rounded-[14px] sm:rounded-[16px]"
              style={{
                boxShadow:
                  'inset 0 1px 1px rgba(255, 250, 252, 0.55), inset 0 -2px 6px rgba(96, 36, 58, 0.14)',
              }}
            />
          </div>

          {/* LAYER 4: Soft Cast Shadow Directly Beneath the Closed Top Flap (Zero SVG feGaussianBlur) */}
          <motion.div
            aria-hidden="true"
            animate={{
              opacity: isOpening ? 0 : isHovered ? 0.45 : 0.65,
              scaleY: isOpening ? 0.85 : 1,
            }}
            transition={{ duration: 0.42, delay: isOpening ? 0.24 : 0 }}
            style={{ transformOrigin: 'top center' }}
            className="absolute inset-x-0 top-0 h-[66%] z-[22] pointer-events-none will-change-transform"
          >
            <svg
              viewBox="0 0 500 225"
              preserveAspectRatio="none"
              className="w-full h-full overflow-visible"
            >
              <defs>
                <linearGradient id="flap-cast-shadow-grad" x1="50%" y1="0%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor="#4a1a2e" stopOpacity="0.06" />
                  <stop offset="72%" stopColor="#4a1a2e" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#4a1a2e" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <path
                d="M 4,6 L 496,6 L 278,200 Q 250,221 222,200 Z"
                fill="url(#flap-cast-shadow-grad)"
              />
              <path
                d="M 8,6 L 492,6 L 274,194 Q 250,213 226,194 Z"
                fill="#4a1a2e"
                fillOpacity="0.16"
              />
            </svg>
          </motion.div>

          {/* LAYER 5: Two-Sided 3D Hinged Top Flap (Blush Cotton Front ↔ Champagne Silk Back) */}
          <motion.div
            initial={{ rotateX: 0 }}
            animate={
              isOpening
                ? { rotateX: 180 }
                : isHovered
                  ? { rotateX: 7 }
                  : { rotateX: 0 }
            }
            transition={
              isOpening
                ? {
                    duration: 0.72,
                    delay: 0.26,
                    ease: [0.34, 0.06, 0.22, 1],
                  }
                : { duration: 0.35, ease: [0.16, 1, 0.3, 1] }
            }
            style={{
              transformOrigin: 'top center',
              transformStyle: 'preserve-3d',
              zIndex: flapBehindLetter ? 5 : 25,
            }}
            className="absolute inset-x-0 top-0 h-[63%] pointer-events-none will-change-transform"
          >
            {/* FRONT FACE: Luxury Matte Blush Cotton Euro-Flap */}
            <div
              className="absolute inset-0"
              style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
            >
              <svg
                viewBox="0 0 500 214"
                preserveAspectRatio="none"
                className="w-full h-full block"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="top-flap-cotton-grad" x1="25%" y1="0%" x2="75%" y2="100%">
                    <stop offset="0%" stopColor="#fce6ee" />
                    <stop offset="48%" stopColor="#f3c9d7" />
                    <stop offset="100%" stopColor="#e5afc2" />
                  </linearGradient>
                  <clipPath id="euro-flap-clip">
                    <path d="M 0,14 Q 0,0 14,0 L 486,0 Q 500,0 500,14 L 500,16 L 274,193 Q 250,211 226,193 L 0,16 Z" />
                  </clipPath>
                </defs>

                {/* Matte Cotton Paper Flap Body */}
                <path
                  d="M 0,14 Q 0,0 14,0 L 486,0 Q 500,0 500,14 L 500,16 L 274,193 Q 250,211 226,193 L 0,16 Z"
                  fill="url(#top-flap-cotton-grad)"
                />

                {/* Top hinge fold crease subtle highlight */}
                <line
                  x1="12"
                  y1="1.5"
                  x2="488"
                  y2="1.5"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                  strokeOpacity="0.65"
                />

                {/* Soft paper edge thickness rim */}
                <path
                  d="M 1,16 L 226,193 Q 250,211 274,193 L 499,16"
                  fill="none"
                  stroke="#fff8fb"
                  strokeWidth="1.3"
                  strokeOpacity="0.6"
                />

                {/* Delicate inset champagne-gold foil trim */}
                <path
                  d="M 18,16 L 229,181 Q 250,197 271,181 L 482,16"
                  fill="none"
                  stroke="#dfbe72"
                  strokeWidth="1"
                  strokeOpacity="0.52"
                />
              </svg>

              {/* Cotton fiber grain clipped cleanly to the flap shape */}
              <div
                className="absolute inset-0 cotton-grain-overlay"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 100% 8%, 50% 99%, 0 8%)',
                }}
              />
            </div>

            {/* BACK FACE: Champagne-Rose Silk Inner Lining (visible when opened!) */}
            <div
              className="absolute inset-0"
              style={{
                transform: 'rotateX(180deg)',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
            >
              <svg
                viewBox="0 0 500 214"
                preserveAspectRatio="none"
                className="w-full h-full block"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="flap-back-cotton" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f3ccd8" />
                    <stop offset="100%" stopColor="#e2aec0" />
                  </linearGradient>
                  <linearGradient id="flap-back-silk" x1="20%" y1="0%" x2="80%" y2="100%">
                    <stop offset="0%" stopColor="#fbf0e6" />
                    <stop offset="48%" stopColor="#f2d6c3" />
                    <stop offset="100%" stopColor="#e5beaa" />
                  </linearGradient>
                  <pattern
                    id="silk-micro-weave"
                    width="8"
                    height="8"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(45)"
                  >
                    <line x1="0" y1="0" x2="0" y2="8" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.22" />
                  </pattern>
                </defs>

                {/* Outer Matte Cotton Border */}
                <path
                  d="M 0,14 Q 0,0 14,0 L 486,0 Q 500,0 500,14 L 500,16 L 274,193 Q 250,211 226,193 L 0,16 Z"
                  fill="url(#flap-back-cotton)"
                />

                {/* Inset Champagne-Rose Silk Liner */}
                <path
                  d="M 16,6 L 484,6 L 271,179 Q 250,195 229,179 Z"
                  fill="url(#flap-back-silk)"
                />
                <path
                  d="M 16,6 L 484,6 L 271,179 Q 250,195 229,179 Z"
                  fill="url(#silk-micro-weave)"
                />

                {/* Subtle hairline champagne gold trim around the silk liner */}
                <path
                  d="M 16,6 L 229,179 Q 250,195 271,179 L 484,6"
                  fill="none"
                  stroke="#d9b56a"
                  strokeWidth="0.9"
                  strokeOpacity="0.55"
                />
              </svg>
            </div>
          </motion.div>

          {/* LAYER 6: Organic Molten Gold Wax Seal + Pop & Gold Shimmer Burst (Beat 1) */}
          <div className="absolute left-1/2 top-[57.5%] -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none">
            {/* Subtle Champagne-Gold Shimmer Motes when wax seal pops */}
            <AnimatePresence>
              {isOpening &&
                SEAL_SHIMMER_MOTES.map((mote) => (
                  <motion.span
                    key={mote.id}
                    initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
                    animate={{
                      x: mote.dx,
                      y: mote.dy,
                      scale: [0.4, 1.15, 0],
                      opacity: [0, 0.95, 0],
                    }}
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: 0.65,
                      delay: mote.delay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{
                      width: mote.size,
                      height: mote.size,
                      background:
                        'radial-gradient(circle, #fff9dc 0%, #e7c46a 65%, transparent 100%)',
                      boxShadow: '0 0 8px rgba(240, 206, 118, 0.85)',
                    }}
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                  />
                ))}
            </AnimatePresence>

            {/* Hand-Poured Gold Wax Seal with Physical Pop Animation */}
            <motion.div
              animate={
                isOpening
                  ? {
                      scale: [1, 0.92, 1.12, 0.72],
                      y: [0, 3, -24, -36],
                      rotateZ: [0, -3, 11, 18],
                      opacity: [1, 1, 0.82, 0],
                    }
                  : {
                      scale: 1,
                      y: 0,
                      rotateZ: 0,
                      opacity: 1,
                    }
              }
              transition={
                isOpening
                  ? {
                      duration: 0.44,
                      times: [0, 0.18, 0.55, 1],
                      ease: [0.22, 1, 0.36, 1],
                    }
                  : { duration: 0.35, ease: 'easeOut' }
              }
            >
              <WaxSealEmblem isBroken={isOpening} />
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
});
