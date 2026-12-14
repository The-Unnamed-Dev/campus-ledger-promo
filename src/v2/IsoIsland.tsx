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
  { id: 0, x: 362, y: 334, width: 224, labelOffsetX: 0, labelOffsetY: -200 }, // Back-left (Canteen)
  { id: 1, x: 618, y: 330, width: 222, labelOffsetX: 10, labelOffsetY: -242 }, // Back-right (Library)
  { id: 2, x: 168, y: 444, width: 218, labelOffsetX: 52, labelOffsetY: -212 }, // Far-left (Work Center)
  { id: 3, x: 832, y: 444, width: 222, labelOffsetX: -48, labelOffsetY: -195 }, // Far-right (Bike Shed)
  { id: 4, x: 500, y: 622, width: 230, labelOffsetX: 0, labelOffsetY: -214 }, // Front-center (Supermart)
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
}

const BASE_PATHS: readonly IsoWalkerPath[] = [
  {
    kid: KIDS.orange,
    waypoints: [
      [500, 315], [585, 345], [608, 390], [565, 432], [500, 446], [428, 430], [392, 386], [425, 342],
    ],
    speed: 62,
    offset: 0,
  },
  {
    kid: KIDS.blue,
    waypoints: [
      [250, 310], [395, 388], [500, 446], [625, 515], [735, 550], [625, 515], [500, 446], [395, 388],
    ],
    speed: 58,
    offset: 2.4,
  },
  {
    kid: KIDS.pink,
    waypoints: [
      [740, 310], [605, 385], [500, 446], [370, 515], [260, 550], [370, 515], [500, 446], [605, 385],
    ],
    speed: 56,
    offset: 4.1,
  },
  {
    kid: KIDS.green,
    waypoints: [
      [500, 446], [568, 430], [606, 388], [582, 344], [500, 316], [424, 342], [394, 388], [430, 432],
    ],
    speed: 52,
    offset: 6.2,
  },
];

/** Walking paths strictly on the wide cobblestone plaza & cross avenues of iso-island-full.png */
const FULL_PATHS: readonly IsoWalkerPath[] = [
  {
    kid: KIDS.orange,
    waypoints: [
      [485, 300], [578, 342], [588, 412], [505, 468], [412, 428], [396, 354],
    ],
    speed: 62,
    offset: 0.2,
  },
  {
    kid: KIDS.blue,
    waypoints: [
      [255, 430], [375, 392], [492, 468], [608, 412], [505, 468], [392, 495],
    ],
    speed: 58,
    offset: 1.9,
  },
  {
    kid: KIDS.pink,
    waypoints: [
      [485, 515], [495, 468], [582, 414], [550, 360], [465, 315], [395, 375],
    ],
    speed: 56,
    offset: 3.3,
  },
  {
    kid: KIDS.green,
    waypoints: [
      [340, 345], [425, 322], [532, 302], [605, 355], [520, 425], [392, 405],
    ],
    speed: 54,
    offset: 5.0,
  },
  {
    kid: KIDS.purple,
    waypoints: [
      [498, 520], [492, 468], [405, 425], [358, 448], [420, 496],
    ],
    speed: 52,
    offset: 2.7,
  },
  {
    kid: KIDS.yellow,
    waypoints: [
      [595, 348], [496, 298], [395, 352], [414, 428], [516, 468], [602, 408],
    ],
    speed: 60,
    offset: 4.5,
  },
];

function samplePath(path: IsoWalkerPath, t: number): { x: number; y: number; facing: Facing; phase: number } {
  const pts = path.waypoints;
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
}) => {
  const floatY = breathe(t, 4.2, floatAmp);
  const paths = variant === 'full' ? FULL_PATHS : BASE_PATHS;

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
        src={asset(v2Asset(variant === 'full' ? 'iso-island-full.png' : 'iso-island-base.png'))}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: ISO_STAGE.width,
          height: ISO_STAGE.height,
          objectFit: 'contain',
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
                transform: `translate(-50%, -94%) translateY(${slam.dy}px) scale(${slam.sx}, ${slam.sy})`,
                transformOrigin: '50% 94%',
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

      {/* Animated SVG classmates strolling along the cobblestone roads */}
      {showWalkers
        ? paths.map((p, idx) => {
            const w = samplePath(p, t);
            return (
              <div
                key={`w-${idx}`}
                style={{
                  position: 'absolute',
                  left: w.x,
                  top: w.y,
                  zIndex: Math.round(w.y) + 8,
                  transform: `scale(${walkerScale})`,
                  transformOrigin: '0 0',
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
