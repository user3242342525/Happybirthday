import React from 'react';
import { motion } from 'motion/react';
import { FloralSprig } from './FloralDecor';

interface LetterWrapSequenceProps {
  paragraphs: readonly string[];
}

/**
 * Phase 2 — Continuous 4-Edge Origami Letter Wrapping Transformation (~2.62s).
 *
 * Tuned for silky 60fps on mobile WebViews:
 *   - Zero CSS blur filters (pre-feathered radial glow behind folding paper)
 *   - Compositor-promoted 3D hinge planes (`will-change: transform`)
 *   - Crisp lightweight box shadows instead of massive blurred drop shadows
 */
const LetterWrapSequenceInner: React.FC<LetterWrapSequenceProps> = ({
  paragraphs,
}) => {
  return (
    <motion.div
      key="origami-letter-wrap"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full max-w-2xl mx-auto flex flex-col items-center justify-center pointer-events-none select-none"
      style={{ perspective: '1450px' }}
    >
      {/* Rising Pink-Purple Luminous Aura Behind the Folding Paper (Pre-feathered gradient, zero CSS blur) */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0.55, scale: 0.96 }}
        animate={{
          opacity: [0.55, 0.72, 0.92, 0.78, 0],
          scale: [0.96, 0.9, 0.65, 0.42, 0.28],
        }}
        transition={{
          duration: 2.62,
          times: [0, 0.32, 0.68, 0.86, 1],
          ease: [0.22, 1, 0.36, 1],
        }}
        className="absolute -inset-8 rounded-full pointer-events-none will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(244,114,182,0.34) 0%, rgba(168,85,247,0.24) 38%, rgba(168,85,247,0.06) 60%, transparent 76%)',
        }}
      />

      {/* Master 3D Origami Assembly — compacts smoothly into the exact bud center */}
      <motion.div
        initial={{ rotateX: 0, rotateY: 0, rotateZ: 0, scale: 1, y: 0, opacity: 1 }}
        animate={{
          rotateX: [0, 5, 12, 20, 14, 0],
          rotateY: [0, -2, 3, -5, 0, 0],
          rotateZ: [0, 0, 0, 3, 0, 0],
          scale: [1, 0.96, 0.88, 0.58, 0.26, 0.12],
          y: [0, 0, 4, -8, -14, -18],
          opacity: [1, 1, 1, 0.98, 0.68, 0],
        }}
        transition={{
          duration: 2.62,
          times: [0, 0.25, 0.55, 0.76, 0.9, 1],
          ease: [0.25, 0.08, 0.25, 1],
        }}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative w-full max-w-[600px] mx-auto will-change-transform"
      >
        {/* 1. TOP FOLD FLAP — Hinges downward along its bottom crease */}
        <motion.div
          initial={{ rotateX: 0 }}
          animate={{ rotateX: -176 }}
          transition={{
            duration: 0.78,
            delay: 0.06,
            ease: [0.32, 0.04, 0.2, 1],
          }}
          style={{
            transformOrigin: 'bottom center',
            transformStyle: 'preserve-3d',
            zIndex: 20,
          }}
          className="relative w-full will-change-transform"
        >
          {/* Printed Front Face of Top Section */}
          <div
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
            className="relative rounded-t-2xl sm:rounded-t-3xl paper-texture text-[#2e1522] border-x border-t border-pink-200/80 px-6 pt-7 pb-5 sm:px-12 sm:pt-9 sm:pb-6 overflow-hidden shadow-[0_-6px_18px_rgba(0,0,0,0.24)]"
          >
            <div className="absolute inset-x-2.5 sm:inset-x-3.5 top-2.5 sm:top-3.5 bottom-0 rounded-t-xl sm:rounded-t-2xl border-x border-t border-[#e5c378]/45 pointer-events-none" />
            <FloralSprig
              className="w-20 sm:w-28 absolute -top-2 -right-2 opacity-65 pointer-events-none"
              flip
            />
            <div className="relative flex flex-col items-center text-center mb-3.5 pb-3 border-b border-pink-200/70">
              <span className="text-xs tracking-widest uppercase text-rose-800/65">
                Happy Birthday, Mylove
              </span>
            </div>
            <p className="relative font-handwritten text-[1.32rem] sm:text-[1.58rem] leading-[1.6] text-[#351624] line-clamp-3">
              {paragraphs[0]}
            </p>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.42 }}
              transition={{ duration: 0.6, delay: 0.12 }}
              className="absolute inset-0 pointer-events-none bg-gradient-to-b from-rose-950/32 via-rose-900/12 to-transparent"
            />
          </div>

          {/* Cotton Stationery Back Face of Top Flap */}
          <div
            style={{
              transform: 'rotateX(180deg)',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
            className="absolute inset-0 rounded-b-2xl sm:rounded-b-3xl envelope-cotton-body border border-pink-200/60 overflow-hidden shadow-[0_10px_20px_-6px_rgba(32,10,26,0.34)]"
          >
            <div className="absolute inset-0 cotton-grain-overlay opacity-85" />
            <div className="absolute inset-0 bg-gradient-to-t from-rose-950/18 via-transparent to-white/22" />
            <div className="absolute inset-3 rounded-xl border border-[#e3c378]/35 pointer-events-none" />
          </div>
        </motion.div>

        {/* 2. CENTER CORE PANEL + LEFT & RIGHT 3D ORIGAMI SIDE WINGS */}
        <div
          className="relative w-full z-10"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Center Anchor Paper Body */}
          <div className="relative paper-texture text-[#2e1522] border-x border-pink-200/80 px-6 py-5 sm:px-12 sm:py-6 overflow-hidden shadow-[0_16px_36px_-10px_rgba(0,0,0,0.48)]">
            <div className="absolute inset-x-2.5 sm:inset-x-3.5 inset-y-0 border-x border-[#e5c378]/45 pointer-events-none" />
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-rose-900/22 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-rose-900/22 to-transparent" />

            <p className="relative font-handwritten text-[1.32rem] sm:text-[1.58rem] leading-[1.6] text-[#351624] line-clamp-3">
              {paragraphs[1]}
            </p>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.34, 0.56] }}
              transition={{ duration: 0.85, delay: 0.14 }}
              className="absolute inset-0 pointer-events-none bg-gradient-to-b from-rose-950/30 via-purple-950/16 to-rose-950/28"
            />
          </div>

          {/* 3A. LEFT SIDE ORIGAMI FLAP */}
          <motion.div
            initial={{ rotateY: 0, opacity: 0 }}
            animate={{
              rotateY: [0, 0, 174],
              opacity: [0, 1, 1],
            }}
            transition={{
              duration: 1.55,
              times: [0, 0.56, 1],
              ease: [0.3, 0.05, 0.2, 1],
            }}
            style={{
              transformOrigin: 'right center',
              transformStyle: 'preserve-3d',
              zIndex: 35,
            }}
            className="absolute top-0 bottom-0 left-0 w-1/2 pointer-events-none will-change-transform"
          >
            <div
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
              className="absolute inset-0 rounded-l-2xl envelope-cotton-body border border-pink-200/65 overflow-hidden shadow-[6px_0_16px_-6px_rgba(32,10,26,0.35)]"
            >
              <div className="absolute inset-0 cotton-grain-overlay opacity-90" />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(115deg, rgba(255,255,255,0.22) 0%, rgba(244,114,182,0.12) 55%, rgba(45,10,36,0.24) 100%)',
                }}
              />
            </div>
            <div
              style={{
                transform: 'rotateY(180deg)',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                clipPath: 'polygon(0 0, 100% 10%, 100% 90%, 0 100%)',
              }}
              className="absolute inset-0 rounded-r-2xl envelope-flap-cotton border border-pink-200/75 overflow-hidden shadow-[-8px_6px_18px_-6px_rgba(32,10,26,0.35)]"
            >
              <div className="absolute inset-0 cotton-grain-overlay opacity-90" />
              <div className="absolute inset-0 bg-gradient-to-r from-white/25 via-pink-100/15 to-rose-950/18" />
              <div className="absolute inset-2.5 rounded-lg border border-[#e3c378]/40" />
            </div>
          </motion.div>

          {/* 3B. RIGHT SIDE ORIGAMI FLAP */}
          <motion.div
            initial={{ rotateY: 0, opacity: 0 }}
            animate={{
              rotateY: [0, 0, -174],
              opacity: [0, 1, 1],
            }}
            transition={{
              duration: 1.72,
              times: [0, 0.62, 1],
              ease: [0.3, 0.05, 0.2, 1],
            }}
            style={{
              transformOrigin: 'left center',
              transformStyle: 'preserve-3d',
              zIndex: 40,
            }}
            className="absolute top-0 bottom-0 right-0 w-1/2 pointer-events-none will-change-transform"
          >
            <div
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
              className="absolute inset-0 rounded-r-2xl envelope-cotton-body border border-pink-200/65 overflow-hidden shadow-[-6px_0_16px_-6px_rgba(32,10,26,0.35)]"
            >
              <div className="absolute inset-0 cotton-grain-overlay opacity-90" />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(245deg, rgba(255,255,255,0.22) 0%, rgba(192,132,252,0.14) 55%, rgba(45,10,36,0.24) 100%)',
                }}
              />
            </div>
            <div
              style={{
                transform: 'rotateY(180deg)',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                clipPath: 'polygon(0 10%, 100% 0, 100% 100%, 0 90%)',
              }}
              className="absolute inset-0 rounded-l-2xl envelope-flap-cotton border border-pink-200/75 overflow-hidden shadow-[8px_6px_18px_-6px_rgba(32,10,26,0.35)]"
            >
              <div className="absolute inset-0 cotton-grain-overlay opacity-90" />
              <div className="absolute inset-0 bg-gradient-to-l from-white/28 via-purple-100/15 to-rose-950/18" />
              <div className="absolute inset-2.5 rounded-lg border border-[#e3c378]/45" />
            </div>
          </motion.div>

          {/* 4. DAINTY LUMINOUS ROSE-VIOLET SPARK */}
          <motion.div
            initial={{ opacity: 0, scale: 0.15 }}
            animate={{
              opacity: [0, 0, 0.78, 0.58, 0],
              scale: [0.15, 0.2, 0.9, 1.1, 0.5],
            }}
            transition={{
              duration: 2.48,
              times: [0, 0.62, 0.8, 0.9, 1],
              ease: [0.16, 1, 0.3, 1],
            }}
            className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none will-change-transform"
          >
            <div
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,244,252,0.92) 0%, rgba(244,114,182,0.58) 34%, rgba(168,85,247,0.28) 58%, transparent 78%)',
              }}
            />
          </motion.div>
        </div>

        {/* 3. BOTTOM FOLD FLAP — Hinges upward along its top crease */}
        <motion.div
          initial={{ rotateX: 0 }}
          animate={{ rotateX: 176 }}
          transition={{
            duration: 0.78,
            delay: 0.34,
            ease: [0.32, 0.04, 0.2, 1],
          }}
          style={{
            transformOrigin: 'top center',
            transformStyle: 'preserve-3d',
            zIndex: 25,
          }}
          className="relative w-full will-change-transform"
        >
          {/* Printed Front Face of Bottom Section */}
          <div
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
            className="relative rounded-b-2xl sm:rounded-b-3xl paper-texture text-[#2e1522] border-x border-b border-pink-200/80 px-6 pt-5 pb-7 sm:px-12 sm:pt-6 sm:pb-9 overflow-hidden shadow-[0_14px_32px_-10px_rgba(0,0,0,0.45)]"
          >
            <div className="absolute inset-x-2.5 sm:inset-x-3.5 top-0 bottom-2.5 sm:bottom-3.5 rounded-b-xl sm:rounded-b-2xl border-x border-b border-[#e5c378]/45 pointer-events-none" />
            <FloralSprig className="w-20 sm:w-28 absolute -bottom-2 -left-2 opacity-60 pointer-events-none" />
            <p className="relative font-handwritten text-[1.32rem] sm:text-[1.58rem] leading-[1.6] text-[#351624] line-clamp-2">
              {paragraphs[3]}
            </p>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.36 }}
              transition={{ duration: 0.58, delay: 0.4 }}
              className="absolute inset-0 pointer-events-none bg-gradient-to-t from-rose-950/28 via-transparent to-transparent"
            />
          </div>

          {/* Cotton Stationery Back Face of Bottom Flap */}
          <div
            style={{
              transform: 'rotateX(180deg)',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
            className="absolute inset-0 rounded-t-2xl sm:rounded-t-3xl envelope-flap-cotton border border-pink-200/70 overflow-hidden shadow-[0_-8px_20px_-6px_rgba(32,10,26,0.3)]"
          >
            <div className="absolute inset-0 cotton-grain-overlay opacity-90" />
            <div className="absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-rose-950/16" />
            <div className="absolute inset-3 rounded-xl border border-[#e3c378]/40 pointer-events-none" />
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export const LetterWrapSequence = React.memo(LetterWrapSequenceInner);
