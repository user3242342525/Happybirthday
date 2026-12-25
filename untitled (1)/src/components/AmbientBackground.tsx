import React, { useMemo, useRef, useEffect } from 'react';

interface Petal {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  sway: number;
  rotation: number;
  hue: 'pink' | 'lavender' | 'blush';
}

interface FloatingHeart {
  id: number;
  left: string;
  top: string;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

interface AmbientBackgroundProps {
  isLetterOpen: boolean;
  isSlowed?: boolean;
  isPaused?: boolean;
  isMobilePerf?: boolean;
}

const AmbientBackgroundInner: React.FC<AmbientBackgroundProps> = ({
  isLetterOpen,
  isSlowed = false,
  isPaused = false,
  isMobilePerf = false,
}) => {
  const particleLayerRef = useRef<HTMLDivElement | null>(null);

  // Single lightweight playback-rate adjustment (no 60fps getAnimations polling loop)
  useEffect(() => {
    const container = particleLayerRef.current;
    if (!container || typeof container.getAnimations !== 'function') return;
    const targetRate = isSlowed ? 0.38 : 1.0;
    try {
      const anims = container.getAnimations({ subtree: true });
      for (const anim of anims) {
        anim.playbackRate = targetRate;
      }
    } catch {
      // Gracefully ignore if browser restricts playbackRate
    }
  }, [isSlowed]);

  const petals = useMemo<Petal[]>(() => {
    const count = isMobilePerf ? 9 : 18;
    const hues: Array<'pink' | 'lavender' | 'blush'> = ['pink', 'lavender', 'blush'];
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${(i * (isMobilePerf ? 10.7 : 5.4) + 4) % 94}%`,
      size: 11 + (i % 4) * 3,
      duration: 14 + (i % 6) * 2.4,
      delay: -((i * 1.75) % 14),
      sway: (i % 2 === 0 ? 1 : -1) * (20 + (i % 4) * 8),
      rotation: (i * 49) % 360,
      hue: hues[i % hues.length],
    }));
  }, [isMobilePerf]);

  const ambientHearts = useMemo<FloatingHeart[]>(() => {
    const count = isMobilePerf ? 5 : 11;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${8 + ((i * (isMobilePerf ? 18.5 : 8.7)) % 84)}%`,
      top: `${14 + ((i * 16.3) % 72)}%`,
      size: 13 + (i % 3) * 4,
      duration: 5.8 + (i % 4) * 1.3,
      delay: -((i * 0.95) % 5),
      opacity: 0.22 + (i % 3) * 0.09,
    }));
  }, [isMobilePerf]);

  return (
    <div
      className={`fixed inset-0 pointer-events-none overflow-hidden z-0 ${
        isPaused ? 'ambient-paused' : ''
      }`}
      aria-hidden="true"
    >
      {/* Deep evening background with pre-feathered pink & purple lighting (ZERO CSS blur filters!) */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background:
            'radial-gradient(ellipse 82% 52% at 50% 6%, rgba(244,114,182,0.22) 0%, rgba(217,70,239,0.09) 42%, transparent 74%), radial-gradient(ellipse 75% 54% at 30% 94%, rgba(192,132,252,0.2) 0%, rgba(236,72,153,0.08) 46%, transparent 76%), radial-gradient(ellipse 55% 50% at 92% 45%, rgba(251,113,133,0.14) 0%, rgba(168,85,247,0.07) 48%, transparent 76%), linear-gradient(180deg, #140c1c 0%, #1c1026 50%, #120919 100%)',
        }}
      />

      {/* Soft Breathing Romantic Atmosphere Layer (GPU transform/opacity only, zero blur) */}
      {!isMobilePerf && (
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            opacity: isLetterOpen ? 0.95 : 0.72,
            background:
              'radial-gradient(circle 420px at 50% 18%, rgba(244,114,182,0.14) 0%, rgba(192,132,252,0.06) 50%, transparent 78%)',
            animation: 'ambientOrbBreath 9s ease-in-out infinite',
          }}
        />
      )}

      {/* Drifting Petals & Floating Hearts (Pure translate3d + opacity, ZERO drop-shadow filters) */}
      <div
        ref={particleLayerRef}
        className="absolute inset-0 transition-opacity duration-700"
        style={{ opacity: isPaused ? 0.35 : isSlowed ? 0.68 : 1 }}
      >
        {petals.map((petal) => {
          const fillMap = {
            pink: '#fbcfe8',
            lavender: '#e9d5ff',
            blush: '#fecdd3',
          };
          return (
            <div
              key={`petal-${petal.id}`}
              style={
                {
                  left: petal.left,
                  width: petal.size,
                  height: petal.size * 1.35,
                  '--petal-sway': `${petal.sway}px`,
                  '--petal-rot': `${petal.rotation}deg`,
                  animation: `ambientPetalFall ${petal.duration}s linear ${petal.delay}s infinite`,
                } as React.CSSProperties
              }
              className="absolute top-0 will-change-transform"
            >
              <svg viewBox="0 0 24 32" fill="none" className="w-full h-full">
                <path
                  d="M12 1C6.5 6.5 2 13.5 2 20.5C2 26.8 6.5 31 12 31C17.5 31 22 26.8 22 20.5C22 13.5 17.5 6.5 12 1Z"
                  fill={fillMap[petal.hue]}
                  fillOpacity="0.68"
                />
                <path
                  d="M12 6C12 13 12 21 12 28"
                  stroke="#ffffff"
                  strokeOpacity="0.35"
                  strokeWidth="0.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          );
        })}

        {ambientHearts.map((heart) => (
          <div
            key={`heart-${heart.id}`}
            style={
              {
                left: heart.left,
                top: heart.top,
                width: heart.size,
                height: heart.size,
                '--heart-drift-x': `${heart.id % 2 === 0 ? 8 : -8}px`,
                '--heart-opacity': isLetterOpen
                  ? Math.min(0.62, heart.opacity * 1.32)
                  : heart.opacity,
                animation: `ambientHeartFloat ${heart.duration}s ease-in-out ${heart.delay}s infinite`,
              } as React.CSSProperties
            }
            className="absolute will-change-transform"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-full h-full text-pink-300/80"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AmbientBackground = React.memo(AmbientBackgroundInner);
