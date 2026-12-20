import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import coverUrl from '../../out/campus-ledger-cover-weather.png';
import { SparkleStar } from './Effects';
import { keys, mix, ramp } from './motion';

export const COVER_LEAD_SECONDS = 3.2;
const firstMoveAt = 0.58;
const takeoffAt = 0.92;
const landAt = COVER_LEAD_SECONDS + 0.45;
const introEnd = landAt + 0.32;
const ease = Easing.inOut(Easing.sin);
const foldStarts = [1.96, 2.30, 2.64];

const coverFoot = { x: 555, y: 1715 };
const landingFoot = { x: 375, y: 1194 };

// Silhouette traced from the 1080 × 1920 cover so the first pose uses the original art.
// The original contour includes the still hand. Trim that section once the
// articulated hand and the hidden side of the body are in place.
const silhouette = (showGrip: boolean) => `M635 1081L651 1081L669 1084L674 1086L668 1086L673 1090L676 1090L687 1096L681 1090L675 1088L677 1087L690 1095L700 1106L707 1119L711 1134L711 1151L706 1171L699 1186L690 1199L676 1214L648 1233L631 1240L615 1243L613 1245L642 1253L675 1268L702 1286L727 1309L727 1311L735 1318L735 1320L745 1331L760 1357L772 1387L777 1410L783 1408L800 1410L810 1415L823 1430L828 1445L827 1464L818 1485L802 1503L800 1503L791 1511L771 1519L763 1544L749 1572L738 1588L733 1592L733 1594L719 1607L719 1610L725 1616L729 1626L730 1639L728 1651L721 1668L714 1678L699 1694L697 1694L690 1701L676 1709L664 1713L651 1714L641 1712L626 1703L619 1695L612 1680L612 1674L609 1672L602 1675L576 1679L545 1680L521 1678L519 1684L511 1693L511 1695L492 1712L476 1718L455 1717L440 1709L428 1694L423 1677L423 1659L427 1645L418 1641L403 1629L401 1629${showGrip ? 'L386 1614L351 1605L343 1594L343 1588L346 1587L346 1583L344 1586L343 1581L339 1582L325 1575L310 1558L305 1543L305 1525L307 1518L313 1507L320 1501L317 1461' : 'L386 1614 L393 1588 L388 1509 L376 1461 L317 1461'}L319 1439L324 1413L335 1380L348 1353L368 1324L391 1300L393 1300L401 1292L421 1278L424 1277L405 1290L402 1294L422 1280L433 1275L430 1274L425 1277L431 1272L456 1260L467 1257L467 1255L460 1255L444 1251L428 1245L406 1231L391 1215L383 1200L380 1189L381 1171L389 1154L399 1144L400 1145L397 1148L407 1142L411 1136L418 1132L437 1126L451 1124L476 1125L506 1134L522 1143L525 1147L510 1137L497 1133L517 1143L531 1154L531 1152L526 1148L527 1147L540 1160L544 1147L553 1130L556 1128L561 1119L575 1105L594 1093L599 1094L613 1088L611 1086L622 1086L618 1084Z`;

export function xiaoheJump(time: number) {
  // Hold the close-up near the top of the arc while the pages open.
  const ascent = ramp(time, takeoffAt, 0.88, Easing.out(Easing.quad));
  const drift = ramp(time, 1.73, 1.28, ease);
  const pullBack = ramp(time, 2.95, 0.53, ease);
  const drop = ramp(time, 3.1, landAt - 3.1, Easing.in(Easing.quad));
  const crouch = keys(time, [[firstMoveAt, 0], [0.8, 1], [takeoffAt, 0]]);
  const stretch = keys(time, [[0.81, 0], [0.99, 1], [1.18, 0]]);
  const settle = keys(time, [[landAt - 0.07, 0], [landAt + 0.04, 1], [landAt + 0.29, 0]]);
  return {
    x: mix(coverFoot.x, 475, ascent) - 26 * drift + (landingFoot.x - 449) * pullBack,
    y: mix(coverFoot.y, 1290, ascent) - 43 * drift - 106 * pullBack + (landingFoot.y - 1141) * drop,
    scale: 1 + 0.055 * ascent - 0.395 * pullBack,
    tilt: keys(time, [[firstMoveAt, 0], [takeoffAt, 5], [1.45, -11], [2.03, -4], [2.95, 1], [3.42, 4], [landAt, -3], [landAt + 0.29, 0]], ease),
    stretchX: 1 + 0.07 * crouch - 0.06 * stretch + 0.10 * settle,
    stretchY: 1 - 0.12 * crouch + 0.10 * stretch - 0.13 * settle,
    // Replace the pose from the paper upwards, keeping one solid silhouette.
    revealY: mix(1300, 590, ramp(time, 3.28, 0.42, Easing.linear)),
  };
}

// In cover coordinates, the open page slides from the book into both hands.
// The four corners at the end coincide with the first panel of the receipt artwork.
const BookPaper: React.FC<{ time: number }> = ({ time }) => {
  const reach = ramp(time, 3.00, 0.44, ease);
  // The right page is already there when the cover opens. Lift that page
  // first, then draw the two concertina folds from its free edge.
  const lift = ramp(time, foldStarts[0], 0.44, ease);
  const widths = [1, ...foldStarts.slice(1).map(start => ramp(time, start, 0.44, ease))];
  const edges = [0];
  for (const w of widths) edges.push(edges[edges.length - 1] + w / foldStarts.length);
  const edge = edges[foldStarts.length];
  const ink: [number, number, number, string, number][] = [
    [0.11, 0.85, 0.32, '#639593', 14],
    [0.14, 0.88, 0.51, '#b8a08b', 5],
    [0.17, 0.54, 0.65, '#b8a08b', 8],
    [0.18, 0.48, 0.79, '#b8a08b', 5],
    [0.69, 0.87, 0.70, '#ffbe68', 18],
  ];
  const point = (u: number, v: number) => {
    const pageX = 370 - 14 * v + (124 - 13 * v) * (3 * u);
    const pageY = 1451 + 138 * v + 24 * (3 * u);
    const x = mix(382 + 384 * u - 12 * v, 512 + 255 * u + (140 + 59 * u) * v, reach);
    const bend = 9 * Math.sin(3 * Math.PI * u / 2) + 8 * Math.sin(Math.PI * edge);
    const y = mix(1456 + 25 * u + 130 * v + bend, 1510 - 48 * u + (180 - 30 * u) * v, reach);
    const curl = 15 * Math.sin(Math.PI * lift) * (3 * u);
    return `${mix(pageX, x, lift)},${mix(pageY, y, lift) - curl}`;
  };
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {widths.map((w, i) => {
        if (w === 0) return null;
        const start = edges[i];
        const end = edges[i + 1];
        return (
          <polygon key={i}
            points={[point(start, 0), point(end, 0), point(end, 1), point(start, 1)].join(' ')}
            fill={i === 1 ? '#edc998' : '#fff0dc'}
            stroke="#805035" strokeWidth={4} strokeOpacity={lift * (1 - reach)}
          />
        );
      })}
      <polygon points={[...edges.map(u => point(u, 0)), ...edges.map(u => point(u, 1)).reverse()].join(' ')}
        fill="#fff0dc" fillOpacity={reach} stroke="#553327" strokeWidth={6 * lift} />
      {ink.map(([from, to, height, color, weight]) => edge > from + 0.02 && (
        <polyline key={height} fill="none" points={[from, ...edges.filter(u => u > from && u < to && u < edge - 0.02), Math.min(to, edge - 0.02)].map(u => point(u, height)).join(' ')}
          stroke={color} strokeWidth={weight * mix(0.68, 1, lift)} />
      ))}
    </g>
  );
};

// Book-local coordinates: the spine is x = 0. The front board, pastedown and
// thin fore-edge share that axis; the text block never rotates with the cover.
const LedgerBook: React.FC<{ time: number }> = ({ time }) => {
  const grip = ramp(time, 1.19, 0.37, ease);
  const angle = ramp(time, 1.44, 0.90, ease) * 164 * Math.PI / 180;
  const width = Math.cos(angle);
  const depth = Math.sin(angle);
  const catchPage = ramp(time, 1.99, 0.34, ease);
  const handX = mix(354, 378, grip) - 16 * Math.sin(Math.PI * grip) - 33 * catchPage;
  const handY = mix(1536, 1639, grip) - 83 * catchPage;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <defs>
        <linearGradient id="ledger-cloth" x1="0" y1="0" x2="0.65" y2="1">
          <stop stopColor="#338775" />
          <stop offset="1" stopColor="#135952" />
        </linearGradient>
        <linearGradient id="ledger-page">
          <stop stopColor="#dfb98d" />
          <stop offset="0.15" stopColor="#fff1d9" />
          <stop offset="1" stopColor="#fff9e8" />
        </linearGradient>
        <linearGradient id="ledger-body">
          <stop stopColor="#a3d638" />
          <stop offset="0.36" stopColor="#b2e144" />
          <stop offset="1" stopColor="#c5ee60" />
        </linearGradient>
        <linearGradient id="ledger-hand" x2="0" y2="1">
          <stop stopColor="#d3f66b" />
          <stop offset="1" stopColor="#b4e340" />
        </linearGradient>
      </defs>

      {/* Complete the body contour behind the original grip. */}
      <path d="M324 1459 Q318 1550 397 1617 L444 1505 L373 1459Z" fill="url(#ledger-body)" />
      <path d="M324 1459 Q318 1550 397 1617" stroke="#301125" strokeWidth={13} strokeLinecap="round" fill="none" />
      <path d={`M354 1557 Q${handX - 46} ${handY} ${handX} ${handY} L405 1582 Z`}
        fill="#acd83d" stroke="#2b1020" strokeWidth={10} strokeLinejoin="round" />
      {/* Fixed back board, page edges and right-hand page. */}
      <g strokeLinejoin="round" strokeLinecap="round">
        <path d="M357 1442 Q357 1438 365 1436 L382 1430 Q388 1429 396 1431 L497 1452 Q505 1454 510 1461 L524 1477 Q528 1481 527 1487 L497 1619 Q495 1630 478 1626 Q471 1631 458 1627 L356 1603 Q346 1601 348 1588Z"
          fill="#196359" stroke="#2d1221" strokeWidth={11} />
        <path d="M365 1445 L386 1436 L498 1459 L519 1483 L490 1619 L464 1619Z"
          fill="#f3cc99" stroke="#b78757" strokeWidth={2} />
        <path d="M367 1445 L386 1436 L498 1459 L519 1483 L501 1484Z" fill="#fff7df" />
        <path d="M381 1442 L493 1464 L512 1484 L484 1616 M375 1445 L490 1468 L507 1484 L479 1616"
          fill="none" stroke="#e6b57e" strokeWidth={2.5} />
        <path d="M365 1444 L491 1470 Q503 1472 501 1486 L474 1611 Q472 1620 463 1618 L349 1592Z"
          fill="url(#ledger-page)" stroke="#925632" strokeWidth={3} />
        <path d="M381 1467 L471 1486 M379 1479 L463 1497 M371 1553 L454 1571 M370 1566 L439 1581"
          stroke="#d9b999" strokeWidth={4} fill="none" />
        <path d="M366 1445 L349 1595" stroke="#633926" strokeWidth={7} />
      </g>

      <BookPaper time={time} />
      {/* Draw only the visible side. The board goes edge-on without flipping the logo. */}
      <g transform="matrix(1 .205 -.105 1 364 1444)">
        <path d={`M0 0 L${127 * width} ${-9 * depth} q${11 * width} 0 ${10 * width} 14 L${126 * width} ${142 - 8 * depth} Q${124 * width} ${155 - 8 * depth} ${112 * width} ${154 - 8 * depth} L0 153Z`}
          transform={`translate(${-5 * depth} 0)`} stroke="#29111f" strokeWidth={6} strokeLinejoin="round" fill="#154f47" />
        <g transform={`matrix(${width} ${-0.073 * depth} 0 1 0 0)`}>
          <path d="M0 0 H123 Q139 0 137 17 L127 143 Q126 157 113 156 L0 154Z"
            fill="url(#ledger-cloth)" stroke="#29111f" strokeWidth={5} strokeLinejoin="round" />
          {width > 0 ? (
            <g>
              <path d="M4 3 H122 Q134 3 134 15" fill="none" stroke="#6db8a1" strokeWidth={3} />
              <path d="M12 4 L10 151" stroke="#134f47" strokeWidth={4} />
              <g fill="#ffe6b1" transform="translate(72 58)">
                <path d="M-2 -22 V-45 H17 L15 -35 H2 V-22Z" fill="#ffd337" />
                <path d="M-38 -2 L0 -25 L38 -2 Q40 1 37 2 H-37 Q-40 1 -38 -2 M-34 32 H34 V40 H-34Z" />
                <circle cy={-11} r={5} fill="#1c6057" />
                {[-26, -9, 8, 25].map(x => <rect key={x} x={x - 4} y={5} width={9} height={25} rx={1} />)}
              </g>
            </g>
          ) : (
            <g>
              <path d="M3 6 H119 Q131 6 130 19 L121 140 Q120 149 110 148 L3 147Z" fill="url(#ledger-page)" />
              <path d="M22 44 H106 M22 60 H93 M22 78 H102 M22 96 H81 M22 114 H99"
                fill="none" stroke="#d7ae81" strokeWidth={4} strokeLinecap="round" />
              <path d="M23 24 H68" stroke="#5a9783" strokeWidth={8} strokeLinecap="round" />
            </g>
          )}
        </g>
        <path d="M0 0 V154" stroke="#2c4438" strokeWidth={6} strokeLinecap="round" />
      </g>

      {/* The paw shifts underneath the spine before the cover swings past it. */}
      <g transform={`translate(${handX} ${handY}) rotate(${10 - 20 * grip})`}>
        <ellipse rx={44} ry={42} fill="#a2ce34" />
        <ellipse cy={-7} rx={42} ry={34} fill="url(#ledger-hand)" />
        <path d="M-34 -14 Q-27 -33 -6 -35" fill="none" stroke="#f1ffba" strokeWidth={5} strokeLinecap="round" />
        <ellipse rx={44} ry={42} fill="none" stroke="#2b1020" strokeWidth={11} />
      </g>
    </svg>
  );
};

const coverStyle = { width: 1080, height: 1920, objectFit: 'cover' } as const;

export const CoverIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;
  if (time >= introEnd) return null;
  if (time < firstMoveAt) return <Img src={coverUrl} style={coverStyle} />;

  const pose = xiaoheJump(time);
  const actorTransform = `translate(${pose.x - coverFoot.x}px, ${pose.y - coverFoot.y}px) rotate(${pose.tilt}deg) scale(${pose.scale * pose.stretchX}, ${pose.scale * pose.stretchY})`;
  const soften = ramp(time, 1.38, 0.85, ease);
  const campusFade = 0.62 * soften + 0.38 * ramp(time, 3.04, 0.37, ease);
  const parallax = ramp(time, takeoffAt, 1.2, Easing.inOut(Easing.sin));
  const floorPatchIn = ramp(time, firstMoveAt, 0.12, Easing.inOut(Easing.sin));
  const bookIn = ramp(time, 1.08, 0.11, ease);
  const glint = ramp(time, 2.94, 0.24) * (1 - ramp(time, 3.5, 0.32));
  const shimmer = ramp(time, 3.27, 0.1, ease) * (1 - ramp(time, 3.54, 0.17, ease));
  const landingDust = ramp(time, landAt - 0.03, 0.09) * (1 - ramp(time, landAt + 0.04, 0.24));

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg width={0} height={0} style={{position: 'absolute'}} aria-hidden>
        <defs>
          <mask id="cover-vacated-floor" maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
            <path d={silhouette(true)} fill="white" stroke="white" strokeWidth={17} strokeLinejoin="round" />
            <ellipse cx={554} cy={1707} rx={258} ry={34} fill="white" />
          </mask>
        </defs>
      </svg>
      <AbsoluteFill style={{ opacity: 1 - campusFade, transform: `translateY(${56 * parallax}px) scale(${1 + 0.08 * parallax})`, transformOrigin: '50% 68%' }}>
        <Img src={coverUrl} style={coverStyle} />
        <Img
          src={staticFile('assets/v2/xiaohe-cover-background.jpg')}
          style={{ ...coverStyle, position: 'absolute', inset: 0, mask: 'url(#cover-vacated-floor)', opacity: floorPatchIn }}
        />
      </AbsoluteFill>
      <div style={{
        position: 'absolute', width: 450, height: 47, left: coverFoot.x - 225, top: 1687,
        borderRadius: '50%', background: '#8e603c',
        opacity: 0.32 * floorPatchIn * (1 - campusFade) * (1 - 0.8 * parallax),
        filter: 'blur(3px)',
      }} />
      <AbsoluteFill style={{ maskImage: pose.revealY < 1300
        ? `linear-gradient(to bottom, black ${pose.revealY - 7}px, transparent ${pose.revealY + 2}px)`
        : undefined }}>
        <Img src={coverUrl} style={{
          ...coverStyle,
          position: 'absolute',
          inset: 0,
          clipPath: `path('${silhouette(time < 1.19)}')`,
          transformOrigin: `${coverFoot.x}px ${coverFoot.y}px`,
          transform: actorTransform,
        }} />
        {pose.revealY > 590 && bookIn > 0 && (
          <AbsoluteFill style={{ transform: actorTransform, transformOrigin: `${coverFoot.x}px ${coverFoot.y}px`, opacity: bookIn }}>
            <LedgerBook time={time} />
          </AbsoluteFill>
        )}
      </AbsoluteFill>
      {shimmer > 0 && (
        <div style={{
          position: 'absolute', zIndex: 39, left: pose.x - 393, top: pose.revealY - 108,
          width: 786, height: 216, opacity: shimmer, pointerEvents: 'none',
          background: 'radial-gradient(ellipse 50% 48%, #fffadf 1%, #fff5b8e0 31%, #ffda7d54 65%, transparent)',
        }}>
          <SparkleStar x={182} y={116} size={50} color="#fff5ae" rotate={time * 115} />
          <SparkleStar x={280} y={157} size={24} color="#fffde6" rotate={time * 98} />
          <SparkleStar x={545} y={74} size={38} color="#ffde71" rotate={time * 136} />
        </div>
      )}
      <Sequence from={Math.round(0.89 * fps)} layout="none" name="小禾起跳音效">
        <Audio
          src={staticFile('audio/sfx.wav')}
          trimBefore={Math.round(2.03 * fps)}
          trimAfter={Math.round(2.53 * fps)}
          volume={0.55}
        />
      </Sequence>
      {foldStarts.map((start, i) => (
        <Sequence key={start} from={Math.round((start + 0.2) * fps)} layout="none" name={`账单展开 ${i + 1}`}>
          <Audio src={staticFile('audio/sfx.wav')} trimBefore={Math.round(0.4 * fps)}
            trimAfter={Math.round(0.66 * fps)} volume={0.32} playbackRate={0.86 + 0.13 * i} />
        </Sequence>
      ))}
      <SparkleStar x={pose.x + 206} y={pose.y - 212} size={77} color="#FFE59A" opacity={glint} rotate={16} />
      <SparkleStar x={pose.x + 252} y={pose.y - 151} size={33} color="#FFF3CD" opacity={glint * 0.83} rotate={5} />
      <div style={{
        position: 'absolute', width: 134, height: 24, left: landingFoot.x - 67, top: landingFoot.y + 4,
        borderRadius: '50%', background: '#d8b984', filter: 'blur(7px)',
        transform: `scale(${1 + ramp(time, landAt, 0.27)})`, opacity: 0.32 * landingDust,
      }} />
    </AbsoluteFill>
  );
};
