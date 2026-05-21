"use client";

import { useRef, useEffect } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { colors } from "@/lib/theme";

/* ═══════════════════════════════════════════════════════
   AUTONOMOUS TETRIS BACKGROUND
   - Pre-calculated schedule of piece placements
   - Multiple pieces in flight at once (staggered spawns)
   - Lines clear when rows fill
   - Responsive: regenerates on resize
   - prefers-reduced-motion: shows static landscape only
   ═══════════════════════════════════════════════════════ */

/* ─── Piece definitions (7 tetrominoes × 4 rotations) ─── */

interface Piece {
  rotations: number[][][];
  color: string;
}

const PIECES: Piece[] = [
  // I — bright teal
  {
    rotations: [
      [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
      [[0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0]],
      [[0, 0, 0, 0], [0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0]],
      [[0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0]],
    ],
    color: "#2DD4BF",
  },
  // O — amber
  {
    rotations: [
      [[1, 1], [1, 1]],
      [[1, 1], [1, 1]],
      [[1, 1], [1, 1]],
      [[1, 1], [1, 1]],
    ],
    color: "#F59E0B",
  },
  // T — deep teal
  {
    rotations: [
      [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
      [[0, 1, 0], [0, 1, 1], [0, 1, 0]],
      [[0, 0, 0], [1, 1, 1], [0, 1, 0]],
      [[0, 1, 0], [1, 1, 0], [0, 1, 0]],
    ],
    color: "#14B8A6",
  },
  // S — emerald
  {
    rotations: [
      [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
      [[0, 1, 0], [0, 1, 1], [0, 0, 1]],
      [[0, 0, 0], [0, 1, 1], [1, 1, 0]],
      [[1, 0, 0], [1, 1, 0], [0, 1, 0]],
    ],
    color: "#34D399",
  },
  // Z — rose
  {
    rotations: [
      [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
      [[0, 0, 1], [0, 1, 1], [0, 1, 0]],
      [[0, 0, 0], [1, 1, 0], [0, 1, 1]],
      [[0, 1, 0], [1, 1, 0], [1, 0, 0]],
    ],
    color: "#FB7185",
  },
  // J — indigo
  {
    rotations: [
      [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
      [[0, 1, 1], [0, 1, 0], [0, 1, 0]],
      [[0, 0, 0], [1, 1, 1], [0, 0, 1]],
      [[0, 1, 0], [0, 1, 0], [1, 1, 0]],
    ],
    color: "#818CF8",
  },
  // L — gold
  {
    rotations: [
      [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
      [[0, 1, 0], [0, 1, 0], [0, 1, 1]],
      [[0, 0, 0], [1, 1, 1], [1, 0, 0]],
      [[1, 1, 0], [0, 1, 0], [0, 1, 0]],
    ],
    color: "#FCD34D",
  },
];

/* ─── Board helpers ─── */

function makeEmptyBoard(cols: number, rows: number): number[][] {
  return Array.from({ length: rows }, () => new Array(cols).fill(0));
}

function collides(
  board: number[][],
  shape: number[][],
  x: number,
  y: number,
  cols: number,
  rows: number
): boolean {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue;
      const bx = x + c;
      const by = y + r;
      if (bx < 0 || bx >= cols || by >= rows) return true;
      if (by >= 0 && board[by][bx]) return true;
    }
  }
  return false;
}

function findLandingRow(
  board: number[][],
  shape: number[][],
  x: number,
  cols: number,
  rows: number
): number {
  let y = -shape.length;
  while (!collides(board, shape, x, y + 1, cols, rows)) y++;
  return y;
}

function applyPiece(
  board: number[][],
  shape: number[][],
  x: number,
  y: number,
  pieceIdx: number
) {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue;
      const by = y + r;
      const bx = x + c;
      if (by >= 0 && by < board.length && bx >= 0 && bx < board[0].length) {
        board[by][bx] = pieceIdx + 1;
      }
    }
  }
}

function findFullRows(board: number[][]): number[] {
  const rows: number[] = [];
  for (let r = 0; r < board.length; r++) {
    if (board[r].every((c) => c !== 0)) rows.push(r);
  }
  return rows;
}

function clearAndShift(board: number[][], rowsToClear: number[]) {
  const sorted = [...rowsToClear].sort((a, b) => a - b);
  const cols = board[0].length;
  for (const r of sorted) {
    board.splice(r, 1);
    board.unshift(new Array(cols).fill(0));
  }
}

function columnHeights(board: number[][]): number[] {
  const cols = board[0].length;
  const rows = board.length;
  const h = new Array(cols).fill(0);
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      if (board[r][c]) {
        h[c] = rows - r;
        break;
      }
    }
  }
  return h;
}

function countHoles(board: number[][]): number {
  const cols = board[0].length;
  const rows = board.length;
  let holes = 0;
  for (let c = 0; c < cols; c++) {
    let seenBlock = false;
    for (let r = 0; r < rows; r++) {
      if (board[r][c]) seenBlock = true;
      else if (seenBlock) holes++;
    }
  }
  return holes;
}

function scoreBoard(board: number[][], linesCleared: number): number {
  const h = columnHeights(board);
  const agg = h.reduce((a, b) => a + b, 0);
  const maxH = Math.max(...h);
  let bump = 0;
  for (let i = 0; i < h.length - 1; i++) bump += Math.abs(h[i] - h[i + 1]);
  const holes = countHoles(board);
  return -0.51 * agg - 0.4 * maxH - 0.18 * bump - 4.5 * holes + 3.2 * linesCleared;
}

function findBestPlacement(
  board: number[][],
  piece: Piece,
  cols: number,
  rows: number
): { col: number; rot: number; row: number; linesCleared: number } | null {
  let best: { col: number; rot: number; row: number; linesCleared: number; score: number } | null = null;
  for (let rot = 0; rot < 4; rot++) {
    const shape = piece.rotations[rot];
    const shapeW = shape[0].length;
    for (let col = 0; col <= cols - shapeW; col++) {
      const landRow = findLandingRow(board, shape, col, cols, rows);
      if (landRow < 0) continue; // would lock above the board
      const test = board.map((r) => [...r]);
      applyPiece(test, shape, col, landRow, 0);
      const cleared = findFullRows(test);
      if (cleared.length > 0) clearAndShift(test, cleared);
      const sc = scoreBoard(test, cleared.length);
      if (!best || sc > best.score) {
        best = { col, rot, row: landRow, linesCleared: cleared.length, score: sc };
      }
    }
  }
  return best
    ? { col: best.col, rot: best.rot, row: best.row, linesCleared: best.linesCleared }
    : null;
}

/* ─── Schedule generation ─── */

interface ScheduleEvent {
  spawnTime: number;
  landTime: number;
  pieceIdx: number;
  rot: number;
  col: number;
  startRow: number;
  landingRow: number;
  clears: number[] | null; // rows cleared after this piece locks (in current board frame)
  flashStart: number;
  shiftTime: number;
}

interface Schedule {
  events: ScheduleEvent[];
  initialBoard: number[][];
  loopDuration: number;
}

/* 7-bag piece order — keeps piece distribution even, prevents long droughts */
function bagSequence(count: number): number[] {
  const out: number[] = [];
  while (out.length < count) {
    const bag = [0, 1, 2, 3, 4, 5, 6];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    out.push(...bag);
  }
  return out.slice(0, count);
}

function generateInitialLandscape(cols: number, rows: number): number[][] {
  const board = makeEmptyBoard(cols, rows);
  // Random-ish height profile, 2 to 5 cells tall
  const heights = new Array(cols)
    .fill(0)
    .map(() => 2 + Math.floor(Math.random() * 4));
  for (let c = 0; c < cols; c++) {
    const h = heights[c];
    for (let i = 0; i < h; i++) {
      const r = rows - 1 - i;
      // Random skip to leave some gaps (10% chance)
      if (Math.random() > 0.92) continue;
      const colorIdx = Math.floor(Math.random() * PIECES.length);
      board[r][c] = colorIdx + 1;
    }
  }
  return board;
}

function generateSchedule(
  cols: number,
  rows: number,
  pieceCount: number,
  spawnInterval: number,
  fallDuration: number
): Schedule {
  const initialBoard = generateInitialLandscape(cols, rows);
  const board = initialBoard.map((r) => [...r]);
  const order = bagSequence(pieceCount);
  const events: ScheduleEvent[] = [];

  let t = 0;
  for (let i = 0; i < pieceCount; i++) {
    const pieceIdx = order[i];
    const piece = PIECES[pieceIdx];
    let placement = findBestPlacement(board, piece, cols, rows);

    // If we can't place (stack too tall), reset the board mid-schedule
    if (!placement) {
      const fresh = generateInitialLandscape(cols, rows);
      board.length = 0;
      board.push(...fresh.map((r) => [...r]));
      placement = findBestPlacement(board, piece, cols, rows);
      if (!placement) break;
    }

    const shape = piece.rotations[placement.rot];
    const startRow = -shape.length;
    const spawnTime = t;
    const landTime = t + fallDuration;

    // Apply to virtual board
    applyPiece(board, shape, placement.col, placement.row, pieceIdx);
    const cleared = findFullRows(board);
    if (cleared.length > 0) {
      clearAndShift(board, cleared);
    }

    events.push({
      spawnTime,
      landTime,
      pieceIdx,
      rot: placement.rot,
      col: placement.col,
      startRow,
      landingRow: placement.row,
      clears: cleared.length > 0 ? cleared : null,
      flashStart: landTime + 0.05,
      shiftTime: landTime + 0.5,
    });

    t += spawnInterval;
  }

  return {
    events,
    initialBoard,
    loopDuration: t + fallDuration + 1.2,
  };
}

/* ─── Component ─── */

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function BackgroundTetris() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    interface Runtime {
      cols: number;
      rows: number;
      cellSize: number;
      offsetX: number;
      offsetY: number;
      schedule: Schedule;
      board: number[][];
      eventIdx: number;
      activeClears: {
        rows: number[];
        flashStart: number;
        shiftTime: number;
      }[];
      startTime: number;
    }

    let rt: Runtime | null = null;

    const setup = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = wrapper.clientWidth;
      const h = wrapper.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Cell size: scales with viewport — tighter on mobile, larger on big screens
      let cellSize: number;
      if (w < 640) cellSize = 22;
      else if (w < 1024) cellSize = 26;
      else if (w < 1536) cellSize = 30;
      else cellSize = 34;

      const cols = Math.floor(w / cellSize);
      const rows = Math.floor(h / cellSize);
      const offsetX = Math.floor((w - cols * cellSize) / 2);
      const offsetY = Math.floor((h - rows * cellSize) / 2);

      // Slightly slower pace on small screens (fewer pieces in air)
      const spawnInterval = w < 640 ? 0.65 : 0.45;
      const fallDuration = 2.0;
      const pieceCount = 180;

      const schedule = generateSchedule(
        cols,
        rows,
        pieceCount,
        spawnInterval,
        fallDuration
      );

      rt = {
        cols,
        rows,
        cellSize,
        offsetX,
        offsetY,
        schedule,
        board: schedule.initialBoard.map((r) => [...r]),
        eventIdx: 0,
        activeClears: [],
        startTime: performance.now(),
      };
    };

    setup();

    /* ── Resize handling (debounced via rAF) ── */
    let resizeRaf = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        setup();
      });
    });
    ro.observe(wrapper);

    /* ── Draw helpers ── */
    const drawCell = (
      x: number,
      y: number,
      size: number,
      color: string,
      alpha: number,
      glow = false
    ) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      // Solid fill
      ctx.fillStyle = color;
      ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
      // Inner top-left highlight for depth
      ctx.globalAlpha = alpha * 0.55;
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fillRect(x + 1, y + 1, size - 2, 1.5);
      ctx.fillRect(x + 1, y + 1, 1.5, size - 2);
      // Inner bottom-right shadow
      ctx.globalAlpha = alpha * 0.5;
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fillRect(x + 1, y + size - 2.5, size - 2, 1.5);
      ctx.fillRect(x + size - 2.5, y + 1, 1.5, size - 2);
      // Outer border for crisp edge
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
      if (glow) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
      }
      ctx.restore();
    };

    const drawGridLines = (
      cols: number,
      rows: number,
      cs: number,
      ox: number,
      oy: number
    ) => {
      ctx.save();
      ctx.globalAlpha = 0.06;
      ctx.strokeStyle = colors.stone[600];
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      for (let r = 0; r <= rows; r++) {
        ctx.moveTo(ox, oy + r * cs);
        ctx.lineTo(ox + cols * cs, oy + r * cs);
      }
      for (let c = 0; c <= cols; c++) {
        ctx.moveTo(ox + c * cs, oy);
        ctx.lineTo(ox + c * cs, oy + rows * cs);
      }
      ctx.stroke();
      ctx.restore();
    };

    /* ── Render loop ── */
    const draw = () => {
      if (!rt) return;
      const { cols, rows, cellSize: cs, offsetX: ox, offsetY: oy, schedule } = rt;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      let timeS = (performance.now() - rt.startTime) / 1000;

      // Loop the schedule
      if (timeS > schedule.loopDuration) {
        rt.board = schedule.initialBoard.map((r) => [...r]);
        rt.eventIdx = 0;
        rt.activeClears = [];
        rt.startTime = performance.now();
        timeS = 0;
      }

      // Apply land events whose landTime has passed
      while (
        rt.eventIdx < schedule.events.length &&
        schedule.events[rt.eventIdx].landTime <= timeS
      ) {
        const ev = schedule.events[rt.eventIdx];
        const piece = PIECES[ev.pieceIdx];
        const shape = piece.rotations[ev.rot];
        applyPiece(rt.board, shape, ev.col, ev.landingRow, ev.pieceIdx);
        if (ev.clears) {
          rt.activeClears.push({
            rows: ev.clears.slice(),
            flashStart: ev.flashStart,
            shiftTime: ev.shiftTime,
          });
        }
        rt.eventIdx++;
      }

      // Apply pending shifts
      rt.activeClears = rt.activeClears.filter((c) => {
        if (timeS >= c.shiftTime) {
          clearAndShift(rt!.board, c.rows);
          return false;
        }
        return true;
      });

      // Draw grid lines
      drawGridLines(cols, rows, cs, ox, oy);

      // Build a set of clearing rows for quick lookup
      const clearingRowsMap = new Map<number, number>(); // row -> flashStart
      for (const c of rt.activeClears) {
        for (const r of c.rows) clearingRowsMap.set(r, c.flashStart);
      }

      // Draw locked board
      const lockedAlpha = 0.62;
      for (let r = 0; r < rows; r++) {
        const flashStart = clearingRowsMap.get(r);
        for (let c = 0; c < cols; c++) {
          const v = rt.board[r][c];
          if (!v) continue;
          const piece = PIECES[v - 1];
          const x = ox + c * cs;
          const y = oy + r * cs;
          if (flashStart !== undefined) {
            // flashing/dissolving row
            const localT = Math.max(0, timeS - flashStart);
            const flashDuration = 0.45;
            const progress = Math.min(1, localT / flashDuration);
            if (progress < 0.4) {
              // bloom — overlay white on top of filled cell
              drawCell(x, y, cs, piece.color, lockedAlpha);
              const bloom = Math.sin((progress / 0.4) * Math.PI);
              ctx.save();
              ctx.globalAlpha = bloom * 0.85;
              ctx.fillStyle = "#F5F0EB";
              ctx.fillRect(x + 1, y + 1, cs - 2, cs - 2);
              ctx.restore();
            } else {
              // dissolve with staggered cell scale
              const dissolveLocal = (progress - 0.4) / 0.6;
              const colStagger = c / cols;
              const cellP = Math.min(
                1,
                Math.max(0, (dissolveLocal - colStagger * 0.3) / 0.7)
              );
              const scale = 1 - cellP;
              const cellAlpha = (1 - cellP) * lockedAlpha;
              if (cellAlpha <= 0.01) continue;
              ctx.save();
              const cx = x + cs / 2;
              const cy = y + cs / 2;
              ctx.translate(cx, cy);
              ctx.scale(scale, scale);
              ctx.translate(-cx, -cy);
              ctx.translate(-x, -y);
              drawCell(x, y, cs, piece.color, cellAlpha);
              ctx.restore();
            }
          } else {
            drawCell(x, y, cs, piece.color, lockedAlpha);
          }
        }
      }

      // Draw in-flight pieces (spawned but not yet landed)
      for (let i = rt.eventIdx; i < schedule.events.length; i++) {
        const ev = schedule.events[i];
        if (ev.spawnTime > timeS) break; // future events
        if (ev.landTime <= timeS) continue; // already landed (handled above)
        const piece = PIECES[ev.pieceIdx];
        const shape = piece.rotations[ev.rot];
        const fallT =
          (timeS - ev.spawnTime) / (ev.landTime - ev.spawnTime);
        const eased = easeOutCubic(Math.min(1, fallT));
        const y = ev.startRow + (ev.landingRow - ev.startRow) * eased;
        for (let r = 0; r < shape.length; r++) {
          for (let c = 0; c < shape[r].length; c++) {
            if (!shape[r][c]) continue;
            const drawY = y + r;
            const drawCol = ev.col + c;
            if (drawY < -1) continue;
            const px = ox + drawCol * cs;
            const py = oy + drawY * cs;
            drawCell(px, py, cs, piece.color, 0.95, true);
          }
        }
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    if (reduced) {
      // Render once: just the initial landscape, no animation
      const drawStatic = () => {
        if (!rt) return;
        const { cols, rows, cellSize: cs, offsetX: ox, offsetY: oy } = rt;
        ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
        drawGridLines(cols, rows, cs, ox, oy);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const v = rt.board[r][c];
            if (!v) continue;
            const piece = PIECES[v - 1];
            drawCell(ox + c * cs, oy + r * cs, cs, piece.color, 0.62);
          }
        }
      };
      drawStatic();
    } else {
      rafRef.current = requestAnimationFrame(draw);
    }

    return () => {
      ro.disconnect();
      cancelAnimationFrame(rafRef.current);
      cancelAnimationFrame(resizeRaf);
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="absolute inset-0 pointer-events-none"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="absolute inset-0" />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   HERO SECTION
   ═══════════════════════════════════════════════════════ */

export function ServicesPageHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const qualRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      const tl = gsap.timeline({ defaults: { ease: "power3.out" }, delay: 0.1 });

      if (headlineRef.current) {
        const lines = headlineRef.current.querySelectorAll(".hero-line");
        tl.fromTo(
          lines,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, stagger: 0.12, duration: 0.9 }
        );
      }

      if (subRef.current) {
        tl.fromTo(
          subRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.7 },
          "-=0.4"
        );
      }

      if (qualRef.current) {
        tl.fromTo(
          qualRef.current,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.6 },
          "-=0.3"
        );
      }

      if (ctaRef.current) {
        tl.fromTo(
          ctaRef.current,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.6 },
          "-=0.2"
        );
      }

      if (statsRef.current) {
        const items = statsRef.current.querySelectorAll(".stat-item");
        tl.fromTo(
          items,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 },
          "-=0.2"
        );
      }
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex items-center pt-[72px] overflow-hidden"
      style={{
        backgroundImage: `
          linear-gradient(to right, rgba(92,81,74,0.04) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(92,81,74,0.04) 1px, transparent 1px)
        `,
        backgroundSize: "72px 72px",
      }}
    >
      {/* Autonomous Tetris game running in the background */}
      <BackgroundTetris />

      {/* Foreground legibility wash — keeps headline crisp over the game */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `linear-gradient(115deg, ${colors.void}f0 0%, ${colors.void}b0 45%, ${colors.void}40 100%)`,
        }}
      />

      {/* Subtle top-right glow */}
      <div
        className="absolute top-0 right-0 w-[700px] h-[700px] pointer-events-none"
        style={{
          background: `radial-gradient(ellipse 60% 50% at 80% 20%, ${colors.accent}10 0%, transparent 70%)`,
        }}
      />

      {/* Bottom-left ember glow */}
      <div
        className="absolute bottom-0 left-0 w-[500px] h-[500px] pointer-events-none"
        style={{
          background: `radial-gradient(ellipse 60% 50% at 20% 80%, ${colors.ember}08 0%, transparent 70%)`,
        }}
      />

      <Container className="relative z-10 py-16 md:py-24 lg:py-28">
        <div className="max-w-4xl">
          {/* Headline */}
          <div ref={headlineRef} className="mb-7 md:mb-9">
            <h1
              className="font-display text-chalk"
              style={{
                fontSize: "clamp(2.25rem, 5.5vw, 4.75rem)",
                lineHeight: 1.06,
                letterSpacing: "-0.01em",
              }}
            >
              <span className="hero-line block" style={{ opacity: 0 }}>
                Revenue Automation &amp;
              </span>
              <span
                className="hero-line block"
                style={{ opacity: 0, color: colors.accent }}
              >
                Systems Engineering
              </span>
            </h1>
          </div>

          {/* Subheadline */}
          <p
            ref={subRef}
            className="text-stone-400 max-w-2xl leading-relaxed mb-8 md:mb-10"
            style={{ fontSize: "clamp(0.9375rem, 1.5vw, 1.125rem)", opacity: 0 }}
          >
            Innovgeist partners with growing businesses to design and build
            automated sales and marketing systems. We combine software
            engineering, AI, and workflow automation to improve conversion
            efficiency, operational clarity, and long-term scalability.
          </p>

          {/* Qualification line */}
          <div
            ref={qualRef}
            className="max-w-xl mb-9 md:mb-11 pl-5 py-3"
            style={{
              borderLeft: `2px solid ${colors.accent}50`,
              opacity: 0,
            }}
          >
            <p
              className="text-stone-400 leading-relaxed"
              style={{ fontSize: "clamp(0.8125rem, 1.2vw, 0.9375rem)" }}
            >
              Our services are best suited for businesses with active sales
              processes, growing teams, and a need for scalable systems —{" "}
              <span className="text-chalk">not one-off builds.</span>
            </p>
          </div>

          {/* CTAs */}
          <div
            ref={ctaRef}
            className="flex flex-wrap gap-4 items-center mb-12 md:mb-16"
            style={{ opacity: 0 }}
          >
            <Button variant="primary" size="lg" href="/contact">
              Discuss Automation
            </Button>
            <Button variant="secondary" size="lg" href="/case-studies">
              View Case Studies
            </Button>
          </div>

          {/* Inline stats row — arcade scoreboard feel */}
          <div
            ref={statsRef}
            className="grid grid-cols-2 sm:grid-cols-4 gap-px max-w-2xl"
            style={{ backgroundColor: `${colors.stone[600]}20` }}
          >
            {[
              { label: "Service Areas", value: "05", color: colors.accent },
              { label: "Engagement Model", value: "01", color: colors.ember },
              { label: "Partner Slots", value: "LMTD", color: colors.accentMuted },
              { label: "Pricing", value: "BSPK", color: colors.stone[400] },
            ].map((s) => (
              <div
                key={s.label}
                className="stat-item flex flex-col gap-1 px-4 py-3.5"
                style={{ backgroundColor: colors.void, opacity: 0 }}
              >
                <span
                  className="font-mono text-[9px] tracking-[0.22em] uppercase"
                  style={{ color: colors.stone[600] }}
                >
                  {s.label}
                </span>
                <span
                  className="font-mono font-bold text-sm tracking-wider"
                  style={{ color: s.color }}
                >
                  {s.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Container>

      {/* Bottom gradient fade */}
      <div
        className="absolute bottom-0 left-0 right-0 h-40 pointer-events-none"
        style={{
          background: `linear-gradient(to bottom, transparent, ${colors.void})`,
        }}
      />
    </section>
  );
}
