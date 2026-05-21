"use client";

/* ──────────────────────────────────────────────────────────────────────────
 * PixelTree3D / PixelScene3D — a generic voxel scene rendered to HTML5
 * canvas via a small software 3D pipeline:
 *   rotate (Y, then X) → orthographic project → back-face cull →
 *   painter's-algorithm depth sort → fill polygon + outline
 *
 * Two pre-built scenes are exported (TREE_VOXELS / HOUSE_VOXELS) and the
 * Case Studies hero instantiates the component twice — each instance owns
 * its own rotation state, drag handlers, and animation loop, so the tree
 * and house spin independently.
 * ────────────────────────────────────────────────────────────────────── */

import { useCallback, useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/* ─── Palette ─── */
const TRUNK = "#7A4E2A";
const TRUNK_DARK = "#5C3A1F";
const FOLIAGE = "#3FA34D";
const FOLIAGE_DARK = "#266D34";
const FOLIAGE_LIGHT = "#62CE6A";
const FOLIAGE_MID = "#41B452";
const FRUIT = "#E84B4B";
const FLOWER = "#F5C84A";

const WALL = "#E8D4A0";
const WALL_DARK = "#B89E73";
const WALL_LIGHT = "#F2E1B0";
const FOUNDATION = "#544A40";
const STEP = "#7A6E60";
const DOOR = "#5A3717";
const DOOR_PANEL = "#7C4D24";
const DOOR_KNOB = "#F5C84A";
const WINDOW = "#5FB8F0";
const WINDOW_DARK = "#3E8FBE";
const WINDOW_TRIM = "#F5E6BD";
const ROOF = "#C44A3F";
const ROOF_LIGHT = "#DE6353";
const ROOF_DARK = "#882D24";
const ROOF_RIDGE = "#5B1E18";
const CHIMNEY = "#7A7269";
const CHIMNEY_TOP = "#3D3935";
const FLOWERBED = "#3A2A1A";

/* ─── Voxel type ─── */
type Voxel = [number, number, number, string];

/* ───────────────────────── TREE ───────────────────────── */

function foliageColor(x: number, y: number, z: number): string {
  const sun = x + z;
  const noise = ((x * 7 + y * 13 + z * 3) % 5 + 5) % 5;
  if (sun >= 2) return noise === 0 ? FOLIAGE : FOLIAGE_LIGHT;
  if (sun <= -2) return noise === 0 ? FOLIAGE_DARK : FOLIAGE;
  return noise < 2 ? FOLIAGE_MID : noise < 4 ? FOLIAGE : FOLIAGE_LIGHT;
}

function isRounded5(x: number, z: number): boolean {
  return !(Math.abs(x) === 2 && Math.abs(z) === 2);
}

const TREE_ACCENTS: Record<string, string> = {
  "1,4,2": FRUIT,
  "-2,3,0": FRUIT,
  "0,5,-2": FRUIT,
  "2,4,-1": FLOWER,
  "-1,5,1": FLOWER,
  "2,3,1": FRUIT,
};

function buildTree(): Voxel[] {
  const v: Voxel[] = [];

  /* Trunk */
  v.push([0, 0, 0, TRUNK_DARK]);
  v.push([0, 1, 0, TRUNK]);
  v.push([0, 2, 0, TRUNK]);

  const place = (x: number, y: number, z: number) => {
    const key = `${x},${y},${z}`;
    const color = TREE_ACCENTS[key] ?? foliageColor(x, y, z);
    v.push([x, y, z, color]);
  };

  for (let x = -2; x <= 2; x++) {
    for (let z = -2; z <= 2; z++) {
      if (!isRounded5(x, z)) continue;
      place(x, 3, z);
    }
  }
  for (let x = -2; x <= 2; x++) {
    for (let z = -2; z <= 2; z++) {
      if (!isRounded5(x, z)) continue;
      place(x, 4, z);
    }
  }
  for (let x = -1; x <= 1; x++) {
    for (let z = -1; z <= 1; z++) {
      place(x, 5, z);
    }
  }
  place(0, 6, 0);
  place(1, 6, 0);
  place(-1, 6, 0);
  place(0, 6, 1);
  place(0, 6, -1);
  place(0, 7, 0);

  /* Organic bumps — break the stepped silhouette */
  v.push([3, 4, 0, FOLIAGE_LIGHT]);
  v.push([-3, 4, 1, FOLIAGE]);
  v.push([0, 4, 3, FOLIAGE_MID]);
  v.push([0, 4, -3, FOLIAGE_DARK]);
  v.push([2, 5, -1, FOLIAGE_LIGHT]);
  v.push([-2, 5, -1, FOLIAGE_MID]);

  return v;
}

/* ───────────────────────── HOUSE ───────────────────────── */

/* The house is built around its own local (0,0,0) origin and then offset
 * so the visual center sits near world (0, 3, 0). All literal x/z below
 * already include the centering offset. */
function buildHouse(): Voxel[] {
  const v: Voxel[] = [];

  const W = 6; // width along x
  const D = 5; // depth along z
  const H = 4; // wall height (y = 0 = foundation row, y = 1..3 = wall)

  /* Offsets so the house's geometric centre is roughly at world origin. */
  const ox = -Math.floor(W / 2); // -3
  const oz = -Math.floor(D / 2); // -2

  /* ── Walls — solid box. Foundation row is darker stone; back/side walls
       are slightly darker than the front to suggest shadow without
       depending on the per-face shading. ── */
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      for (let z = 0; z < D; z++) {
        let color: string;
        if (y === 0) color = FOUNDATION;
        else if (z === 0) color = WALL_DARK; // back wall
        else if (x === 0 || x === W - 1) color = WALL_DARK; // side walls
        else color = WALL; // front-and-interior facing

        const front = z === D - 1;
        const back = z === 0;
        const left = x === 0;
        const right = x === W - 1;

        /* Door — 1 cube wide, 2 cubes tall, slightly left of centre */
        if (front && x === 2 && (y === 1 || y === 2)) {
          color = y === 1 ? DOOR : DOOR_PANEL;
        }
        /* Door-knob — replaces a wall cube next to the door at y=1 so it
         * reads as a brass dot beside the door panel. */
        if (front && x === 3 && y === 1) color = DOOR_KNOB;

        /* Front windows — left and right of the wall, middle height */
        if (front && y === 2 && (x === 0 || x === W - 1)) color = WINDOW;

        /* Window trim above the front windows (top row, y=3) */
        if (front && y === 3 && (x === 0 || x === W - 1)) color = WINDOW_TRIM;

        /* Side-wall windows */
        if (left && y === 2 && (z === 1 || z === 3)) color = WINDOW;
        if (right && y === 2 && (z === 1 || z === 3)) color = WINDOW;

        /* Back-wall window (centred) */
        if (back && y === 2 && (x === 2 || x === 3)) color = WINDOW_DARK;

        /* A horizontal trim band under the windows */
        if (y === 2 && front && x !== 0 && x !== W - 1 && x !== 2 && x !== 3) {
          color = WALL_LIGHT;
        }

        v.push([ox + x, y, oz + z, color]);
      }
    }
  }

  /* ── Roof — pyramidal hip with overhanging eaves on the bottom layer ── */
  /* y = H (top of walls + 1): full overhang, 1 cube past each wall */
  for (let x = -1; x <= W; x++) {
    for (let z = -1; z <= D; z++) {
      const edgeShadow = z === D || z === -1 || x === -1 || x === W;
      v.push([ox + x, H, oz + z, edgeShadow ? ROOF_DARK : ROOF]);
    }
  }
  /* y = H+1: inset by 1, top of slope getting lighter on the front */
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < D; z++) {
      const color = z >= D - 2 ? ROOF_LIGHT : ROOF;
      v.push([ox + x, H + 1, oz + z, color]);
    }
  }
  /* y = H+2: inset further, only the inner band */
  for (let x = 1; x < W - 1; x++) {
    for (let z = 1; z < D - 1; z++) {
      v.push([ox + x, H + 2, oz + z, ROOF_DARK]);
    }
  }
  /* y = H+3: single ridge row along x (the visible peak) */
  for (let x = 2; x < W - 2; x++) {
    v.push([ox + x, H + 3, oz + Math.floor(D / 2), ROOF_RIDGE]);
  }

  /* ── Chimney — back-right of the roof, 3 cubes tall ── */
  const cx = W - 2; // chimney x
  const cz = 0; // chimney z (at back)
  v.push([ox + cx, H + 1, oz + cz, CHIMNEY]);
  v.push([ox + cx, H + 2, oz + cz, CHIMNEY]);
  v.push([ox + cx, H + 3, oz + cz, CHIMNEY_TOP]);

  /* ── Doorstep + path stones in front of the door ── */
  v.push([ox + 2, 0, oz + D, STEP]);
  v.push([ox + 2, 0, oz + D + 1, STEP]);

  /* ── Flower beds flanking the path ── */
  v.push([ox + 1, 0, oz + D, FLOWERBED]);
  v.push([ox + 1, 1, oz + D, FLOWER]);
  v.push([ox + 3, 0, oz + D, FLOWERBED]);
  v.push([ox + 3, 1, oz + D, FRUIT]);

  /* ── Window-shutter accents beside each front window (thin trim band) ── */
  v.push([ox + 0, 1, oz + D - 1, WALL_LIGHT]);
  v.push([ox + W - 1, 1, oz + D - 1, WALL_LIGHT]);

  return v;
}

/* ─── Pre-built voxel scenes + their bounding-box budgets ─── */
export const TREE_VOXELS: Voxel[] = buildTree();
export const HOUSE_VOXELS: Voxel[] = buildHouse();

export const TREE_DIMS = { sceneW: 9, sceneH: 9, yCenter: 3 };
export const HOUSE_DIMS = { sceneW: 11, sceneH: 9, yCenter: 3 };

/* ─── Face shading — fixed per local face direction so the scene reads as
 * lit by a stable cartoon light no matter how it rotates. ─── */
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
  const clamp = (val: number) =>
    Math.max(0, Math.min(255, Math.round(val * mult)));
  return `rgb(${clamp(r)},${clamp(g)},${clamp(b)})`;
}

type Vec3 = [number, number, number];

interface Face {
  vs: [Vec3, Vec3, Vec3, Vec3];
  color: string;
  cz: number;
}

const FACE_DEFS: Array<{
  offsets: [Vec3, Vec3, Vec3, Vec3];
  shade: ShadeKey;
}> = [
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
    FACE_DEFS.forEach(({ offsets, shade: shadeKey }) => {
      const vs = offsets.map(([ox, oy, oz]) =>
        rotate(vx + ox, vy + oy, vz + oz)
      ) as [Vec3, Vec3, Vec3, Vec3];

      const v0 = vs[0];
      const v1 = vs[1];
      const v2 = vs[2];
      const cross =
        (v1[0] - v0[0]) * (v2[1] - v0[1]) -
        (v1[1] - v0[1]) * (v2[0] - v0[0]);
      if (cross <= 0) return;

      const centerZ =
        (vs[0][2] + vs[1][2] + vs[2][2] + vs[3][2]) / 4;
      faces.push({ vs, color: shade(color, SHADE[shadeKey]), cz: centerZ });
    });
  });

  faces.sort((a, b) => a.cz - b.cz);
  return faces;
}

/* ─────────────────── Component ─────────────────── */

interface Props {
  voxels: Voxel[];
  sceneW: number;
  sceneH: number;
  yCenter?: number;
  width?: number;
  height?: number;
  initialRotY?: number;
  initialRotX?: number;
  /* Optional entrance delay (s) so two scenes can stagger in. */
  delay?: number;
}

export function PixelTree3D({
  voxels,
  sceneW,
  sceneH,
  yCenter = 3,
  width = 320,
  height = 400,
  initialRotY = -0.45,
  initialRotX = -0.2,
  delay = 0.35,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const rotRef = useRef({ y: initialRotY, x: initialRotX });
  const autoYRef = useRef(0);
  const draggingRef = useRef(false);
  const hoveringRef = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });

  /* Render loop — runs continuously, reads from refs each frame so it
   * picks up rotation/hover/drag state without re-subscribing. */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = false;

    const scale = Math.min(width / sceneW, height / sceneH) * 0.94;
    const cx0 = width / 2;
    const cy0 = height / 2 + scale * 0.9;

    let raf = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      /* Soft ground shadow — sized to roughly cover the visible footprint */
      const groundRx = (sceneW / 2.4) * scale;
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.beginPath();
      ctx.ellipse(
        cx0,
        cy0 + scale * 3.1,
        groundRx,
        scale * 0.5,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      if (!draggingRef.current && !hoveringRef.current) {
        autoYRef.current += 0.0035;
      }

      const faces = buildFaces(
        voxels,
        rotRef.current.y + autoYRef.current,
        rotRef.current.x,
        yCenter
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
        ctx.lineWidth = 0.6;
        ctx.strokeStyle = "rgba(0,0,0,0.32)";
        ctx.stroke();
      });

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [voxels, sceneW, sceneH, yCenter, width, height]);

  /* Drag-to-rotate, with window-level listeners so the drag survives
   * leaving the canvas (mirrors Laptop3D). */
  const onPointerDown = useCallback((e: React.PointerEvent) => {
    draggingRef.current = true;
    lastPointer.current = { x: e.clientX, y: e.clientY };

    const onMove = (ev: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = ev.clientX - lastPointer.current.x;
      const dy = ev.clientY - lastPointer.current.y;
      lastPointer.current = { x: ev.clientX, y: ev.clientY };
      rotRef.current.y += dx * 0.013;
      rotRef.current.x = Math.max(
        -0.75,
        Math.min(0.55, rotRef.current.x + dy * 0.009)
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
    hoveringRef.current = true;
    if (wrapperRef.current) {
      liftRef.current?.kill();
      liftRef.current = gsap.to(wrapperRef.current, {
        y: -8,
        duration: 0.3,
        ease: "power3.out",
      });
    }
  }, []);
  const onLeave = useCallback(() => {
    hoveringRef.current = false;
    if (wrapperRef.current) {
      liftRef.current?.kill();
      liftRef.current = gsap.to(wrapperRef.current, {
        y: 0,
        duration: 0.35,
        ease: "power3.out",
      });
    }
  }, []);

  /* Entrance */
  useGSAP(
    () => {
      if (!wrapperRef.current) return;
      gsap.set(wrapperRef.current, { opacity: 0, y: 24, scale: 0.92 });
      gsap.to(wrapperRef.current, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 1.1,
        delay,
        ease: "power3.out",
      });
    },
    { scope: wrapperRef, dependencies: [delay] }
  );

  return (
    <div
      ref={wrapperRef}
      className="relative cursor-grab active:cursor-grabbing select-none touch-none"
      style={{ width, height }}
      onPointerDown={onPointerDown}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      aria-label="Rotatable 3D pixel scene"
      role="img"
    >
      <canvas ref={canvasRef} style={{ display: "block" }} />

      <div
        className="absolute bottom-1 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-sm pointer-events-none opacity-70 hover:opacity-100 transition-opacity"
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
