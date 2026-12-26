import React from 'react';
import foodfuelLogoPine from '../../assets/foodfuel-logo-pine.png';

/* Reusable cute burgundy sneaker */
function Sneaker({ cx, cy, flip = false }) {
  return (
    <g transform={flip ? `translate(${cx * 2}, 0) scale(-1, 1)` : undefined}>
      {/* Rubber sole */}
      <ellipse cx={cx + 3} cy={cy + 8} rx="13.5" ry="4.6" fill="#fff8f0" stroke="#4b261b" strokeWidth="2.1" />
      {/* Burgundy upper */}
      <path
        d={`M ${cx - 10} ${cy + 7} C ${cx - 11} ${cy - 4}, ${cx - 2} ${cy - 8}, ${cx + 5} ${cy - 5} C ${cx + 12} ${cy - 2}, ${cx + 16} ${cy + 2}, ${cx + 15.5} ${cy + 7} Z`}
        fill="#8a2340"
        stroke="#4b261b"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {/* White toe cap */}
      <path
        d={`M ${cx + 6} ${cy + 7} C ${cx + 6.5} ${cy + 1}, ${cx + 13} ${cy + 0.5}, ${cx + 15.5} ${cy + 7} Z`}
        fill="#fff8f0"
        stroke="#4b261b"
        strokeWidth="1.6"
      />
      {/* Laces */}
      <line x1={cx - 1} y1={cy - 1.5} x2={cx + 3.5} y2={cy - 0.5} stroke="#fff8f0" strokeWidth="1.8" strokeLinecap="round" />
      <line x1={cx + 1.5} y1={cy + 2} x2={cx + 5.5} y2={cy + 2.5} stroke="#fff8f0" strokeWidth="1.8" strokeLinecap="round" />
      {/* Heel highlight */}
      <path d={`M ${cx - 7.5} ${cy + 2} C ${cx - 7} ${cy - 2}, ${cx - 3.5} ${cy - 4}, ${cx - 1} ${cy - 4}`} stroke="#f5a5b8" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.55" />
    </g>
  );
}

/* Reusable glossy kawaii white glove hand */
function GloveHand({ cx, cy }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r="7.2" fill="#fffaf3" stroke="#4b261b" strokeWidth="2.2" />
      <ellipse cx={cx - 2} cy={cy - 2} rx="2.2" ry="1.4" fill="#ffffff" />
    </g>
  );
}

/* Reusable soft peach-pink blush cheeks */
function BlushCheeks({ lx, rx, y, puffed = false }) {
  const rxSize = puffed ? 10.5 : 7.5;
  const rySize = puffed ? 7.8 : 4.8;
  return (
    <g>
      <ellipse
        className="m-cheek-l"
        cx={lx}
        cy={y}
        rx={rxSize}
        ry={rySize}
        fill="#ff8da1"
        opacity={puffed ? 0.85 : 0.62}
      />
      <ellipse
        className="m-cheek-r"
        cx={rx}
        cy={y}
        rx={rxSize}
        ry={rySize}
        fill="#ff8da1"
        opacity={puffed ? 0.85 : 0.62}
      />
    </g>
  );
}

/* FoodFuel real pear logo */
export function FoodFuelLogo() {
  return (
    <div className="as-logo-lockup">
      <img src={foodfuelLogoPine} alt="FoodFuel" className="as-brand-logo-img" />
    </div>
  );
}

/* 1. BURGER MASCOT — Happy, confident, waving right hand, bouncy sneakers */
export function BurgerMascot({ className = '', expression = 'happy', svgRef }) {
  return (
    <svg
      ref={svgRef}
      viewBox="0 0 180 185"
      className={`as-mascot as-mascot-burger ${className}`}
      role="img"
      aria-label="Cute smiling burger character waving"
    >
      <defs>
        <radialGradient id="bBunTop" cx="40%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ffcb7a" />
          <stop offset="55%" stopColor="#e8943c" />
          <stop offset="100%" stopColor="#b86122" />
        </radialGradient>
        <linearGradient id="bBunBot" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f0a850" />
          <stop offset="100%" stopColor="#be6e27" />
        </linearGradient>
        <linearGradient id="bPatty" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#7a3b20" />
          <stop offset="100%" stopColor="#4c200f" />
        </linearGradient>
      </defs>

      {/* Floor shadow */}
      <ellipse className="m-shadow" cx="90" cy="171" rx="46" ry="9" fill="rgba(75,38,27,0.16)" />

      {/* Celebration rays */}
      {expression === 'celebrate' && (
        <g className="m-rays" stroke="#f0a838" strokeWidth="4" strokeLinecap="round">
          <line x1="56" y1="22" x2="48" y2="10" />
          <line x1="90" y1="15" x2="90" y2="4" />
          <line x1="124" y1="22" x2="132" y2="10" />
        </g>
      )}

      {/* Left leg */}
      <g className="m-leg-l">
        <path d="M 74 128 C 72 142, 70 150, 68 159" stroke="#5b2d1b" strokeWidth="7" strokeLinecap="round" fill="none" />
        <Sneaker cx={65} cy={159} flip />
      </g>
      {/* Right leg */}
      <g className="m-leg-r">
        <path d="M 106 128 C 108 142, 111 150, 113 159" stroke="#5b2d1b" strokeWidth="7" strokeLinecap="round" fill="none" />
        <Sneaker cx={116} cy={159} />
      </g>

      <g className="m-body">
        {/* Left arm (hip / confident bounce) */}
        <g className="m-arm-l">
          <path d="M 38 96 C 22 92, 16 105, 22 114" stroke="#5b2d1b" strokeWidth="6.5" strokeLinecap="round" fill="none" />
          <GloveHand cx={23} cy={115} />
        </g>

        {/* Right arm (waving high!) */}
        <g className="m-arm-r">
          <path d="M 142 94 C 158 84, 166 64, 158 48" stroke="#5b2d1b" strokeWidth="6.5" strokeLinecap="round" fill="none" />
          <GloveHand cx={157} cy={46} />
        </g>

        {/* Bottom bun */}
        <path
          d="M 40 116 C 40 135, 140 135, 140 116 L 138 110 L 42 110 Z"
          fill="url(#bBunBot)"
          stroke="#4b261b"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Patty */}
        <rect x="33" y="96" width="114" height="19" rx="9.5" fill="url(#bPatty)" stroke="#4b261b" strokeWidth="2.8" />
        <path d="M 46 106 Q 60 109 72 105 Q 90 109 108 105 Q 124 108 134 105" stroke="#995232" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.55" />
        {/* Cheese slice */}
        <path
          d="M 38 92 L 142 92 L 140 99 L 116 100 L 98 111 L 82 99 L 40 99 Z"
          fill="#ffd24c"
          stroke="#4b261b"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Tomato slice */}
        <path d="M 38 86 L 142 86 C 144 92, 136 94, 90 94 C 44 94, 36 92, 38 86 Z" fill="#e84f3f" stroke="#4b261b" strokeWidth="2.2" />
        {/* Ruffled lettuce */}
        <path
          d="M 32 82 C 30 74, 42 74, 48 80 C 55 72, 68 74, 75 81 C 84 73, 98 73, 105 81 C 114 73, 128 73, 135 80 C 142 73, 152 75, 148 84 C 143 90, 128 89, 120 86 C 108 91, 95 88, 90 86 C 80 91, 66 89, 57 86 C 46 90, 35 88, 32 82 Z"
          fill="#78be42"
          stroke="#4b261b"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Top dome bun */}
        <path
          d="M 36 78 C 36 30, 144 30, 144 78 C 144 82, 36 82, 36 78 Z"
          fill="url(#bBunTop)"
          stroke="#4b261b"
          strokeWidth="2.9"
        />
        {/* Gloss highlight on bun */}
        <path d="M 55 48 C 65 39, 80 37, 94 38" stroke="#ffe5ad" strokeWidth="5.5" strokeLinecap="round" fill="none" opacity="0.55" />
        {/* Sesame seeds */}
        <g fill="#fff1cc" stroke="#b66b27" strokeWidth="0.8">
          <ellipse cx="64" cy="44" rx="4.2" ry="2.2" transform="rotate(-24 64 44)" />
          <ellipse cx="88" cy="39" rx="4.4" ry="2.2" transform="rotate(8 88 39)" />
          <ellipse cx="112" cy="44" rx="4.2" ry="2.2" transform="rotate(26 112 44)" />
          <ellipse cx="52" cy="56" rx="3.8" ry="2" transform="rotate(-32 52 56)" />
          <ellipse cx="127" cy="55" rx="3.8" ry="2" transform="rotate(30 127 55)" />
        </g>

        {/* Expressive kawaii face on top bun */}
        <BlushCheeks lx={58} rx={122} y={69} />
        <g className="m-eyes-open">
          <circle cx="71" cy="61" r="6.2" fill="#2b1610" />
          <circle cx="69" cy="58.8" r="2.3" fill="#ffffff" />
          <circle cx="73" cy="63" r="1" fill="#ffffff" />
          {/* Playful confident wink on right eye! */}
          <path d="M 103 61 C 106 55, 113 55, 116 61" stroke="#2b1610" strokeWidth="3.6" strokeLinecap="round" fill="none" />
        </g>
        <g className="m-eyes-blink" opacity="0">
          <path d="M 65 61 Q 71 65 77 61" stroke="#2b1610" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M 103 61 Q 109 65 115 61" stroke="#2b1610" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </g>
        {/* Happy wide smile */}
        <path d="M 81 67 C 83 77, 97 77, 99 67 Z" fill="#6b1d2f" stroke="#2b1610" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M 85 73 C 88 71, 92 71, 95 73 C 93 76, 87 76, 85 73 Z" fill="#ff849c" />
      </g>
    </svg>
  );
}

/* 2. MILKSHAKE MASCOT — Cute smiling frappe with whipped cream, drip, striped straw */
export function MilkshakeMascot({ className = '', expression = 'happy', svgRef }) {
  return (
    <svg
      ref={svgRef}
      viewBox="0 0 165 210"
      className={`as-mascot as-mascot-milkshake ${className}`}
      role="img"
      aria-label="Cute smiling chocolate milkshake character"
    >
      <defs>
        <linearGradient id="msCup" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#c78b64" />
          <stop offset="35%" stopColor="#e8b897" />
          <stop offset="80%" stopColor="#bd7c54" />
          <stop offset="100%" stopColor="#945a3a" />
        </linearGradient>
        <linearGradient id="msCream" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fffdf9" />
          <stop offset="100%" stopColor="#f5e2c9" />
        </linearGradient>
      </defs>

      <ellipse className="m-shadow" cx="82" cy="196" rx="40" ry="8.5" fill="rgba(75,38,27,0.16)" />

      {/* Legs */}
      <g className="m-leg-l">
        <path d="M 68 154 C 67 166, 65 175, 63 184" stroke="#5b2d1b" strokeWidth="6.5" strokeLinecap="round" fill="none" />
        <Sneaker cx={60} cy={184} flip />
      </g>
      <g className="m-leg-r">
        <path d="M 96 154 C 98 166, 100 175, 102 184" stroke="#5b2d1b" strokeWidth="6.5" strokeLinecap="round" fill="none" />
        <Sneaker cx={105} cy={184} />
      </g>

      <g className="m-body">
        {/* Striped straw */}
        <g transform="rotate(14 106 38)">
          <rect x="98" y="8" width="12" height="58" rx="4" fill="#fffaf3" stroke="#4b261b" strokeWidth="2.4" />
          <path d="M 98 18 L 110 24 M 98 30 L 110 36 M 98 42 L 110 48 M 98 54 L 110 59" stroke="#d93b4f" strokeWidth="4.2" />
        </g>

        {/* Little arms */}
        <g className="m-arm-l">
          <path d="M 48 112 C 32 108, 22 98, 22 86" stroke="#5b2d1b" strokeWidth="6" strokeLinecap="round" fill="none" />
          <GloveHand cx={22} cy={84} />
        </g>
        <g className="m-arm-r">
          <path d="M 116 112 C 132 108, 142 98, 142 86" stroke="#5b2d1b" strokeWidth="6" strokeLinecap="round" fill="none" />
          <GloveHand cx={142} cy={84} />
        </g>

        {/* Cup body */}
        <path
          d="M 43 74 L 121 74 L 109 156 C 108 162, 56 162, 55 156 Z"
          fill="url(#msCup)"
          stroke="#4b261b"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Cup shine stripe */}
        <path d="M 55 86 L 63 148" stroke="#ffe9d6" strokeWidth="5.5" strokeLinecap="round" opacity="0.48" />

        {/* Chocolate sauce drip */}
        <path
          d="M 42 73 C 42 66, 122 66, 122 73 L 121 82 C 117 94, 111 94, 108 82 C 105 76, 101 76, 98 86 C 95 98, 88 96, 86 84 C 84 78, 79 78, 76 89 C 72 101, 64 98, 62 84 C 60 77, 53 77, 50 86 C 47 93, 42 88, 42 80 Z"
          fill="#5c2d1c"
          stroke="#4b261b"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Whipped cream swirl */}
        <path
          d="M 46 70 C 44 58, 56 54, 62 54 C 60 44, 71 39, 78 39 C 79 29, 86 24, 92 31 C 99 36, 98 44, 105 46 C 115 48, 120 58, 118 70 Z"
          fill="url(#msCream)"
          stroke="#4b261b"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path d="M 60 58 C 72 52, 92 52, 104 58" stroke="#e8ccb0" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <path d="M 69 45 C 77 41, 88 41, 94 45" stroke="#e8ccb0" strokeWidth="2" strokeLinecap="round" fill="none" />

        {/* Plastic rim lid */}
        <rect x="38" y="68" width="88" height="8.5" rx="4.2" fill="#fffaf3" stroke="#4b261b" strokeWidth="2.4" />

        {/* Chocolate splash droplets */}
        {expression === 'celebrate' && (
          <g fill="#5c2d1c">
            <ellipse cx="38" cy="52" rx="4" ry="8" transform="rotate(-35 38 52)" />
            <ellipse cx="126" cy="54" rx="4" ry="8" transform="rotate(35 126 54)" />
          </g>
        )}

        {/* Face */}
        <BlushCheeks lx={59} rx={105} y={128} />
        <g className="m-eyes-open">
          <ellipse cx="69" cy="118" rx="5.6" ry="6.8" fill="#2b1610" />
          <circle cx="67.2" cy="115.5" r="2.2" fill="#ffffff" />
          <ellipse cx="95" cy="118" rx="5.6" ry="6.8" fill="#2b1610" />
          <circle cx="93.2" cy="115.5" r="2.2" fill="#ffffff" />
        </g>
        <g className="m-eyes-blink" opacity="0">
          <path d="M 63 118 Q 69 122 75 118" stroke="#2b1610" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M 89 118 Q 95 122 101 118" stroke="#2b1610" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </g>
        <path d="M 74 127 C 76 137, 88 137, 90 127 Z" fill="#6b1d2f" stroke="#2b1610" strokeWidth="2.1" strokeLinejoin="round" />
        <path d="M 78 133 C 80 131, 84 131, 86 133 C 84 136, 80 136, 78 133 Z" fill="#ff849c" />
      </g>
    </svg>
  );
}

/* 3. CAKE MASCOT — Cheerful layered cream slice with strawberry topper & chocolate drip */
export function CakeMascot({ className = '', expression = 'happy', svgRef }) {
  return (
    <svg
      ref={svgRef}
      viewBox="0 0 175 190"
      className={`as-mascot as-mascot-cake ${className}`}
      role="img"
      aria-label="Cute cheerful cake slice character with strawberry"
    >
      <defs>
        <linearGradient id="cSponge" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fff3dc" />
          <stop offset="100%" stopColor="#f3d7ad" />
        </linearGradient>
        <radialGradient id="cStraw" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ff6b6b" />
          <stop offset="70%" stopColor="#d92b40" />
          <stop offset="100%" stopColor="#9c162b" />
        </radialGradient>
      </defs>

      <ellipse className="m-shadow" cx="88" cy="176" rx="46" ry="8.5" fill="rgba(75,38,27,0.16)" />

      {/* Legs */}
      <g className="m-leg-l">
        <path d="M 72 138 C 70 148, 67 156, 64 164" stroke="#5b2d1b" strokeWidth="6.5" strokeLinecap="round" fill="none" />
        <Sneaker cx={60} cy={164} flip />
      </g>
      <g className="m-leg-r">
        <path d="M 104 138 C 107 148, 110 156, 113 164" stroke="#5b2d1b" strokeWidth="6.5" strokeLinecap="round" fill="none" />
        <Sneaker cx={116} cy={164} />
      </g>

      <g className="m-body">
        {/* Arms */}
        <g className="m-arm-l">
          <path d="M 38 106 C 22 100, 14 86, 18 72" stroke="#5b2d1b" strokeWidth="6.2" strokeLinecap="round" fill="none" />
          <GloveHand cx={18} cy={70} />
        </g>
        <g className="m-arm-r">
          <path d="M 138 106 C 154 100, 162 86, 158 72" stroke="#5b2d1b" strokeWidth="6.2" strokeLinecap="round" fill="none" />
          <GloveHand cx={158} cy={70} />
        </g>

        {/* Cream cake cube */}
        <rect x="37" y="68" width="102" height="72" rx="14" fill="url(#cSponge)" stroke="#4b261b" strokeWidth="2.8" />
        {/* Rich chocolate layer band */}
        <rect x="38.5" y="114" width="99" height="11" fill="#6d331d" />
        <line x1="38.5" y1="114" x2="137.5" y2="114" stroke="#4b261b" strokeWidth="1.8" />
        <line x1="38.5" y1="125" x2="137.5" y2="125" stroke="#4b261b" strokeWidth="1.8" />

        {/* Whipped cream top mound */}
        <path
          d="M 46 69 C 46 56, 62 52, 72 52 C 74 44, 102 44, 104 52 C 114 52, 130 56, 130 69 Z"
          fill="#fffaf0"
          stroke="#4b261b"
          strokeWidth="2.5"
        />

        {/* Strawberry on top */}
        <path d="M 88 26 C 85 20, 77 20, 74 26 C 80 28, 84 28, 88 26 Z" fill="#67a63a" stroke="#4b261b" strokeWidth="1.7" />
        <path d="M 88 26 C 91 20, 99 20, 102 26 C 96 28, 92 28, 88 26 Z" fill="#67a63a" stroke="#4b261b" strokeWidth="1.7" />
        <path
          d="M 88 26 C 102 26, 105 38, 96 51 C 92 56, 84 56, 80 51 C 71 38, 74 26, 88 26 Z"
          fill="url(#cStraw)"
          stroke="#4b261b"
          strokeWidth="2.3"
        />
        <g fill="#ffe9ad">
          <circle cx="83" cy="36" r="1.1" />
          <circle cx="92" cy="36" r="1.1" />
          <circle cx="87.5" cy="43" r="1.1" />
          <circle cx="83" cy="45" r="0.9" />
          <circle cx="92" cy="45" r="0.9" />
        </g>

        {/* Chocolate drip over top edge */}
        <path
          d="M 37 72 C 37 62, 139 62, 139 72 L 139 81 C 134 90, 128 90, 125 79 C 122 73, 117 73, 115 84 C 112 96, 105 95, 102 82 C 99 74, 92 75, 89 83 C 86 92, 79 91, 76 80 C 73 73, 66 74, 63 85 C 60 95, 52 94, 50 81 C 47 74, 41 78, 37 83 Z"
          fill="#69311d"
          stroke="#4b261b"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Happy face */}
        <BlushCheeks lx={58} rx={118} y={102} />
        <g className="m-eyes-open">
          {expression === 'celebrate' ? (
            <>
              <path d="M 62 96 C 65 89, 73 89, 76 96" stroke="#2b1610" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M 100 96 C 103 89, 111 89, 114 96" stroke="#2b1610" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            </>
          ) : (
            <>
              <path d="M 62 97 C 65 90, 73 90, 76 97" stroke="#2b1610" strokeWidth="3.4" strokeLinecap="round" fill="none" />
              <path d="M 100 97 C 103 90, 111 90, 114 97" stroke="#2b1610" strokeWidth="3.4" strokeLinecap="round" fill="none" />
            </>
          )}
        </g>
        <path d="M 79 99 C 81 110, 95 110, 97 99 Z" fill="#6b1d2f" stroke="#2b1610" strokeWidth="2.1" strokeLinejoin="round" />
        <path d="M 83 105 C 86 103, 90 103, 93 105 C 91 108, 85 108, 83 105 Z" fill="#ff849c" />
      </g>
    </svg>
  );
}

/* 4. CUPCAKE MASCOT — THE COMEDY STAR! Supports happy / curious / determined / exhausted */
export function CupcakeMascot({ className = '', expression = 'happy', svgRef }) {
  const isDetermined = expression === 'determined';
  const isExhausted = expression === 'exhausted';
  const isCurious = expression === 'curious';

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 180 195"
      className={`as-mascot as-mascot-cupcake ${className}`}
      role="img"
      aria-label="Tiny cute pink cupcake character pulling the login card"
    >
      <defs>
        <radialGradient id="cpFrost" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ffd1df" />
          <stop offset="58%" stopColor="#f58aa8" />
          <stop offset="100%" stopColor="#d15b7c" />
        </radialGradient>
        <linearGradient id="cpWrapper" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f59eb0" />
          <stop offset="50%" stopColor="#ffd2da" />
          <stop offset="100%" stopColor="#e5869a" />
        </linearGradient>
        <radialGradient id="cpCherry" cx="35%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#ff6e7f" />
          <stop offset="70%" stopColor="#cf203d" />
          <stop offset="100%" stopColor="#8d1228" />
        </radialGradient>
      </defs>

      <ellipse className="m-shadow" cx="88" cy="178" rx="40" ry="8.5" fill="rgba(75,38,27,0.17)" />

      {/* Curious "!" pop */}
      {isCurious && (
        <g className="m-exclaim">
          <circle cx="136" cy="28" r="14" fill="#fff8ee" stroke="#8a2340" strokeWidth="2.4" />
          <text x="136" y="34" textAnchor="middle" fill="#8a2340" fontSize="18" fontWeight="800" fontFamily="DM Sans, sans-serif">
            !
          </text>
        </g>
      )}

      {/* Sweat drops when determined or exhausted */}
      {(isDetermined || isExhausted) && (
        <g className="m-sweat">
          <path d="M 38 64 C 33 74, 34 81, 39 81 C 44 81, 45 74, 38 64 Z" fill="#8fd4ff" stroke="#2f6fa3" strokeWidth="1.8" />
          {isDetermined && (
            <path d="M 26 84 C 21 91, 22 97, 26 97 C 30 97, 31 91, 26 84 Z" fill="#8fd4ff" stroke="#2f6fa3" strokeWidth="1.5" />
          )}
        </g>
      )}

      {/* Exhausted dizzy stars */}
      {isExhausted && (
        <g className="m-dizzy-stars" fill="#f5b942" stroke="#4b261b" strokeWidth="1.2">
          <polygon points="56,22 59,28 65,28 60,32 62,38 56,34 50,38 52,32 47,28 53,28" />
          <polygon points="122,18 124,23 130,23 125,26 127,31 122,28 117,31 119,26 114,23 120,23" />
        </g>
      )}

      {/* Tiny feet/sneakers */}
      <g className="m-leg-l">
        <path d="M 73 144 C 70 156, 66 164, 62 167" stroke="#5b2d1b" strokeWidth="6.5" strokeLinecap="round" fill="none" />
        <Sneaker cx={58} cy={167} flip />
      </g>
      <g className="m-leg-r">
        <path d="M 103 144 C 106 156, 110 164, 114 167" stroke="#5b2d1b" strokeWidth="6.5" strokeLinecap="round" fill="none" />
        <Sneaker cx={116} cy={167} />
      </g>

      <g className="m-body">
        {/* Back/left arm */}
        <g className="m-arm-l">
          {isDetermined ? (
            <>
              <path d="M 122 108 C 142 104, 158 100, 168 96" stroke="#5b2d1b" strokeWidth="6.2" strokeLinecap="round" fill="none" />
              <GloveHand cx={169} cy={95} />
            </>
          ) : (
            <>
              <path d="M 48 114 C 34 114, 24 124, 26 135" stroke="#5b2d1b" strokeWidth="6.2" strokeLinecap="round" fill="none" />
              <GloveHand cx={26} cy={136} />
            </>
          )}
        </g>

        {/* Front/right arm */}
        <g className="m-arm-r">
          {isDetermined ? (
            <>
              <path d="M 128 118 C 146 116, 158 112, 169 109" stroke="#5b2d1b" strokeWidth="6.2" strokeLinecap="round" fill="none" />
              <GloveHand cx={170} cy={108} />
            </>
          ) : (
            <>
              <path d="M 126 114 C 140 114, 150 124, 148 135" stroke="#5b2d1b" strokeWidth="6.2" strokeLinecap="round" fill="none" />
              <GloveHand cx={148} cy={136} />
            </>
          )}
        </g>

        {/* Pleated cupcake wrapper */}
        <path
          d="M 46 106 L 128 106 L 118 148 C 117 152, 57 152, 56 148 Z"
          fill="url(#cpWrapper)"
          stroke="#4b261b"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <g stroke="#cb687e" strokeWidth="2.1" opacity="0.6">
          <line x1="63" y1="108" x2="67" y2="149" />
          <line x1="78" y1="108" x2="79" y2="149" />
          <line x1="94" y1="108" x2="94" y2="149" />
          <line x1="110" y1="108" x2="107" y2="149" />
        </g>

        {/* Swirled fluffy pink frosting dome */}
        <path
          d="M 39 102 C 32 88, 44 76, 52 74 C 48 58, 63 48, 72 48 C 72 34, 96 31, 102 45 C 118 46, 128 60, 123 73 C 136 78, 142 93, 134 104 C 128 112, 46 112, 39 102 Z"
          fill="url(#cpFrost)"
          stroke="#4b261b"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Swirl creases */}
        <path d="M 52 76 C 72 68, 102 68, 120 76" stroke="#c85374" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.55" />
        <path d="M 60 56 C 76 49, 98 49, 110 56" stroke="#ffdbe6" strokeWidth="3.2" strokeLinecap="round" fill="none" opacity="0.65" />

        {/* Sprinkles */}
        <rect x="52" y="64" width="6.5" height="2.6" rx="1.3" fill="#ffd24c" transform="rotate(-24 52 64)" />
        <rect x="112" y="62" width="6.5" height="2.6" rx="1.3" fill="#63d1b0" transform="rotate(28 112 62)" />
        <rect x="122" y="83" width="6.5" height="2.6" rx="1.3" fill="#fff8ee" transform="rotate(-18 122 83)" />

        {/* Cherry stem & cherry */}
        <path d="M 88 26 C 89 15, 96 10, 103 10" stroke="#5b7f30" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        <circle cx="88" cy="30" r="12.5" fill="url(#cpCherry)" stroke="#4b261b" strokeWidth="2.6" />
        <ellipse cx="83.5" cy="25" rx="3.8" ry="2.6" fill="#ffd6dc" transform="rotate(-22 83.5 25)" />

        {/* Cheeks (puff up big when determined!) */}
        <BlushCheeks lx={60} rx={116} y={96} puffed={isDetermined} />

        {/* Eyes & mouth per expression */}
        {isDetermined ? (
          <g>
            {/* Determined furrowed brows */}
            <line x1="65" y1="77" x2="79" y2="83" stroke="#2b1610" strokeWidth="3.4" strokeLinecap="round" />
            <line x1="111" y1="77" x2="97" y2="83" stroke="#2b1610" strokeWidth="3.4" strokeLinecap="round" />
            <ellipse cx="73" cy="87" rx="5.2" ry="5.5" fill="#2b1610" />
            <circle cx="75" cy="85.2" r="1.9" fill="#ffffff" />
            <ellipse cx="103" cy="87" rx="5.2" ry="5.5" fill="#2b1610" />
            <circle cx="105" cy="85.2" r="1.9" fill="#ffffff" />
            {/* Gritted/strained mouth + puffed cheeks */}
            <path d="M 81 97 C 84 94, 92 94, 95 97 C 93 102, 83 102, 81 97 Z" fill="#fffaf3" stroke="#2b1610" strokeWidth="2.2" />
            <line x1="82" y1="97.5" x2="94" y2="97.5" stroke="#2b1610" strokeWidth="1.5" />
          </g>
        ) : isExhausted ? (
          <g>
            {/* Tired droopy half-closed eyes */}
            <path d="M 65 88 C 68 92, 76 92, 79 88" stroke="#2b1610" strokeWidth="3.2" strokeLinecap="round" fill="none" />
            <path d="M 97 88 C 100 92, 108 92, 111 88" stroke="#2b1610" strokeWidth="3.2" strokeLinecap="round" fill="none" />
            <path d="M 66 81 L 78 78" stroke="#2b1610" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 110 81 L 98 78" stroke="#2b1610" strokeWidth="2.6" strokeLinecap="round" />
            {/* Panting mouth with tiny tongue */}
            <ellipse cx="88" cy="99" rx="7" ry="6.2" fill="#6b1d2f" stroke="#2b1610" strokeWidth="2" />
            <path d="M 84 101 C 86 99, 90 99, 92 101 C 92 107, 84 107, 84 101 Z" fill="#ff7a98" />
          </g>
        ) : (
          <g>
            <circle cx="72" cy="87" r="5.6" fill="#2b1610" />
            <circle cx="70" cy="84.8" r="2.1" fill="#ffffff" />
            <circle cx="104" cy="87" r="5.6" fill="#2b1610" />
            <circle cx="102" cy="84.8" r="2.1" fill="#ffffff" />
            {isCurious ? (
              <circle cx="88" cy="98" r="4.5" fill="#6b1d2f" stroke="#2b1610" strokeWidth="2" />
            ) : (
              <path d="M 81 94 C 83 102, 93 102, 95 94 Z" fill="#6b1d2f" stroke="#2b1610" strokeWidth="2" strokeLinejoin="round" />
            )}
          </g>
        )}
      </g>
    </svg>
  );
}
