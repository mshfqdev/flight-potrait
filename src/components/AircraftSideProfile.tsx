import React, { useId } from 'react';
import type { AircraftSpec, EngineStyle, WindshieldStyle, WingtipStyle } from '../types';
import { getAirlineLivery, type AirlineLivery } from '../data/liveryCatalog';

interface AircraftSideProfileProps {
  spec: AircraftSpec;
  airlineIcao: string | null;
  airlineName: string | null;
  heading: number | null;
}

interface AirframeGeometry {
  fuselagePath: string;
  tailPath: string;
  hStabPath: string;
  wingRootPath: string;
  tailClipBounds: { x: number; y: number; w: number; h: number };
  fuselageBounds: { left: number; right: number; top: number; bottom: number };
  titlePos: { x: number; y: number; size: number };
  windshieldPos: { x: number; y: number };
  wingtipPos: { x: number; y: number };
  windows: Array<{ xStart: number; count: number; y: number; spacing: number; h: number }>;
  doors: Array<{ x: number; y: number; h: number }>;
  engines: Array<{ x: number; y: number; w: number; h: number }>;
  isHighWing?: boolean;
  isTurboprop?: boolean;
  isLightProp?: boolean;
  isHeli?: boolean;
  isFighter?: boolean;
}

function getGeometry(spec: AircraftSpec): AirframeGeometry {
  const { shape, stretched } = spec;
  const s = stretched ? 18 : 0;

  if (shape === 'a380') {
    // Photorealistic Emirates A380 reference geometry (drawn facing RIGHT, flipped for westbound)
    return {
      fuselagePath:
        'M 54 103 C 76 92 108 77 148 77 L 468 77 C 504 77 536 90 554 109 C 559 115 556 125 542 129 C 520 135 486 136 446 136 L 154 136 C 110 136 74 121 50 109 Z',
      tailPath: 'M 72 95 L 26 16 L 64 16 L 130 81 Z',
      hStabPath: 'M 64 106 L 22 102 L 24 109 L 76 116 Z',
      wingRootPath: 'M 224 126 L 386 121 L 408 131 L 208 134 Z',
      tailClipBounds: { x: 24, y: 14, w: 112, h: 86 },
      fuselageBounds: { left: 50, right: 558, top: 77, bottom: 136 },
      titlePos: { x: 404, y: 103, size: 17 },
      windshieldPos: { x: 516, y: 103 },
      wingtipPos: { x: 248, y: 84 },
      windows: [
        { xStart: 146, count: 55, y: 88, spacing: 6.1, h: 3.1 },
        { xStart: 138, count: 58, y: 104, spacing: 6.1, h: 3.1 },
      ],
      doors: [
        { x: 144, y: 100, h: 16 },
        { x: 238, y: 100, h: 16 },
        { x: 344, y: 100, h: 16 },
        { x: 472, y: 100, h: 16 },
        { x: 186, y: 86, h: 12 },
        { x: 312, y: 86, h: 12 },
        { x: 438, y: 86, h: 12 },
      ],
      engines: [
        { x: 274, y: 126, w: 38, h: 18 },
        { x: 332, y: 129, w: 44, h: 21 },
      ],
    };
  }

  if (shape === 'b747') {
    return {
      fuselagePath:
        `M 54 108 C 78 99 112 94 152 94 L 348 94 C 372 94 388 76 412 76 L ${472 + s} 76 C ${504 + s} 76 ${534 + s} 92 ${552 + s} 111 C ${557 + s} 116 ${554 + s} 124 ${541 + s} 127 C ${518 + s} 133 482 133 444 133 L 154 133 C 110 133 74 120 50 112 Z`,
      tailPath: 'M 74 101 L 28 18 L 64 18 L 132 95 Z',
      hStabPath: 'M 66 111 L 24 107 L 26 113 L 78 119 Z',
      wingRootPath: 'M 228 124 L 392 120 L 412 129 L 214 131 Z',
      tailClipBounds: { x: 26, y: 16, w: 112, h: 86 },
      fuselageBounds: { left: 50, right: 556 + s, top: 76, bottom: 133 },
      titlePos: { x: 340, y: 109, size: 15 },
      windshieldPos: { x: 506 + s, y: 86 },
      wingtipPos: { x: 254, y: 92 },
      windows: [
        { xStart: 410, count: 14, y: 86, spacing: 6.2, h: 2.9 },
        { xStart: 146, count: 58, y: 104, spacing: 6.2, h: 3.0 },
      ],
      doors: [
        { x: 144, y: 101, h: 15 },
        { x: 248, y: 101, h: 15 },
        { x: 358, y: 101, h: 15 },
        { x: 480 + s, y: 101, h: 15 },
      ],
      engines: [
        { x: 272, y: 124, w: 36, h: 17 },
        { x: 332, y: 127, w: 42, h: 20 },
      ],
    };
  }

  if (shape === 'widebody' || shape === 'quadjet') {
    return {
      fuselagePath:
        `M 52 108 C 78 98 112 90 154 90 L ${468 + s} 90 C ${504 + s} 90 ${536 + s} 102 ${552 + s} 116 C ${556 + s} 121 ${553 + s} 128 ${540 + s} 131 C ${518 + s} 135 482 135 442 135 L 154 135 C 110 135 74 121 49 113 Z`,
      tailPath: 'M 76 100 L 34 22 L 68 22 L 132 91 Z',
      hStabPath: 'M 68 111 L 28 107 L 30 113 L 80 118 Z',
      wingRootPath: 'M 232 125 L 392 121 L 410 130 L 216 132 Z',
      tailClipBounds: { x: 32, y: 20, w: 106, h: 82 },
      fuselageBounds: { left: 49, right: 555 + s, top: 90, bottom: 135 },
      titlePos: { x: 406, y: 109, size: 15 },
      windshieldPos: { x: 512 + s, y: 101 },
      wingtipPos: { x: 256, y: 90 },
      windows: [{ xStart: 146, count: stretched ? 56 : 52, y: 102, spacing: 6.3, h: 3.1 }],
      doors: [
        { x: 142, y: 100, h: 16 },
        { x: 254, y: 100, h: 16 },
        { x: 368, y: 100, h: 16 },
        { x: 472 + s, y: 100, h: 16 },
      ],
      engines:
        shape === 'quadjet'
          ? [
              { x: 268, y: 125, w: 34, h: 16 },
              { x: 326, y: 127, w: 40, h: 19 },
            ]
          : [{ x: 320, y: 126, w: 48, h: 23 }],
    };
  }

  if (shape === 'turboprop') {
    return {
      fuselagePath:
        `M 96 108 C 120 100 148 96 182 96 L ${432 + s} 96 C ${464 + s} 96 ${492 + s} 107 ${506 + s} 120 C ${509 + s} 125 ${505 + s} 131 ${492 + s} 132 L 176 132 C 142 132 112 121 94 113 Z`,
      tailPath: 'M 110 102 L 76 28 L 104 28 L 146 97 Z',
      hStabPath: 'M 56 27 L 122 27 L 119 34 L 59 34 Z',
      wingRootPath: 'M 258 91 L 372 91 L 380 98 L 252 98 Z',
      tailClipBounds: { x: 74, y: 26, w: 76, h: 78 },
      fuselageBounds: { left: 94, right: 508 + s, top: 96, bottom: 132 },
      titlePos: { x: 340, y: 112, size: 13 },
      windshieldPos: { x: 468 + s, y: 105 },
      wingtipPos: { x: 280, y: 92 },
      windows: [{ xStart: 178, count: stretched ? 35 : 31, y: 106, spacing: 7.4, h: 3.1 }],
      doors: [
        { x: 162, y: 104, h: 16 },
        { x: 444 + s, y: 104, h: 15 },
      ],
      engines: [{ x: 292, y: 98, w: 56, h: 15 }],
      isHighWing: true,
      isTurboprop: true,
    };
  }

  if (shape === 'regional_jet' || shape === 'bizjet') {
    const isBiz = shape === 'bizjet';
    return {
      fuselagePath:
        'M 108 112 C 132 104 158 100 192 100 L 434 100 C 468 100 496 110 512 122 C 515 126 511 132 498 133 L 186 133 C 152 133 122 123 106 116 Z',
      tailPath: 'M 120 105 L 78 36 L 104 36 L 154 101 Z',
      hStabPath: 'M 58 35 L 122 35 L 118 42 L 62 42 Z',
      wingRootPath: 'M 278 126 L 374 123 L 388 130 L 268 132 Z',
      tailClipBounds: { x: 76, y: 34, w: 82, h: 72 },
      fuselageBounds: { left: 106, right: 514, top: 100, bottom: 133 },
      titlePos: { x: 346, y: 115, size: 12 },
      windshieldPos: { x: 472, y: 107 },
      wingtipPos: { x: 282, y: 100 },
      windows: [
        {
          xStart: 208,
          count: isBiz ? 8 : 26,
          y: 109,
          spacing: isBiz ? 24 : 8.2,
          h: isBiz ? 5.2 : 3.0,
        },
      ],
      doors: [{ x: 440, y: 107, h: 15 }],
      engines: [{ x: 152, y: 101, w: 48, h: 17 }],
    };
  }

  if (shape === 'light_prop') {
    return {
      fuselagePath: 'M 148 112 L 292 98 L 414 98 L 456 114 L 456 128 L 292 130 L 148 119 Z',
      tailPath: 'M 162 106 L 140 56 L 164 56 L 188 103 Z',
      hStabPath: 'M 142 110 L 176 110 L 176 115 L 142 115 Z',
      wingRootPath: 'M 288 92 L 386 92 L 386 99 L 288 99 Z',
      tailClipBounds: { x: 138, y: 54, w: 54, h: 54 },
      fuselageBounds: { left: 148, right: 456, top: 98, bottom: 130 },
      titlePos: { x: 256, y: 117, size: 10 },
      windshieldPos: { x: 374, y: 100 },
      wingtipPos: { x: 300, y: 92 },
      windows: [],
      doors: [],
      engines: [],
      isLightProp: true,
    };
  }

  if (shape === 'helicopter') {
    return {
      fuselagePath:
        'M 258 92 C 278 76 372 76 414 92 C 436 102 446 116 436 128 C 422 138 294 138 270 127 C 256 120 250 104 258 92 Z',
      tailPath: 'M 134 74 L 154 74 L 166 108 L 144 108 Z',
      hStabPath: 'M 148 100 L 274 98 L 274 111 L 148 108 Z',
      wingRootPath: '',
      tailClipBounds: { x: 132, y: 72, w: 38, h: 38 },
      fuselageBounds: { left: 252, right: 442, top: 76, bottom: 138 },
      titlePos: { x: 332, y: 118, size: 11 },
      windshieldPos: { x: 374, y: 86 },
      wingtipPos: { x: 0, y: 0 },
      windows: [],
      doors: [],
      engines: [],
      isHeli: true,
    };
  }

  if (shape === 'fighter') {
    return {
      fuselagePath: 'M 110 108 L 444 102 L 512 116 L 444 127 L 110 124 Z',
      tailPath: 'M 126 104 L 94 46 L 124 46 L 166 102 Z',
      hStabPath: '',
      wingRootPath: 'M 224 118 L 330 116 L 344 124 L 210 124 Z',
      tailClipBounds: { x: 92, y: 44, w: 78, h: 62 },
      fuselageBounds: { left: 110, right: 512, top: 102, bottom: 127 },
      titlePos: { x: 260, y: 118, size: 10 },
      windshieldPos: { x: 360, y: 100 },
      wingtipPos: { x: 0, y: 0 },
      windows: [],
      doors: [],
      engines: [],
      isFighter: true,
    };
  }

  // Narrowbody (A320 / A321 / B738 / B38M)
  return {
    fuselagePath:
      `M 82 110 C 106 101 138 95 176 95 L ${446 + s} 95 C ${478 + s} 95 ${506 + s} 105 ${522 + s} 118 C ${525 + s} 123 ${522 + s} 129 ${509 + s} 132 C ${488 + s} 135 456 135 420 135 L 172 135 C 134 135 100 123 79 115 Z`,
    tailPath: 'M 104 102 L 66 30 L 96 30 L 148 96 Z',
    hStabPath: 'M 94 113 L 60 109 L 62 115 L 106 120 Z',
    wingRootPath: 'M 254 126 L 376 122 L 392 130 L 240 132 Z',
    tailClipBounds: { x: 64, y: 28, w: 88, h: 76 },
    fuselageBounds: { left: 79, right: 524 + s, top: 95, bottom: 135 },
    titlePos: { x: 382, y: 112, size: 14 },
    windshieldPos: { x: 484 + s, y: 104 },
    wingtipPos: { x: 274, y: 95 },
    windows: [{ xStart: 164, count: stretched ? 44 : 39, y: 106, spacing: 6.9, h: 2.9 }],
    doors: [
      { x: 152, y: 104, h: 15 },
      { x: 298, y: 106, h: 11 },
      { x: 454 + s, y: 104, h: 15 },
    ],
    engines: [{ x: 312, y: 126, w: 42, h: 20 }],
  };
}

function renderClippedTailArtwork(livery: AirlineLivery, bounds: { x: number; y: number; w: number; h: number }) {
  const { x, y, w, h } = bounds;
  switch (livery.pattern) {
    case 'emirates':
      // Iconic flowing UAE flag ribbons on white tail (green, white, black, crimson edge)
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill="#ffffff" />
          {/* Flowing green ribbon */}
          <path d={`M${x} ${y + 2} C${x + w * 0.45} ${y + 18} ${x + w * 0.72} ${y + 34} ${x + w} ${y + 52} L${x + w} ${y + 68} C${x + w * 0.65} ${y + 46} ${x + w * 0.38} ${y + 32} ${x} ${y + 20} Z`} fill="#007a3d" />
          {/* Flowing black ribbon */}
          <path d={`M${x} ${y + 34} C${x + w * 0.4} ${y + 46} ${x + w * 0.68} ${y + 58} ${x + w} ${y + 74} L${x + w} ${y + 88} L${x} ${y + 54} Z`} fill="#111827" />
          {/* Bold sweeping red leading-edge ribbon */}
          <path d={`M${x + w * 0.25} ${y + 20} C${x + w * 0.56} ${y + 42} ${x + w * 0.78} ${y + 64} ${x + w + 8} ${y + h + 6} L${x + w * 0.84} ${y + h + 8} C${x + w * 0.62} ${y + 64} ${x + w * 0.42} ${y + 44} ${x + w * 0.14} ${y + 28} Z`} fill="#c8102e" />
        </g>
      );

    case 'airasia':
      // Pure AirAsia vibrant red tail with subtle crisp white curve
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill="#e11d24" />
          <path d={`M${x + w * 0.15} ${y + h * 0.75} Q${x + w * 0.55} ${y + h * 0.35} ${x + w} ${y + h * 0.55} L${x + w} ${y + h * 0.63} Q${x + w * 0.55} ${y + h * 0.45} ${x + w * 0.18} ${y + h * 0.82} Z`} fill="#ffffff" opacity="0.22" />
        </g>
      );

    case 'malaysia':
      // Deep navy tail with flowing crimson & royal-blue Wau Bulan ribbons
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill="#0b2241" />
          <path d={`M${x + 8} ${y + h * 0.78} C${x + w * 0.35} ${y + h * 0.35} ${x + w * 0.68} ${y + h * 0.22} ${x + w} ${y + h * 0.18} L${x + w} ${y + h * 0.36} C${x + w * 0.65} ${y + h * 0.4} ${x + w * 0.4} ${y + h * 0.55} ${x + 18} ${y + h * 0.85} Z`} fill="#d91f26" />
          <path d={`M${x + 16} ${y + h * 0.86} C${x + w * 0.46} ${y + h * 0.54} ${x + w * 0.7} ${y + h * 0.44} ${x + w} ${y + h * 0.42} L${x + w} ${y + h * 0.56} C${x + w * 0.72} ${y + h * 0.58} ${x + w * 0.5} ${y + h * 0.68} ${x + 28} ${y + h * 0.92} Z`} fill="#2563eb" />
        </g>
      );

    case 'sia':
      // Deep SIA navy tail with iconic golden bird/kris motif
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill="#10234d" />
          <path d={`M${x + w * 0.3} ${y + h * 0.34} L${x + w * 0.58} ${y + h * 0.26} L${x + w * 0.46} ${y + h * 0.56} L${x + w * 0.72} ${y + h * 0.52} L${x + w * 0.54} ${y + h * 0.74} L${x + w * 0.36} ${y + h * 0.66} Z`} fill="#e5a912" />
        </g>
      );

    case 'firefly':
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill="#f26522" />
          <path d={`M${x + w * 0.25} ${y + h * 0.3} Q${x + w * 0.65} ${y + h * 0.2} ${x + w * 0.85} ${y + h * 0.65} Q${x + w * 0.5} ${y + h * 0.5} ${x + w * 0.25} ${y + h * 0.3} Z`} fill="#facc15" />
        </g>
      );

    case 'batik':
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill="#4c1d95" />
          <path d={`M${x + w * 0.15} ${y + h * 0.35} L${x + w * 0.6} ${y + h * 0.12} L${x + w} ${y + h * 0.4} L${x + w * 0.55} ${y + h * 0.65} Z`} fill="#dc2626" opacity="0.88" />
          <path d={`M${x + w * 0.3} ${y + h * 0.7} L${x + w * 0.72} ${y + h * 0.48} L${x + w} ${y + h * 0.72} L${x + w * 0.62} ${y + h * 0.92} Z`} fill="#f59e0b" opacity="0.85" />
        </g>
      );

    case 'cathay':
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill="#006564" />
          <path d={`M${x + w * 0.2} ${y + h * 0.68} C${x + w * 0.42} ${y + h * 0.34} ${x + w * 0.68} ${y + h * 0.28} ${x + w * 0.85} ${y + h * 0.38} C${x + w * 0.62} ${y + h * 0.42} ${x + w * 0.45} ${y + h * 0.56} ${x + w * 0.3} ${y + h * 0.74} Z`} fill="#ffffff" />
        </g>
      );

    case 'scoot':
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill="#ffd400" />
          <circle cx={x + w * 0.56} cy={y + h * 0.5} r={w * 0.16} fill="#111827" opacity="0.16" />
        </g>
      );

    case 'thai':
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill="#4a148c" />
          <path d={`M${x + w * 0.2} ${y + h * 0.62} Q${x + w * 0.55} ${y + h * 0.28} ${x + w * 0.88} ${y + h * 0.44} Q${x + w * 0.55} ${y + h * 0.58} ${x + w * 0.2} ${y + h * 0.62} Z`} fill="#d81b60" />
          <circle cx={x + w * 0.54} cy={y + h * 0.46} r={w * 0.08} fill="#f59e0b" />
        </g>
      );

    case 'garuda':
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill="#0369a1" />
          <path d={`M${x} ${y + h * 0.3} C${x + w * 0.45} ${y + h * 0.22} ${x + w * 0.7} ${y + h * 0.48} ${x + w} ${y + h * 0.75} L${x + w} ${y + h} L${x} ${y + h * 0.55} Z`} fill="#14b8a6" opacity="0.88" />
        </g>
      );

    default:
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill={livery.tail} />
          <path d={`M${x + w * 0.28} ${y + h * 0.22} L${x + w * 0.68} ${y + h * 0.18} L${x + w * 0.48} ${y + h * 0.75} Z`} fill={livery.tailAccent} opacity="0.88" />
        </g>
      );
  }
}

function renderClippedFuselageLivery(livery: AirlineLivery, b: { left: number; right: number; top: number; bottom: number }) {
  const w = b.right - b.left;
  const h = b.bottom - b.top;
  const bellyY = b.bottom - h * 0.17;

  return (
    <g>
      {/* Belly shading (strictly inside fuselage clipPath) */}
      <rect x={b.left} y={bellyY} width={w} height={h * 0.22} fill={livery.belly} opacity="0.72" />

      {/* Airline-specific fuselage livery swooshes & cheatlines */}
      {livery.pattern === 'emirates' && (
        // Iconic crimson red sweep extending from the tail fin down onto the rear fuselage
        <path
          d={`M${b.left + 32} ${b.top - 4} C${b.left + 72} ${b.top + h * 0.35} ${b.left + 110} ${b.top + h * 0.72} ${b.left + 148} ${b.bottom - 3} L${b.left + 132} ${b.bottom} C${b.left + 94} ${b.top + h * 0.75} ${b.left + 56} ${b.top + h * 0.42} ${b.left + 18} ${b.top + 8} Z`}
          fill="#c8102e"
        />
      )}

      {livery.pattern === 'airasia' && (
        // Bold AirAsia red rear-tail sweep + sleek forward red accent
        <>
          <path
            d={`M${b.left} ${b.top} L${b.left + w * 0.34} ${b.top} C${b.left + w * 0.28} ${b.top + h * 0.55} ${b.left + w * 0.24} ${b.bottom} ${b.left + w * 0.16} ${b.bottom} L${b.left} ${b.bottom} Z`}
            fill="#e11d24"
          />
          <rect x={b.left} y={b.bottom - 5} width={w} height="5" fill="#e11d24" opacity="0.9" />
        </>
      )}

      {livery.pattern === 'malaysia' && (
        // Flowing Malaysia Airlines blue & red twin ribbon cheatline
        <>
          <path
            d={`M${b.left} ${b.top + h * 0.64} Q${b.left + w * 0.45} ${b.top + h * 0.56} ${b.right} ${b.top + h * 0.66} L${b.right} ${b.top + h * 0.73} Q${b.left + w * 0.45} ${b.top + h * 0.63} ${b.left} ${b.top + h * 0.71} Z`}
            fill="#0b2241"
          />
          <path
            d={`M${b.left} ${b.top + h * 0.73} Q${b.left + w * 0.45} ${b.top + h * 0.65} ${b.right} ${b.top + h * 0.74} L${b.right} ${b.top + h * 0.79} Q${b.left + w * 0.45} ${b.top + h * 0.70} ${b.left} ${b.top + h * 0.78} Z`}
            fill="#d91f26"
          />
        </>
      )}

      {livery.pattern === 'sia' && (
        // Signature SIA dark navy & gold double cheatline
        <>
          <rect x={b.left} y={b.top + h * 0.64} width={w} height="3.2" fill="#10234d" />
          <rect x={b.left} y={b.top + h * 0.71} width={w} height="2.6" fill="#e5a912" />
        </>
      )}

      {livery.pattern === 'scoot' && (
        // Iconic Scoot yellow rear & forward curved wave
        <>
          <path
            d={`M${b.left} ${b.top} L${b.left + w * 0.28} ${b.top} Q${b.left + w * 0.22} ${b.bottom} ${b.left + w * 0.1} ${b.bottom} L${b.left} ${b.bottom} Z`}
            fill="#ffd400"
          />
          <path
            d={`M${b.right - w * 0.24} ${b.top} L${b.right} ${b.top} L${b.right} ${b.bottom} L${b.right - w * 0.34} ${b.bottom} Q${b.right - w * 0.28} ${b.top + h * 0.45} ${b.right - w * 0.24} ${b.top} Z`}
            fill="#ffd400"
          />
        </>
      )}

      {livery.pattern === 'firefly' && (
        <path
          d={`M${b.left} ${b.top} L${b.left + w * 0.26} ${b.top} Q${b.left + w * 0.18} ${b.bottom} ${b.left + w * 0.08} ${b.bottom} L${b.left} ${b.bottom} Z`}
          fill="#f26522"
        />
      )}

      {livery.pattern === 'qatar' && (
        <path
          d={`M${b.left} ${b.top} L${b.left + w * 0.22} ${b.top} Q${b.left + w * 0.16} ${b.bottom} ${b.left + w * 0.05} ${b.bottom} L${b.left} ${b.bottom} Z`}
          fill="#5c0632"
        />
      )}

      {livery.pattern === 'klm' && (
        <>
          <rect x={b.left} y={b.top + h * 0.64} width={w} height="3" fill="#0c2340" />
          <rect x={b.left} y={b.top + h * 0.7} width={w} height={h * 0.34} fill="#ffffff" />
        </>
      )}

      {livery.pattern === 'dhl' && (
        <rect x={b.left} y={b.bottom - 6} width={w} height="6" fill="#d40511" />
      )}

      {livery.pattern === 'standard' && (
        <rect x={b.left} y={b.top + h * 0.68} width={w} height="2.4" fill={livery.stripe} opacity="0.72" />
      )}
    </g>
  );
}

function renderWindshield(style: WindshieldStyle, x: number, y: number) {
  switch (style) {
    case 'a350_mask':
      return (
        <g>
          <path
            d={`M${x - 5} ${y - 0.5} C${x + 8} ${y - 2.5} ${x + 22} ${y + 0.5} ${x + 31} ${y + 8} C${x + 23} ${y + 10.5} ${x + 6} ${y + 10} ${x - 4} ${y + 8} Z`}
            fill="#090d16"
          />
          <path d={`M${x} ${y + 1.5} L${x + 14} ${y + 1.5} L${x + 18} ${y + 6.5} L${x} ${y + 6.5} Z`} fill="#38bdf8" fillOpacity="0.26" />
        </g>
      );
    case 'b787_curved':
      return (
        <g>
          <path d={`M${x} ${y + 1} C${x + 10} ${y - 0.8} ${x + 21} ${y + 1.5} ${x + 27} ${y + 7.5} L${x + 2} ${y + 7.5} Z`} fill="#0f172a" />
          <line x1={x + 12} y1={y + 0.6} x2={x + 14} y2={y + 7.5} stroke="#cbd5e1" strokeWidth="0.8" />
        </g>
      );
    case 'b737_angular':
      return (
        <g>
          <path d={`M${x - 1} ${y + 2} L${x + 8} ${y} L${x + 19} ${y + 0.8} L${x + 26} ${y + 6.8} L${x + 8} ${y + 6.8} L${x - 1} ${y + 7.6} Z`} fill="#0f172a" />
          <line x1={x + 8} y1={y} x2={x + 8} y2={y + 6.8} stroke="#cbd5e1" strokeWidth="0.8" />
          <line x1={x + 16} y1={y + 0.8} x2={x + 18} y2={y + 6.8} stroke="#cbd5e1" strokeWidth="0.8" />
        </g>
      );
    case 'a380_low':
    case 'b747_upper':
    case 'turboprop':
    case 'bizjet':
    case 'a320_classic':
    default:
      return (
        <g>
          <path d={`M${x} ${y + 0.8} L${x + 16} ${y + 0.8} L${x + 24} ${y + 6.8} L${x} ${y + 6.8} Z`} fill="#0f172a" />
          <line x1={x + 8} y1={y + 0.8} x2={x + 8} y2={y + 6.8} stroke="#cbd5e1" strokeWidth="0.8" />
          <line x1={x + 15} y1={y + 0.8} x2={x + 18} y2={y + 6.8} stroke="#cbd5e1" strokeWidth="0.8" />
        </g>
      );
  }
}

function renderWingtip(style: WingtipStyle, x: number, y: number, color: string) {
  if (!x || !y) return null;
  switch (style) {
    case 'sharklet':
      return <path d={`M${x} ${y} C${x - 5} ${y - 7} ${x - 12} ${y - 14} ${x - 16} ${y - 19} L${x - 10} ${y - 19} C${x - 4} ${y - 12} ${x + 3} ${y - 5} ${x + 9} ${y} Z`} fill={color} opacity="0.92" />;
    case 'a350_curve':
      return <path d={`M${x} ${y} C${x - 3} ${y - 6} ${x - 11} ${y - 14} ${x - 21} ${y - 20} L${x - 15} ${y - 20} C${x - 5} ${y - 13} ${x + 3} ${y - 5} ${x + 10} ${y} Z`} fill={color} opacity="0.92" />;
    case 'blended':
      return <path d={`M${x} ${y} L${x - 11} ${y - 17} L${x - 6} ${y - 17} L${x + 7} ${y} Z`} fill={color} opacity="0.92" />;
    case 'split_scimitar':
      return (
        <g>
          <path d={`M${x} ${y} L${x - 11} ${y - 17} L${x - 6} ${y - 17} L${x + 7} ${y} Z`} fill={color} opacity="0.92" />
          <path d={`M${x + 1} ${y + 2} L${x - 7} ${y + 11} L${x - 3} ${y + 11} L${x + 6} ${y + 2} Z`} fill={color} opacity="0.86" />
        </g>
      );
    case 'raked':
      return <path d={`M${x} ${y} L${x - 20} ${y - 7} L${x - 15} ${y - 9} L${x + 8} ${y} Z`} fill="#cbd5e1" opacity="0.9" />;
    case 'fence':
      return <path d={`M${x - 5} ${y - 8} L${x + 1} ${y - 8} L${x + 3} ${y + 5} L${x - 3} ${y + 5} Z`} fill={color} opacity="0.88" />;
    default:
      return null;
  }
}

function renderDetailedTurbofan(
  x: number,
  y: number,
  w: number,
  h: number,
  engineColor: string,
  style: EngineStyle,
  isEmirates: boolean
) {
  const isChevron = style === 'turbofan_chevron';
  return (
    <g>
      {/* Wing pylon */}
      <path d={`M${x + 7} ${y - 5} L${x + w - 5} ${y - 5} L${x + w - 9} ${y + 2} L${x + 5} ${y + 2} Z`} fill="#64748b" />
      {/* Dark titanium exhaust cone */}
      <path d={`M${x - 10} ${y + h * 0.28} L${x + 3} ${y + h * 0.14} L${x + 3} ${y + h * 0.86} L${x - 10} ${y + h * 0.72} Z`} fill="#334155" />
      <path d={`M${x - 15} ${y + h * 0.4} L${x - 9} ${y + h * 0.32} L${x - 9} ${y + h * 0.68} L${x - 15} ${y + h * 0.6} Z`} fill="#475569" />
      {/* Nacelle cowl */}
      <rect x={x} y={y} width={w} height={h} rx={h * 0.34} fill={engineColor} stroke="#475569" strokeWidth="0.9" />
      {/* Lower cylindrical shadow on engine */}
      <rect x={x + 2} y={y + h * 0.62} width={w - 4} height={h * 0.32} rx={h * 0.18} fill="#0f172a" fillOpacity="0.16" />
      {/* Subtle gold emblem on Emirates engines */}
      {isEmirates && <circle cx={x + w * 0.45} cy={y + h * 0.48} r={h * 0.18} fill="#b88a2e" opacity="0.85" />}
      {/* Chevron teeth on 787 / 747-8 / 737 MAX */}
      {isChevron && (
        <path
          d={`M${x} ${y + 2} L${x - 3.5} ${y + h * 0.26} L${x} ${y + h * 0.44} L${x - 3.5} ${y + h * 0.6} L${x} ${y + h * 0.76} L${x - 3.5} ${y + h * 0.9} L${x} ${y + h - 2}`}
          fill="none"
          stroke={engineColor}
          strokeWidth="1.8"
        />
      )}
      {/* Chrome metallic intake lip + dark fan core */}
      <rect x={x + w - 4.8} y={y + 0.6} width="4.8" height={h - 1.2} rx="2" fill="#e2e8f0" stroke="#64748b" strokeWidth="0.6" />
      <rect x={x + w - 1.6} y={y + 2.2} width="2" height={h - 4.4} rx="1" fill="#0f172a" />
    </g>
  );
}

export const AircraftSideProfile: React.FC<AircraftSideProfileProps> = ({
  spec,
  airlineIcao,
  airlineName,
  heading,
}) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `fus-grad-${uid}`;
  const fusClipId = `fus-clip-${uid}`;
  const tailClipId = `tail-clip-${uid}`;

  const livery = getAirlineLivery(airlineIcao, airlineName);
  const geo = getGeometry(spec);
  const facingLeft = typeof heading === 'number' && heading >= 180 && heading < 360;

  return (
    <div
      className="side-profile-wrap"
      style={{ maxWidth: `${Math.round(620 * spec.visualScale)}px` }}
    >
      <svg
        viewBox="0 0 600 165"
        className="side-profile-svg"
        role="img"
        aria-label={`${airlineName || 'Aircraft'} ${spec.model} side profile`}
      >
        <defs>
          {/* Cylindrical 3D metallic fuselage gradient */}
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
            <stop offset="22%" stopColor={livery.fuselage} stopOpacity="1" />
            <stop offset="76%" stopColor={livery.fuselage} stopOpacity="0.97" />
            <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.9" />
          </linearGradient>

          {/* Strict clip paths so NO decal or stripe can EVER go out of bounds */}
          <clipPath id={fusClipId}>
            <path d={geo.fuselagePath} />
          </clipPath>
          <clipPath id={tailClipId}>
            <path d={geo.tailPath} />
          </clipPath>
        </defs>

        <g transform={facingLeft ? 'translate(600, 0) scale(-1, 1)' : undefined}>
          {/* 1. Far wingtip silhouette behind fuselage */}
          {!geo.isHeli && !geo.isFighter && !geo.isLightProp &&
            renderWingtip(spec.wingtip, geo.wingtipPos.x, geo.wingtipPos.y, livery.wingtipColor)}

          {/* 2. Helicopter main rotor */}
          {geo.isHeli && (
            <g>
              <line x1="204" y1="54" x2="466" y2="54" stroke="#e2e8f0" strokeWidth="3.5" strokeLinecap="round" />
              <rect x="331" y="54" width="10" height="22" fill="#475569" />
              <circle cx="144" cy="88" r="14" fill="none" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="5 3" />
            </g>
          )}

          {/* 3. Tail Fin (with strictly clipped livery artwork!) */}
          <g clipPath={`url(#${tailClipId})`}>
            {renderClippedTailArtwork(livery, geo.tailClipBounds)}
          </g>
          <path d={geo.tailPath} fill="none" stroke="rgba(15,23,42,0.22)" strokeWidth="0.9" />

          {/* 4. Horizontal stabilizer */}
          {geo.hStabPath && (
            <path d={geo.hStabPath} fill="#cbd5e1" stroke="#64748b" strokeWidth="0.7" />
          )}

          {/* 5. Fuselage Base + Strictly Clipped Livery Decals */}
          <path d={geo.fuselagePath} fill={`url(#${gradId})`} />
          <g clipPath={`url(#${fusClipId})`}>
            {renderClippedFuselageLivery(livery, geo.fuselageBounds)}
          </g>
          <path d={geo.fuselagePath} fill="none" stroke="rgba(15,23,42,0.22)" strokeWidth="1" />

          {/* 6. Cabin doors & crisp windows */}
          {geo.doors.map((d, i) => (
            <rect
              key={`door-${i}`}
              x={d.x}
              y={d.y}
              width="5.6"
              height={d.h}
              rx="1.8"
              fill="none"
              stroke="rgba(15,23,42,0.34)"
              strokeWidth="0.75"
            />
          ))}
          {geo.windows.map((row, idx) => (
            <g key={`wrow-${idx}`}>
              {Array.from({ length: row.count }).map((_, i) => (
                <rect
                  key={i}
                  x={row.xStart + i * row.spacing}
                  y={row.y}
                  width="2.5"
                  height={row.h}
                  rx="1"
                  fill="#0f172a"
                  fillOpacity="0.86"
                />
              ))}
            </g>
          ))}

          {/* 7. Model-specific Cockpit Windshield */}
          {!geo.isHeli && !geo.isFighter && renderWindshield(spec.windshield, geo.windshieldPos.x, geo.windshieldPos.y)}
          {geo.isHeli && <path d="M 366 86 C 394 86 420 100 428 114 L 366 114 Z" fill="#0f172a" />}
          {geo.isFighter && <path d="M 350 102 C 370 86 408 86 428 102 Z" fill="#0f172a" />}

          {/* 8. Wing Root Fairing & Flap Track Fairings */}
          {geo.wingRootPath && (
            <g>
              <path d={geo.wingRootPath} fill="#94a3b8" stroke="#64748b" strokeWidth="0.8" />
              {!geo.isHighWing && !geo.isLightProp && !geo.isFighter && (
                <path d="M 262 128 L 368 125 L 366 129 L 260 131 Z" fill="#cbd5e1" opacity="0.6" />
              )}
            </g>
          )}

          {/* 9. Engines (Turbofans / Turboprop / Light Prop / Heli Skids) */}
          {geo.isTurboprop
            ? geo.engines.map((e, i) => (
                <g key={`tp-${i}`}>
                  <path d={`M${e.x - 8} ${e.y + 6} L${e.x + 2} ${e.y + 3} L${e.x + 2} ${e.y + 12} L${e.x - 8} ${e.y + 9} Z`} fill="#334155" />
                  <rect x={e.x} y={e.y} width={e.w} height={e.h} rx="5" fill={livery.engine} stroke="#475569" strokeWidth="0.9" />
                  <rect x={e.x + e.w - 12} y={e.y + e.h - 4} width="11" height="4.5" rx="1.5" fill="#1e293b" />
                  <ellipse cx={e.x + e.w + 4} cy={e.y + e.h / 2} rx="2.6" ry="24" fill="#e2e8f0" fillOpacity="0.34" stroke="#94a3b8" strokeWidth="1.2" />
                  <line x1={e.x + e.w + 4} y1={e.y - 16} x2={e.x + e.w + 4} y2={e.y + e.h + 16} stroke="#f8fafc" strokeWidth="2.6" strokeLinecap="round" />
                  <path d={`M${e.x + e.w} ${e.y + 4} L${e.x + e.w + 11} ${e.y + e.h / 2} L${e.x + e.w} ${e.y + e.h - 4} Z`} fill="#1e293b" />
                </g>
              ))
            : geo.engines.map((e, i) => (
                <g key={`eng-${i}`}>
                  {renderDetailedTurbofan(e.x, e.y, e.w, e.h, livery.engine, spec.engineStyle, livery.pattern === 'emirates')}
                </g>
              ))}

          {geo.isLightProp && (
            <g>
              <line x1="336" y1="99" x2="318" y2="124" stroke="#64748b" strokeWidth="2.2" />
              <line x1="342" y1="129" x2="334" y2="146" stroke="#64748b" strokeWidth="2.8" />
              <circle cx="334" cy="148" r="5" fill="#1e293b" />
              <line x1="422" y1="127" x2="428" y2="146" stroke="#64748b" strokeWidth="2.8" />
              <circle cx="428" cy="148" r="4.4" fill="#1e293b" />
              <path d="M 456 116 L 467 121 L 456 126 Z" fill="#1e293b" />
              <line x1="463" y1="96" x2="463" y2="146" stroke="#f8fafc" strokeWidth="3" strokeLinecap="round" />
            </g>
          )}

          {geo.isHeli && (
            <g>
              <line x1="286" y1="146" x2="418" y2="146" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
              <line x1="312" y1="134" x2="306" y2="146" stroke="#64748b" strokeWidth="3" />
              <line x1="392" y1="134" x2="398" y2="146" stroke="#64748b" strokeWidth="3" />
            </g>
          )}
        </g>

        {/* Upright Airline Billboard Wordmark (kept cleanly inside fuselage horizontal span) */}
        {livery.titleText && !geo.isHeli && !geo.isFighter && !geo.isLightProp && (
          <text
            x={facingLeft ? 600 - geo.titlePos.x : geo.titlePos.x}
            y={geo.titlePos.y}
            textAnchor="middle"
            fill={livery.titleColor}
            fontSize={geo.titlePos.size}
            fontWeight={livery.titleFont === 'serif' ? '600' : '800'}
            letterSpacing={livery.titleFont === 'serif' ? '0.03em' : '0.07em'}
            style={{
              fontFamily:
                livery.titleFont === 'serif'
                  ? "'Cormorant Garamond', Georgia, serif"
                  : "'Inter', system-ui, sans-serif",
            }}
          >
            {livery.titleText}
          </text>
        )}
      </svg>
    </div>
  );
};
