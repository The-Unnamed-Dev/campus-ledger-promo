import React from 'react';
import { Img } from 'remotion';
import { asset } from '../campus/art';
import { WalkerSprite } from '../campus/Walker';
import { KIDS, type Facing, type Kid } from '../campus/walkers';
import { DustBurst, SteamPlume } from './Effects';
import { BuildingTag } from './InteractiveUI';
import { breathe, buildingSlam } from './motion';
import { v2Asset } from './timeline';

/**
 * 5 diamond plots measured directly from grid-iso-island-base.png (954x723 -> 1000x758 stage).
 * (x, y) = exact bottom-center footprint anchor of the isometric diamond pad.
 */
export const ISO_STAGE = { width: 1000, height: 758 } as const;

export const ISO_PLOTS = [
  { id: 0, x: 366, y: 341, width: 224, labelOffsetX: 0, labelOffsetY: -200 }, // Back-left (Canteen)
  { id: 1, x: 622, y: 333, width: 222, labelOffsetX: 10, labelOffsetY: -242 }, // Back-right (Library)
  { id: 2, x: 169, y: 450, width: 218, labelOffsetX: 52, labelOffsetY: -212 }, // Far-left (Work Center)
  { id: 3, x: 834, y: 448, width: 222, labelOffsetX: -48, labelOffsetY: -195 }, // Far-right (Bike Shed)
  { id: 4, x: 500, y: 627, width: 230, labelOffsetX: 0, labelOffsetY: -214 }, // Front-center (Supermart)
] as const;

export interface IsoBuildingSpec {
  plot: 0 | 1 | 2 | 3 | 4;
  image: string;
  hitAt: number;
  label?: string;
  sub?: string;
  tone?: 'gold' | 'teal' | 'green';
  steam?: boolean;
  scaleBoost?: number;
}

/** Smooth circular + spoke walking paths on the cobblestone roads of iso-island-base */
interface IsoWalkerPath {
  kid: Kid;
  waypoints: readonly (readonly [number, number])[];
  speed: number;
  offset: number;
  backtrack?: boolean;
}

// Pixel coordinates measured on each island's own cobblestones.
const BASE_PATHS: readonly IsoWalkerPath[] = [
  { kid: KIDS.orange, waypoints: [[395, 392], [429, 410], [475, 416], [522, 410], [556, 393], [567, 372], [557, 351], [532, 332], [483, 320], [434, 326], [402, 340], [383, 365]], speed: 56, offset: 0 },
  { kid: KIDS.blue, waypoints: [[213, 287], [291, 328], [365, 363]], speed: 53, offset: 2.4, backtrack: true },
  { kid: KIDS.pink, waypoints: [[565, 357], [637, 331], [707, 293]], speed: 50, offset: 4.1, backtrack: true },
  { kid: KIDS.green, waypoints: [[275, 491], [339, 459], [409, 422], [475, 421], [544, 426], [611, 464], [685, 501], [717, 515]], speed: 48, offset: 6.2, backtrack: true },
];

const FULL_PATHS: readonly IsoWalkerPath[] = [
  { kid: KIDS.orange, waypoints: [[138, 417], [179, 391], [218, 360], [274, 329]], speed: 53, offset: 0.2, backtrack: true },
  { kid: KIDS.blue, waypoints: [[325, 409], [357, 422], [405, 432], [456, 451], [475, 477], [477, 517]], speed: 52, offset: 1.9, backtrack: true },
  { kid: KIDS.pink, waypoints: [[473, 231], [504, 251], [554, 272], [605, 298]], speed: 44, offset: 3.3, backtrack: true },
  { kid: KIDS.green, waypoints: [[557, 401], [594, 381], [624, 367], [657, 368]], speed: 45, offset: 5.0, backtrack: true },
  { kid: KIDS.purple, waypoints: [[446, 459], [490, 446], [538, 417]], speed: 45, offset: 2.7, backtrack: true },
  { kid: KIDS.yellow, waypoints: [[708, 433], [742, 462], [776, 482]], speed: 44, offset: 4.5, backtrack: true },
];

const BASE_LAMP_CLIP = 'polygon(34.172% 41.632%, 34.696% 42.185%, 35.220% 42.739%, 35.744% 43.707%, 35.430% 44.813%, 35.115% 46.335%, 34.801% 46.750%, 34.801% 52.006%, 35.115% 53.250%, 35.430% 55.740%, 35.115% 56.570%, 34.591% 56.846%, 33.753% 56.708%, 33.124% 56.155%, 33.229% 55.048%, 33.648% 52.835%, 33.753% 46.611%, 33.333% 46.196%, 33.124% 44.537%, 32.704% 43.983%, 33.019% 42.877%, 33.753% 42.185%)';

function samplePath(path: IsoWalkerPath, t: number): { x: number; y: number; facing: Facing; phase: number } {
  const pts = path.backtrack
    ? [...path.waypoints, ...path.waypoints.slice(1, -1).reverse()]
    : path.waypoints;
  const segLens: number[] = [];
  let total = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segLens.push(d);
    total += d;
  }
  const dist = ((t + path.offset) * path.speed) % total;
  let acc = 0;
  for (let i = 0; i < pts.length; i++) {
    const d = segLens[i];
    if (dist <= acc + d || i === pts.length - 1) {
      const k = d > 0 ? (dist - acc) / d : 0;
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const facing: Facing =
        Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'right' : 'left') : dy >= 0 ? 'front' : 'back';
      return {
        x: a[0] + dx * k,
        y: a[1] + dy * k,
        facing,
        phase: ((t + path.offset) * 1.9) % 1,
      };
    }
    acc += d;
  }
  return { x: pts[0][0], y: pts[0][1], facing: 'front', phase: 0 };
}

export interface IsoIslandStageProps {
  t: number;
  fps: number;
  variant?: 'base' | 'full';
  buildings?: readonly IsoBuildingSpec[];
  showWalkers?: boolean;
  walkerScale?: number;
  /** Floating bob amplitude in px */
  floatAmp?: number;
  /** Show glowing tags above landed buildings */
  showLabels?: boolean;
  labelFadeAfter?: number;
  /** Optional custom overlay inside the 1000x758 island coordinate space */
  children?: React.ReactNode;
  light?: { brightness: number; saturation: number; cool: number };
}

export const IsoIslandStage: React.FC<IsoIslandStageProps> = ({
  t,
  fps,
  variant = 'base',
  buildings = [],
  showWalkers = true,
  walkerScale = 0.56,
  floatAmp = 9,
  showLabels = true,
  labelFadeAfter = 3.2,
  children,
  light,
}) => {
  const floatY = breathe(t, 4.2, floatAmp);
  const paths = variant === 'full' ? FULL_PATHS : BASE_PATHS;
  const island = variant === 'full' ? { width: 951, height: 753 } : { width: 954, height: 723 };
  const imageScale = Math.min(ISO_STAGE.width / island.width, ISO_STAGE.height / island.height);
  const imageLeft = (ISO_STAGE.width - island.width * imageScale) / 2;
  const imageTop = (ISO_STAGE.height - island.height * imageScale) / 2;
  const imageSrc = asset(v2Asset(variant === 'full' ? 'iso-island-full.png' : 'iso-island-base.png'));

  // Sort dynamic buildings by ground anchor Y for true isometric painter's order
  const sortedBuildings = [...buildings].sort((a, b) => ISO_PLOTS[a.plot].y - ISO_PLOTS[b.plot].y);

  return (
    <div
      style={{
        position: 'relative',
        width: ISO_STAGE.width,
        height: ISO_STAGE.height,
        transform: `translateY(${floatY}px)`,
      }}
    >
      {/* Soft floating drop shadow beneath the sky island */}
      <div
        style={{
          position: 'absolute',
          left: '16%',
          top: '87%',
          width: '68%',
          height: '13%',
          borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(46, 68, 62, 0.24) 0%, rgba(46, 68, 62, 0) 72%)',
          transform: `translateY(${-floatY * 0.4}px) scale(${1 - floatY * 0.004})`,
          filter: 'blur(8px)',
        }}
      />

      {/* Base floating isometric campus island */}
      <Img
        src={imageSrc}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: ISO_STAGE.width,
          height: ISO_STAGE.height,
          objectFit: 'contain',
          filter: light && `sepia(${light.cool}) hue-rotate(${light.cool * 470}deg) saturate(${light.saturation}) brightness(${light.brightness})`,
        }}
      />

      {/* Dynamic buildings dropping onto the 5 isometric plots */}
      {sortedBuildings.map((b) => {
        const plot = ISO_PLOTS[b.plot];
        const slam = buildingSlam(t, b.hitAt, fps);
        if (!slam) return null;
        const bw = plot.width * (b.scaleBoost ?? 1);
        const dt = t - b.hitAt;
        const tagOpacity =
          showLabels && b.label && dt > 0.14 && dt < labelFadeAfter + 0.35
            ? Math.min(1, (dt - 0.14) / 0.18) * Math.min(1, Math.max(0, (labelFadeAfter + 0.35 - dt) / 0.35))
            : 0;
        const tagScale = dt > 0.14 ? 0.78 + 0.22 * Math.min(1, (dt - 0.14) / 0.22) : 0.78;

        return (
          <React.Fragment key={`${b.plot}-${b.image}`}>
            {/* Ground shadow under falling/landed building */}
            <div
              style={{
                position: 'absolute',
                left: plot.x - bw * 0.4,
                top: plot.y - bw * 0.28,
                width: bw * 0.8,
                height: bw * 0.36,
                borderRadius: '50%',
                background: 'rgba(58, 43, 29, 0.22)',
                filter: 'blur(8px)',
                opacity: slam.opacity * Math.max(0.25, 1 + slam.dy / 450),
                zIndex: Math.round(plot.y) - 2,
              }}
            />

            {/* Building sprite anchored at bottom-center footprint */}
            <div
              style={{
                position: 'absolute',
                left: plot.x,
                top: plot.y,
                width: bw,
                height: bw,
                zIndex: Math.round(plot.y),
                opacity: slam.opacity,
                transform: `translate(-50%, -98%) translateY(${slam.dy}px) scale(${slam.sx}, ${slam.sy})`,
                transformOrigin: '50% 98%',
                pointerEvents: 'none',
              }}
            >
              <Img
                src={asset(v2Asset(b.image))}
                style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: '50% 100%' }}
              />
            </div>

            {/* Construction dust puff on impact */}
            {slam.dust > 0 ? <DustBurst x={plot.x} y={plot.y - 16} progress={slam.dust} scale={0.9} /> : null}

            {/* Rising warm steam from Canteen */}
            {b.steam && dt > 0.25 ? <SteamPlume x={plot.x + 8} y={plot.y - bw * 0.82} t={t} scale={0.72} /> : null}

            {/* Floating receipt/category tag */}
            {tagOpacity > 0.01 && b.label ? (
              <BuildingTag
                x={plot.x + plot.labelOffsetX}
                y={plot.y + plot.labelOffsetY}
                text={b.label}
                sub={b.sub}
                opacity={tagOpacity}
                scale={tagScale}
                tone={b.tone ?? 'gold'}
              />
            ) : null}
          </React.Fragment>
        );
      })}

      {/* Lift the painted foreground lamp above rear buildings at its ground depth. */}
      {variant === 'base' && buildings.length > 0 ? (
        <Img
          src={imageSrc}
          style={{
            position: 'absolute',
            left: imageLeft,
            top: imageTop,
            width: island.width * imageScale,
            height: island.height * imageScale,
            clipPath: BASE_LAMP_CLIP,
            zIndex: Math.round(imageTop + 406 * imageScale),
          }}
        />
      ) : null}

      {/* Animated SVG classmates strolling along the cobblestone roads */}
      {showWalkers
        ? paths.map((p, idx) => {
            const w = samplePath(p, t);
            const footY = imageTop + w.y * imageScale;
            return (
              <div
                key={`w-${idx}`}
                style={{
                  position: 'absolute',
                  left: imageLeft + w.x * imageScale,
                  top: footY,
                  zIndex: Math.round(footY),
                  transform: `scale(${walkerScale})`,
                  transformOrigin: '0 0',
                  filter: light && `brightness(${light.brightness}) saturate(${light.saturation})`,
                  pointerEvents: 'none',
                }}
              >
                <WalkerSprite
                  kid={p.kid}
                  facing={w.facing}
                  phase={w.phase}
                  amp={1}
                  x={0}
                  y={0}
                  zIndex={1}
                />
              </div>
            );
          })
        : null}

      {children}
    </div>
  );
};
