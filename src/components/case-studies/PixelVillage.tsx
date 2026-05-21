"use client";

/* ──────────────────────────────────────────────────────────────────────────
 * PixelVillage — a small RPG-style top-down voxel world rendered to canvas
 * via the same software 3D pipeline used by PixelTree3D (rotate → orthographic
 * project → back-face cull → painter's depth sort → fill polygon + outline).
 *
 * The world is split into:
 *   • STATIC_VOXELS — ground tiles (grass + path + soil + pond), fence,
 *     house, trees, garden, mailbox. Built once at module load.
 *   • Per-frame entities — walking farmer, gardener, dog, bird, chimney
 *     smoke. Their voxel positions are recomputed each frame from a clock
 *     and concatenated with the static set before face building.
 *
 * The view angle is fixed (no drag, no auto-rotate) — a steep oblique
 * top-down pitch (rotX ≈ 1.0) so activities on the ground read clearly.
 * ────────────────────────────────────────────────────────────────────── */

import { useCallback, useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/* ─── Palette ─── */
const GRASS = "#6FB346";
const GRASS_LIGHT = "#8AD060";
const GRASS_DARK = "#509535";

const DIRT = "#A57847";
const DIRT_DARK = "#7E5832";

const WATER = "#5DB7E2";
const WATER_DARK = "#3F8FBE";

const SOIL = "#4A3320";

const STONE = "#A09690";
const STONE_DARK = "#6E645E";
const BARREL = "#5C3A1F";
const BARREL_RING = "#3D2818";

const CHICKEN_BODY = "#F0E8D0";

const WALL = "#E8D4A0";
const WALL_DARK = "#B89E73";
const WALL_LIGHT = "#F2E1B0";
const ROOF = "#C44A3F";
const ROOF_DARK = "#882D24";
const ROOF_RIDGE = "#5B1E18";
const DOOR = "#5A3717";
const DOOR_PANEL = "#7C4D24";
const DOOR_KNOB = "#F5C84A";
const WINDOW = "#5FB8F0";
const WINDOW_DARK = "#3E8FBE";
const CHIMNEY = "#7A7269";
const CHIMNEY_TOP = "#3D3935";

const TRUNK = "#7A4E2A";
const TRUNK_DARK = "#5C3A1F";
const FOLIAGE = "#3FA34D";
const FOLIAGE_DARK = "#266D34";
const FOLIAGE_LIGHT = "#62CE6A";
const FRUIT = "#E84B4B";

const FENCE = "#D4B080";

const PLANT = "#3FA34D";
const FLOWER_Y = "#F5C84A";
const FLOWER_R = "#E84B4B";
const FLOWER_P = "#C779DD";

const SHIRT_RED = "#C44A3F";
const SHIRT_BLUE = "#3676C4";
const SHIRT_TEAL = "#2DD4BF";
const SKIN = "#E8B785";
const HAIR = "#3D2818";
const PANTS = "#2A3E5C";

const DOG = "#8A6234";
const BIRD = "#2D2D2D";

const SMOKE_LIGHT = "#EBE6DC";
const SMOKE_MID = "#C9C2B5";
const SMOKE_DARK = "#9A9387";

/* ─── Types ─── */
type Voxel = [number, number, number, string];
type Vec3 = [number, number, number];

/* ─── World layout (in voxel/tile coords) ─── */
const X0 = -11, X1 = 10;   // 22 tiles wide — generous grass margins
const Z0 = -7, Z1 = 8;     // 16 tiles deep

const HX0 = -2, HX1 = 1;   // house x extent (4 wide, near top of map)
const HZ0 = -4, HZ1 = -2;  // house z extent (3 deep)

const GX0 = 3, GX1 = 6;    // garden x extent (4 wide)
const GZ0 = -1, GZ1 = 3;   // garden z extent (5 deep)

const PATH_X = [-1, 0];    // path columns
const PATH_Z_START = -1;   // just south of house
const PATH_Z_END = Z1;     // bottom edge (gate)

const POND_X0 = -7, POND_X1 = -5;
const POND_Z0 = 4, POND_Z1 = 6;

/* ─── Helpers ─── */
function isHouseFootprint(x: number, z: number): boolean {
  return x >= HX0 && x <= HX1 && z >= HZ0 && z <= HZ1;
}
function isGardenSoil(x: number, z: number): boolean {
  return x >= GX0 && x <= GX1 && z >= GZ0 && z <= GZ1;
}
function isPath(x: number, z: number): boolean {
  return PATH_X.includes(x) && z >= PATH_Z_START && z <= PATH_Z_END;
}
function isPond(x: number, z: number): boolean {
  return x >= POND_X0 && x <= POND_X1 && z >= POND_Z0 && z <= POND_Z1;
}

function groundColor(x: number, z: number): string {
  if (isHouseFootprint(x, z)) return WALL_DARK; // hidden under house, but consistent
  if (isPond(x, z)) return ((x + z) & 1) === 0 ? WATER : WATER_DARK;
  if (isPath(x, z)) return ((x + z) & 1) === 0 ? DIRT : DIRT_DARK;
  if (isGardenSoil(x, z)) return SOIL;

  const hash = ((x * 7 + z * 13) % 5 + 5) % 5;
  if (hash === 0) return GRASS_LIGHT;
  if (hash === 1) return GRASS_DARK;
  return GRASS;
}

/* ─── Static builders ─── */
function buildGround(): Voxel[] {
  const v: Voxel[] = [];
  for (let x = X0; x <= X1; x++) {
    for (let z = Z0; z <= Z1; z++) {
      v.push([x, 0, z, groundColor(x, z)]);
    }
  }
  return v;
}

function buildHouse(): Voxel[] {
  const v: Voxel[] = [];
  const H = 3; // wall height: y=1..3

  for (let y = 1; y <= H; y++) {
    for (let x = HX0; x <= HX1; x++) {
      for (let z = HZ0; z <= HZ1; z++) {
        const front = z === HZ1;
        const back = z === HZ0;
        const left = x === HX0;
        const right = x === HX1;

        let color: string;
        if (back) color = WALL_DARK;
        else if (left || right) color = WALL_DARK;
        else color = WALL;

        // Door — front, x ∈ {-1, 0}, y ∈ {1, 2}
        if (front && (x === -1 || x === 0) && (y === 1 || y === 2)) {
          color = y === 1 ? DOOR : DOOR_PANEL;
        }
        // Door knob beside the door
        if (front && x === 1 && y === 1) color = DOOR_KNOB;

        // Front trim
        if (front && y === 3 && (x === -1 || x === 0)) color = WALL_LIGHT;

        // Front windows on the corners
        if (front && y === 2 && (x === HX0 || x === HX1)) color = WINDOW;

        // Side windows
        if ((left || right) && y === 2 && z === HZ0 + 1) color = WINDOW;

        // Back window
        if (back && y === 2 && (x === -1 || x === 0)) color = WINDOW_DARK;

        v.push([x, y, z, color]);
      }
    }
  }

  // Roof — pyramidal hip with overhang.
  // Layer y=4: overhang by 1 in each direction
  for (let x = HX0 - 1; x <= HX1 + 1; x++) {
    for (let z = HZ0 - 1; z <= HZ1 + 1; z++) {
      const edge = x === HX0 - 1 || x === HX1 + 1 || z === HZ0 - 1 || z === HZ1 + 1;
      v.push([x, 4, z, edge ? ROOF_DARK : ROOF]);
    }
  }
  // Layer y=5: back to house width (skip the cube the chimney occupies)
  for (let x = HX0; x <= HX1; x++) {
    for (let z = HZ0; z <= HZ1; z++) {
      if (x === HX1 - 1 && z === HZ0) continue;
      const front = z === HZ1;
      v.push([x, 5, z, front ? ROOF : ROOF_DARK]);
    }
  }
  // Ridge at y=6
  for (let x = HX0; x <= HX1; x++) {
    v.push([x, 6, HZ0 + 1, ROOF_RIDGE]);
  }

  // Chimney at back-right of roof
  v.push([HX1 - 1, 5, HZ0, CHIMNEY]);
  v.push([HX1 - 1, 6, HZ0, CHIMNEY_TOP]);

  return v;
}

function buildTree(cx: number, cz: number, size: "S" | "M" | "L"): Voxel[] {
  const v: Voxel[] = [];
  const noise = (x: number, y: number, z: number) =>
    (((x * 7 + y * 13 + z * 3) % 7) + 7) % 7;
  const fcol = (x: number, y: number, z: number) => {
    const n = noise(x, y, z);
    if (n < 2) return FOLIAGE_DARK;
    if (n < 5) return FOLIAGE;
    return FOLIAGE_LIGHT;
  };

  if (size === "S") {
    v.push([cx, 1, cz, TRUNK_DARK]);
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++)
        v.push([cx + dx, 2, cz + dz, fcol(cx + dx, 2, cz + dz)]);
    v.push([cx, 3, cz, FOLIAGE_LIGHT]);
  } else if (size === "M") {
    v.push([cx, 1, cz, TRUNK_DARK]);
    v.push([cx, 2, cz, TRUNK]);
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++)
        for (let dy = 3; dy <= 4; dy++) {
          if (Math.abs(dx) + Math.abs(dz) === 2 && dy === 4) continue;
          v.push([cx + dx, dy, cz + dz, fcol(cx + dx, dy, cz + dz)]);
        }
    v.push([cx, 5, cz, FOLIAGE_LIGHT]);
  } else {
    // L
    v.push([cx, 1, cz, TRUNK_DARK]);
    v.push([cx, 2, cz, TRUNK]);
    v.push([cx, 3, cz, TRUNK]);
    // Rounded 5x5 at y=4
    for (let dx = -2; dx <= 2; dx++)
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
        v.push([cx + dx, 4, cz + dz, fcol(cx + dx, 4, cz + dz)]);
      }
    // 3x3 at y=5
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++)
        v.push([cx + dx, 5, cz + dz, fcol(cx + dx, 5, cz + dz)]);
    v.push([cx, 6, cz, FOLIAGE_LIGHT]);
    // Fruit accents
    v.push([cx + 1, 4, cz - 1, FRUIT]);
    v.push([cx - 1, 4, cz + 1, FRUIT]);
    v.push([cx + 1, 5, cz, FRUIT]);
  }
  return v;
}

function buildFence(): Voxel[] {
  const v: Voxel[] = [];
  // Bottom edge with gate gap at x ∈ {-1, 0}
  for (let x = X0; x <= X1; x++) {
    if (x === -1 || x === 0) continue;
    v.push([x, 1, Z1, FENCE]);
  }
  // Top edge
  for (let x = X0; x <= X1; x++) {
    v.push([x, 1, Z0, FENCE]);
  }
  // Left edge
  for (let z = Z0 + 1; z <= Z1 - 1; z++) {
    v.push([X0, 1, z, FENCE]);
  }
  // Right edge
  for (let z = Z0 + 1; z <= Z1 - 1; z++) {
    v.push([X1, 1, z, FENCE]);
  }
  return v;
}

function buildGarden(): Voxel[] {
  const v: Voxel[] = [];
  const palette = [FLOWER_Y, PLANT, FLOWER_R, PLANT, FLOWER_P, PLANT];
  let i = 0;
  for (let x = GX0; x <= GX1; x++) {
    for (let z = GZ0; z <= GZ1; z++) {
      v.push([x, 1, z, palette[i % palette.length]]);
      i++;
    }
  }
  return v;
}

function buildMailbox(): Voxel[] {
  // A single landmark at the gate — sits inside the gate gap (x=-1) so it
  // doesn't collide with a fence cube.
  return [
    [-1, 1, Z1, TRUNK_DARK],
    [-1, 2, Z1, FENCE],
  ];
}

/* Window flower boxes flanking the front of the house — two flower cubes
 * planted on the grass tiles directly under the front-corner windows. */
function buildWindowBoxes(): Voxel[] {
  return [
    [HX0, 1, HZ1 + 1, FLOWER_R],
    [HX1, 1, HZ1 + 1, FLOWER_Y],
  ];
}

/* Stacked barrel beside the house — small prop east of the front door. */
function buildBarrel(): Voxel[] {
  const bx = HX1 + 1;
  const bz = HZ1;
  return [
    [bx, 1, bz, BARREL],
    [bx, 2, bz, BARREL_RING],
  ];
}

/* Stepping stones bridging the main path to the north edge of the garden. */
function buildSteppingStones(): Voxel[] {
  const v: Voxel[] = [];
  for (let x = 1; x < GX0; x++) {
    v.push([x, 1, 0, x % 2 === 0 ? STONE : STONE_DARK]);
  }
  return v;
}

/* A single lily pad on the pond. */
function buildLilyPad(): Voxel[] {
  return [[POND_X0 + 1, 1, POND_Z0 + 1, FOLIAGE_LIGHT]];
}

/* A small scarecrow standing on the east side of the garden — six cubes
 * forming a T-pose figure on a pole. Sits on grass east of the plant rows. */
function buildScarecrow(): Voxel[] {
  const sx = GX1 + 2;          // = 8: two tiles east of garden
  const sz = Math.round((GZ0 + GZ1) / 2); // = 1: middle of garden depth
  return [
    [sx, 1, sz, TRUNK],          // pole base
    [sx, 2, sz, SHIRT_RED],      // shirt
    [sx - 1, 2, sz, SHIRT_RED],  // left arm
    [sx + 1, 2, sz, SHIRT_RED],  // right arm
    [sx, 3, sz, SKIN],           // burlap head
    [sx, 4, sz, HAIR],           // hat
  ];
}

/* Sparse single-cube flowers scattered on the grass — small visual interest
 * without filling the breathing room. Each entry is [x, z, color]. */
const SCATTERED_FLOWERS: Array<[number, number, string]> = [
  [-9, -6, FLOWER_P],
  [-3, 4, FLOWER_Y],
  [-4, -1, FLOWER_Y],
  [7, 5, FLOWER_P],
  [3, -5, FLOWER_R],
  [8, -3, FLOWER_Y],
  [9, 2, FLOWER_R],
];

function buildScatteredFlowers(): Voxel[] {
  return SCATTERED_FLOWERS.map(
    ([x, z, c]) => [x, 1, z, c] as Voxel
  );
}

function buildStaticWorld(): Voxel[] {
  return [
    ...buildGround(),
    ...buildFence(),
    ...buildHouse(),
    ...buildGarden(),
    ...buildMailbox(),
    ...buildWindowBoxes(),
    ...buildBarrel(),
    ...buildSteppingStones(),
    ...buildLilyPad(),
    ...buildScarecrow(),
    ...buildScatteredFlowers(),
    // Trees — kept sparse and spread to opposite quadrants for breathing room.
    ...buildTree(-7, -4, "L"),
    ...buildTree(6, -4, "M"),
    ...buildTree(-8, 6, "S"),
    ...buildTree(9, 5, "S"),
  ];
}

const STATIC_VOXELS = buildStaticWorld();

/* ─── Animated entities ─── */

/* Farmer walks back and forth along the path between the doorstep (z=-1)
 * and the gate (z=Z1). Triangle wave gives a constant-speed pace. */
function buildFarmer(t: number): Voxel[] {
  const period = 11000;
  const phase = (t % period) / period;
  const tri = phase < 0.5 ? phase * 2 : 2 - phase * 2;
  const zStart = Z1;       // gate
  const zEnd = HZ1 + 1;    // doorstep tile
  const z = zStart - tri * (zStart - zEnd);
  const x = 0;
  const bob = Math.sin(t * 0.012) * 0.08;
  return [
    [x, 1 + bob, z, PANTS],
    [x, 2 + bob, z, SHIRT_RED],
    [x, 3 + bob, z, SKIN],
    [x, 4 + bob, z, HAIR],
  ];
}

/* Gardener tends the garden from its west edge, bobbing head over plants.
 * Integer x so they don't half-occupy the first plant column's cube. */
function buildGardener(t: number): Voxel[] {
  const x = GX0 - 1;
  const z = Math.round((GZ0 + GZ1) / 2);
  const leanCycle = Math.abs(Math.sin(t * 0.0035));
  const headDrop = leanCycle * 0.6;
  return [
    [x, 1, z, PANTS],
    [x, 2, z, SHIRT_TEAL],
    [x, 3 - headDrop * 0.3, z, SKIN],
    [x, 4 - headDrop, z, HAIR],
  ];
}

/* Dog wanders in a loose loop south of the stepping stones — stays clear of
 * the path, the stones at z=1, and the gardener at z≈1. */
function buildDog(t: number): Voxel[] {
  const period = 13000;
  const ang = ((t % period) / period) * Math.PI * 2;
  const x = 0 + Math.cos(ang) * 2.5;
  const z = 4 + Math.sin(ang) * 1.4;
  return [[x, 1, z, DOG]];
}

/* Chicken pecks around south of the pond, on the grass. */
function buildChicken(t: number): Voxel[] {
  const period = 9000;
  const ang = ((t % period) / period) * Math.PI * 2;
  const x = -3.5 + Math.cos(ang) * 1.4;
  const z = 6 + Math.sin(ang) * 0.8;
  return [[x, 1, z, CHICKEN_BODY]];
}

/* Bird flies a slow elliptical loop high above the village. */
function buildBird(t: number): Voxel[] {
  const period = 10500;
  const ang = ((t % period) / period) * Math.PI * 2;
  const cx = -1 + Math.cos(ang) * 5.5;
  const cz = 0 + Math.sin(ang) * 4.0;
  const cy = 8 + Math.sin(ang * 2) * 0.6;
  return [[cx, cy, cz, BIRD]];
}

/* Three smoke puffs climb out of the chimney at staggered phases and reset. */
function buildSmoke(t: number): Voxel[] {
  const v: Voxel[] = [];
  const cx = HX1 - 1;          // = 0  (back-right of roof)
  const cz = HZ0;              // = -4 (back row of house)
  const baseY = 7;
  const lifespan = 3200;
  const colors = [SMOKE_DARK, SMOKE_MID, SMOKE_LIGHT];
  for (let i = 0; i < 3; i++) {
    const phase = ((t + i * (lifespan / 3)) % lifespan) / lifespan;
    if (phase < 0.04) continue;
    const y = baseY + phase * 3.6;
    const drift = Math.sin(phase * Math.PI * 1.8) * 0.35;
    v.push([cx + drift, y, cz + drift * 0.5, colors[i]]);
  }
  return v;
}

/* ─── Rendering pipeline (inlined; mirrors PixelTree3D) ─── */
type ShadeKey = "top" | "bot" | "front" | "back" | "right" | "left";
const SHADE: Record<ShadeKey, number> = {
  top: 1.18,
  bot: 0.42,
  front: 1.0,
  back: 0.66,
  right: 0.84,
  left: 0.6,
};

function shade(hex: string, mult: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * mult)));
  return `rgb(${c(r)},${c(g)},${c(b)})`;
}

interface Face {
  vs: [Vec3, Vec3, Vec3, Vec3];
  color: string;
  cz: number;
}

const FACE_DEFS: Array<{ offsets: [Vec3, Vec3, Vec3, Vec3]; shade: ShadeKey }> = [
  { offsets: [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]], shade: "top" },
  { offsets: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], shade: "bot" },
  { offsets: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], shade: "front" },
  { offsets: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], shade: "back" },
  { offsets: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], shade: "right" },
  { offsets: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], shade: "left" },
];

function buildFaces(
  voxels: Voxel[],
  rotY: number,
  rotX: number,
  yCenter: number
): Face[] {
  const cYr = Math.cos(rotY);
  const sYr = Math.sin(rotY);
  const cXr = Math.cos(rotX);
  const sXr = Math.sin(rotX);

  const rotate = (x: number, y: number, z: number): Vec3 => {
    const y0 = y - yCenter;
    const x1 = x * cYr + z * sYr;
    const z1 = -x * sYr + z * cYr;
    const y2 = y0 * cXr - z1 * sXr;
    const z2 = y0 * sXr + z1 * cXr;
    return [x1, y2, z2];
  };

  const faces: Face[] = [];
  voxels.forEach(([vx, vy, vz, color]) => {
    FACE_DEFS.forEach(({ offsets, shade: sk }) => {
      const vs = offsets.map(([ox, oy, oz]) =>
        rotate(vx + ox, vy + oy, vz + oz)
      ) as [Vec3, Vec3, Vec3, Vec3];
      const cross =
        (vs[1][0] - vs[0][0]) * (vs[2][1] - vs[0][1]) -
        (vs[1][1] - vs[0][1]) * (vs[2][0] - vs[0][0]);
      if (cross <= 0) return;
      const cz = (vs[0][2] + vs[1][2] + vs[2][2] + vs[3][2]) / 4;
      faces.push({ vs, color: shade(color, SHADE[sk]), cz });
    });
  });
  faces.sort((a, b) => a.cz - b.cz);
  return faces;
}

/* ─── Component ─── */

interface Props {
  width?: number;
  height?: number;
  delay?: number;
}

/* Initial top-down-with-tilt angle. User can drag to rotate from here. */
const INITIAL_ROT_Y = -0.35;
const INITIAL_ROT_X = 1.0;
/* Allowed pitch range so the user can't flip the world or look from below. */
const ROT_X_MIN = 0.45;
const ROT_X_MAX = 1.30;
const Y_CENTER = 1;
/* Bounds large enough that the world's diagonal (after any rotY) and the
 * tall elements (chimney + smoke + bird) stay on-canvas at every angle. */
const SCENE_W = 30;
const SCENE_H = 28;

export function PixelVillage({
  width = 900,
  height = 620,
  delay = 0.35,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const rotRef = useRef({ y: INITIAL_ROT_Y, x: INITIAL_ROT_X });
  const draggingRef = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    // CSS sizing is handled by the wrapper (fluid w/ aspect ratio); we only
    // need to fix the internal rendering resolution here.
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = false;

    const scale = Math.min(width / SCENE_W, height / SCENE_H) * 0.94;
    const cx0 = width / 2;
    const cy0 = height / 2 + scale * 0.6;

    let raf = 0;
    const t0 = performance.now();

    const render = () => {
      const t = performance.now() - t0;
      ctx.clearRect(0, 0, width, height);

      // Soft ground halo — sits under the world so rotation doesn't drag it.
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.beginPath();
      ctx.ellipse(
        cx0,
        cy0 + scale * 1.4,
        (SCENE_W / 2.0) * scale,
        scale * 1.6,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      const voxels: Voxel[] = [
        ...STATIC_VOXELS,
        ...buildFarmer(t),
        ...buildGardener(t),
        ...buildDog(t),
        ...buildChicken(t),
        ...buildBird(t),
        ...buildSmoke(t),
      ];

      const faces = buildFaces(
        voxels,
        rotRef.current.y,
        rotRef.current.x,
        Y_CENTER
      );

      faces.forEach((face) => {
        const [a, b, c, d] = face.vs;
        ctx.beginPath();
        ctx.moveTo(cx0 + a[0] * scale, cy0 - a[1] * scale);
        ctx.lineTo(cx0 + b[0] * scale, cy0 - b[1] * scale);
        ctx.lineTo(cx0 + c[0] * scale, cy0 - c[1] * scale);
        ctx.lineTo(cx0 + d[0] * scale, cy0 - d[1] * scale);
        ctx.closePath();
        ctx.fillStyle = face.color;
        ctx.fill();
        ctx.lineWidth = 0.5;
        ctx.strokeStyle = "rgba(0,0,0,0.28)";
        ctx.stroke();
      });

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [width, height]);

  /* Drag-to-rotate. Listeners hop onto the window so the drag survives the
   * pointer leaving the canvas. rotX is clamped so the user can't flip the
   * scene upside down or look at it from below. */
  const onPointerDown = useCallback((e: React.PointerEvent) => {
    draggingRef.current = true;
    lastPointer.current = { x: e.clientX, y: e.clientY };

    const onMove = (ev: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = ev.clientX - lastPointer.current.x;
      const dy = ev.clientY - lastPointer.current.y;
      lastPointer.current = { x: ev.clientX, y: ev.clientY };
      rotRef.current.y += dx * 0.012;
      rotRef.current.x = Math.max(
        ROT_X_MIN,
        Math.min(ROT_X_MAX, rotRef.current.x + dy * 0.009)
      );
    };

    const onUp = () => {
      draggingRef.current = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }, []);

  const liftRef = useRef<gsap.core.Tween | null>(null);
  const onEnter = useCallback(() => {
    if (!wrapperRef.current) return;
    liftRef.current?.kill();
    liftRef.current = gsap.to(wrapperRef.current, {
      y: -6,
      duration: 0.3,
      ease: "power3.out",
    });
  }, []);
  const onLeave = useCallback(() => {
    if (!wrapperRef.current) return;
    liftRef.current?.kill();
    liftRef.current = gsap.to(wrapperRef.current, {
      y: 0,
      duration: 0.35,
      ease: "power3.out",
    });
  }, []);

  /* The wrapper rests at scale 1.35 so the village visually fills more of
   * the hero without us having to change the grid ratio or the voxel coords.
   * GSAP preserves this scale during the hover-lift y-animation since that
   * tween only writes the `y` property. */
  useGSAP(
    () => {
      if (!wrapperRef.current) return;
      gsap.set(wrapperRef.current, { opacity: 0, y: 24, scale: 1.0 });
      gsap.to(wrapperRef.current, {
        opacity: 1,
        y: 0,
        scale: 1.35,
        duration: 1.2,
        delay,
        ease: "power3.out",
      });
    },
    { scope: wrapperRef, dependencies: [delay] }
  );

  return (
    <div
      ref={wrapperRef}
      className="relative select-none touch-none cursor-grab active:cursor-grabbing w-full"
      style={{
        maxWidth: width,
        aspectRatio: `${width} / ${height}`,
      }}
      onPointerDown={onPointerDown}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      aria-label="Rotatable pixel-art village scene with live activity"
      role="img"
    >
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        style={{ imageRendering: "pixelated" }}
      />

      <div
        className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-sm pointer-events-none opacity-75 hover:opacity-100 transition-opacity"
        style={{ backgroundColor: "rgba(12,10,9,0.55)" }}
      >
        <svg viewBox="0 0 20 20" fill="none" className="w-3 h-3">
          <path
            d="M4 10H16M16 10L12 6M16 10L12 14M4 10L8 6M4 10L8 14"
            stroke="rgba(245,240,235,0.85)"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span
          className="font-mono uppercase tracking-[0.24em] font-bold"
          style={{ fontSize: 8, color: "rgba(245,240,235,0.85)" }}
        >
          Drag · Rotate
        </span>
      </div>
    </div>
  );
}
