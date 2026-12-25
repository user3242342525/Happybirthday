import React from 'react';

export const FloralSprig: React.FC<{ className?: string; flip?: boolean }> = React.memo(
  ({ className = '', flip = false }) => (
    <svg
      viewBox="0 0 180 90"
      fill="none"
      className={`${className} ${flip ? 'scale-x-[-1]' : ''}`}
      aria-hidden="true"
    >
      {/* Delicate fine-line botanical stem */}
      <path
        d="M14 74C52 63 98 44 162 18"
        stroke="#C69589"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.6"
      />
      <path
        d="M58 57C50 44 38 36 24 35"
        stroke="#C69589"
        strokeWidth="1"
        strokeLinecap="round"
        strokeOpacity="0.48"
      />
      <path
        d="M104 40C108 28 118 20 132 16"
        stroke="#C69589"
        strokeWidth="1"
        strokeLinecap="round"
        strokeOpacity="0.48"
      />

      {/* Translucent botanical leaves */}
      <path
        d="M66 53C63 42 71 32 82 33C79 44 73 50 66 53Z"
        fill="#E5B7C0"
        fillOpacity="0.45"
      />
      <path
        d="M91 46C97 54 109 55 118 49C109 42 99 42 91 46Z"
        fill="#D7A4B0"
        fillOpacity="0.4"
      />
      <path
        d="M124 31C122 22 128 14 138 15C136 23 130 28 124 31Z"
        fill="#E5B7C0"
        fillOpacity="0.45"
      />

      {/* Soft blush blossom 1 */}
      <g transform="translate(38, 29)" opacity="0.9">
        <ellipse cx="0" cy="-6.5" rx="4.5" ry="6" fill="#F9CEDB" />
        <ellipse cx="6.2" cy="-1.8" rx="4.5" ry="6" transform="rotate(72 6.2 -1.8)" fill="#F3BACB" />
        <ellipse cx="3.8" cy="5.5" rx="4.5" ry="6" transform="rotate(144 3.8 5.5)" fill="#F9CEDB" />
        <ellipse cx="-3.8" cy="5.5" rx="4.5" ry="6" transform="rotate(216 -3.8 5.5)" fill="#F3BACB" />
        <ellipse cx="-6.2" cy="-1.8" rx="4.5" ry="6" transform="rotate(288 -6.2 -1.8)" fill="#F9CEDB" />
        <circle cx="0" cy="0" r="2.8" fill="#E3BE6A" />
      </g>

      {/* Soft blush blossom 2 */}
      <g transform="translate(106, 26) scale(0.76)" opacity="0.88">
        <ellipse cx="0" cy="-6.5" rx="4.5" ry="6" fill="#FBD8E6" />
        <ellipse cx="6.2" cy="-1.8" rx="4.5" ry="6" transform="rotate(72 6.2 -1.8)" fill="#F4BDD1" />
        <ellipse cx="3.8" cy="5.5" rx="4.5" ry="6" transform="rotate(144 3.8 5.5)" fill="#FBD8E6" />
        <ellipse cx="-3.8" cy="5.5" rx="4.5" ry="6" transform="rotate(216 -3.8 5.5)" fill="#F4BDD1" />
        <ellipse cx="-6.2" cy="-1.8" rx="4.5" ry="6" transform="rotate(288 -6.2 -1.8)" fill="#FBD8E6" />
        <circle cx="0" cy="0" r="2.8" fill="#E3BE6A" />
      </g>

      {/* Minimal buds */}
      <circle cx="152" cy="19" r="3.6" fill="#F2B8C9" fillOpacity="0.82" />
      <circle cx="143" cy="28" r="2.8" fill="#F9D5E4" fillOpacity="0.78" />
      <circle cx="25" cy="54" r="3.2" fill="#F6C8D6" fillOpacity="0.78" />
    </svg>
  )
);

/**
 * Hand-poured organic molten champagne-gold wax seal with irregular rim,
 * recessed circular stamp lip, specular highlight, and embossed heart emblem.
 * Uses pure vector gradients (zero CSS blur / SVG filter passes) for 60fps mobile compositing.
 */
export const WaxSealEmblem: React.FC<{ isBroken?: boolean }> = React.memo(({ isBroken = false }) => (
  <div
    className={`relative w-[84px] h-[84px] sm:w-[96px] sm:h-[96px] flex items-center justify-center select-none transition-transform duration-300 ${
      isBroken ? 'scale-95' : 'group-hover:scale-[1.04]'
    }`}
  >
    {/* Pre-feathered grounded cast shadow directly onto the cotton paper flap (zero CSS blur) */}
    <div
      className="absolute -inset-0.5 translate-y-2 rounded-full pointer-events-none"
      style={{
        background:
          'radial-gradient(circle, rgba(68,26,42,0.44) 0%, rgba(68,26,42,0.22) 44%, rgba(68,26,42,0.06) 66%, transparent 78%)',
      }}
    />

    <svg
      viewBox="0 0 120 120"
      className="relative w-full h-full overflow-visible"
      aria-hidden="true"
    >
      <defs>
        {/* Outer poured molten gold wax gradient */}
        <radialGradient id="wax-outer-gold" cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#fdf3cf" />
          <stop offset="28%" stopColor="#e8c86e" />
          <stop offset="66%" stopColor="#c49732" />
          <stop offset="92%" stopColor="#946c19" />
          <stop offset="100%" stopColor="#7c5710" />
        </radialGradient>

        {/* Raised rim bevel highlight around the stamp edge */}
        <linearGradient id="wax-rim-bevel" x1="18%" y1="12%" x2="82%" y2="88%">
          <stop offset="0%" stopColor="#fff9e2" stopOpacity="0.88" />
          <stop offset="45%" stopColor="#e8c66b" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#694608" stopOpacity="0.72" />
        </linearGradient>

        {/* Recessed stamped well inside the wax seal */}
        <radialGradient id="wax-well-gold" cx="62%" cy="66%" r="68%">
          <stop offset="0%" stopColor="#e4c162" />
          <stop offset="52%" stopColor="#bb8e2a" />
          <stop offset="88%" stopColor="#8d6514" />
          <stop offset="100%" stopColor="#724f0c" />
        </radialGradient>

        {/* Subtle metallic sheen for embossed heart */}
        <linearGradient id="wax-heart-gold" x1="25%" y1="15%" x2="80%" y2="90%">
          <stop offset="0%" stopColor="#fff7da" />
          <stop offset="52%" stopColor="#e9c871" />
          <stop offset="100%" stopColor="#b08120" />
        </linearGradient>
      </defs>

      {/* Organic hand-poured melted wax silhouette (irregular natural edge) */}
      <path
        d="M60 7 C71 6, 82 10, 91 16 C99 22, 108 29, 111 41 C114 52, 113 64, 109 75 C105 86, 98 97, 88 104 C77 110, 66 113, 54 112 C42 111, 30 107, 21 98 C13 90, 8 79, 7 67 C6 55, 8 42, 14 32 C20 21, 30 14, 41 10 C48 8, 54 7.5, 60 7 Z"
        fill="url(#wax-outer-gold)"
      />

      {/* Soft glossy melted rim highlight on upper-left ridge */}
      <path
        d="M21 37 C27 22, 43 13, 62 12 C76 11.5, 89 17, 97 27"
        fill="none"
        stroke="#fff8df"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeOpacity="0.52"
      />

      {/* Outer pressed stamp lip (thick organic wax ring) */}
      <circle
        cx="60"
        cy="60"
        r="39.5"
        fill="none"
        stroke="url(#wax-rim-bevel)"
        strokeWidth="5.5"
      />

      {/* Recessed stamped interior */}
      <circle cx="60" cy="60" r="35.5" fill="url(#wax-well-gold)" />

      {/* Delicate double hairline filigree inside the wax stamp */}
      <circle
        cx="60"
        cy="60"
        r="31.5"
        fill="none"
        stroke="#fcebb6"
        strokeWidth="0.9"
        strokeOpacity="0.48"
      />
      <circle
        cx="60"
        cy="60"
        r="34.5"
        fill="none"
        stroke="#5d3c06"
        strokeWidth="1.2"
        strokeOpacity="0.45"
      />

      {/* Embossed sculpted heart center insignia (zero SVG filter shadow: crisp offset depth path) */}
      <g>
        <path
          d="M60 79.3 L57.4 76.9 C48.2 68.6 42.2 63.1 42.2 56.4 C42.2 50.9 46.5 46.6 52 46.6 C55.1 46.6 58 48.1 60 50.4 C62 48.1 64.9 46.6 68 46.6 C73.5 46.6 77.8 50.9 77.8 56.4 C77.8 63.1 71.8 68.6 62.6 76.9 L60 79.3 Z"
          fill="#5b3b06"
          fillOpacity="0.45"
        />
        <path
          d="M60 77.5 L57.4 75.1 C48.2 66.8 42.2 61.3 42.2 54.6 C42.2 49.1 46.5 44.8 52 44.8 C55.1 44.8 58 46.3 60 48.6 C62 46.3 64.9 44.8 68 44.8 C73.5 44.8 77.8 49.1 77.8 54.6 C77.8 61.3 71.8 66.8 62.6 75.1 L60 77.5 Z"
          fill="url(#wax-heart-gold)"
        />
        {/* Subtle top highlight on the sculpted heart */}
        <path
          d="M46.5 53.5 C46.8 50.2 49.2 48 52.2 48"
          fill="none"
          stroke="#fffdf0"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeOpacity="0.65"
        />
      </g>
    </svg>
  </div>
));
