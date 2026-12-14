// 从 app/src/game/campusArt.ts 提取楼/部件/景物的几何数据，生成 src/campus/art.json。
// 只保留白天（浅色主题）素材；require() 路径改写成 public/ 下的相对路径。
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const SRC = resolve(here, '../../campus-ledger/app/src/game/campusArt.ts');
const OUT = resolve(here, '../src/campus/art.json');

const source = readFileSync(SRC, 'utf8');

/** 取 `export const NAME` 后面 `=` 起的第一个完整字面量（按括号配平）。 */
function literal(name) {
  const start = source.indexOf(`export const ${name}`);
  if (start < 0) throw new Error(`找不到 ${name}`);
  const eq = source.indexOf('=', start);
  let i = eq + 1;
  while (/\s/.test(source[i])) i++;
  const open = source[i];
  const close = open === '[' ? ']' : '}';
  let depth = 0;
  let inString = null;
  for (let j = i; j < source.length; j++) {
    const ch = source[j];
    if (inString) {
      if (ch === '\\') j++;
      else if (ch === inString) inString = null;
      continue;
    }
    if (ch === '"' || ch === "'") inString = ch;
    else if (ch === open) depth++;
    else if (ch === close && --depth === 0) return source.slice(i, j + 1);
  }
  throw new Error(`${name} 字面量不完整`);
}

/** require('../assets/x.webp') → 'x.webp'，再求值。 */
function evaluate(name) {
  const text = literal(name)
    .replace(/require\('\.\.\/assets\/([^']+)'\)/g, "'$1'")
    // 去掉 TS 类型断言：`as ImageSourcePropType`、`as const`。
    .replace(/\bas\s+(?:const|[A-Z][\w<>\[\]]*(?:\s*\|\s*[A-Z][\w<>\[\]]*)*)/g, '');
  // eslint-disable-next-line no-new-func
  return new Function(`return (${text})`)();
}

const buildings = evaluate('BUILDING_ART');
const scenery = evaluate('SCENERY');
const glow = evaluate('GLOW');
const obstacles = evaluate('OBSTACLES');
const trunks = evaluate('TRUNKS');

const pick = (box) => ({ left: box.left, top: box.top, width: box.width, height: box.height });

const out = {
  buildings: Object.fromEntries(Object.entries(buildings).map(([family, levels]) => [
    family,
    levels.map((level) => ({
      day: level.day,
      box: pick(level.box.day),
      parts: level.parts.map((part) => ({
        anim: part.anim,
        period: part.period,
        delay: part.delay,
        unit: part.unit,
        day: part.day,
        box: { ...pick(part.box.day), origin: part.box.day.origin },
      })),
    })),
  ])),
  scenery: scenery.map((item) => ({ kind: item.kind, y: item.y, x0: item.x0, x1: item.x1, rect: item.rect, day: item.day })),
  glow: { source: glow.source, box: glow.box, centers: glow.centers },
  obstacles,
  trunks,
};

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(out));

const families = Object.keys(out.buildings);
const parts = families.reduce((n, f) => n + out.buildings[f].reduce((m, l) => m + l.parts.length, 0), 0);
console.log(`楼种 ${families.length} × ${out.buildings[families[0]].length} 级，部件 ${parts} 个，景物 ${out.scenery.length} 个`);
console.log(`→ ${OUT}`);
