"use client";

import { useRef, useEffect, useCallback } from "react";

/* ──────────────────────────────────────────────────────────────────────────
 * TetrisRailBoard — scroll-driven canvas Tetris with pre-fixed obstacles.
 *
 * The board is pre-filled with rows that each have a gap shaped exactly like
 * an incoming piece. As the host page is scrolled (progress 0→1), the piece
 * drops into its slot, both rows complete, and the rows flash + dissolve.
 *
 * Designed as the visual element inside `TetrisRail`. Generic — drop into any
 * long-form reading page that needs a side-rail visual (privacy, terms, etc).
 * ────────────────────────────────────────────────────────────────────── */

const COLS = 5;
const ROWS = 10;
const STONE = "#5C514A";
const SURFACE = "#161412";

interface PieceCell {
  dr: number;
  dc: number;
}

interface Scene {
  color: string;
  pieceCells: PieceCell[];
  targetRow: number;
  targetCol: number;
  clearRows: [number, number];
  progressStart: number;
  progressEnd: number;
}

const SCENES: Scene[] = [
  {
    // T-piece: top 3 wide, 1 below middle
    color: "#2DD4BF",
    pieceCells: [
      { dr: 0, dc: 0 },
      { dr: 0, dc: 1 },
      { dr: 0, dc: 2 },
      { dr: 1, dc: 1 },
    ],
    targetRow: 2,
    targetCol: 2,
    clearRows: [2, 3],
    progressStart: 0.06,
    progressEnd: 0.24,
  },
  {
    // S-piece: top-right 2, bottom-left 2
    color: "#F59E0B",
    pieceCells: [
      { dr: 0, dc: 1 },
      { dr: 0, dc: 2 },
      { dr: 1, dc: 0 },
      { dr: 1, dc: 1 },
    ],
    targetRow: 4,
    targetCol: 2,
    clearRows: [4, 5],
    progressStart: 0.26,
    progressEnd: 0.44,
  },
  {
    // L-piece: top-left 1, bottom 3 wide
    color: "#FF5F57",
    pieceCells: [
      { dr: 0, dc: 0 },
      { dr: 1, dc: 0 },
      { dr: 1, dc: 1 },
      { dr: 1, dc: 2 },
    ],
    targetRow: 6,
    targetCol: 1,
    clearRows: [6, 7],
    progressStart: 0.46,
    progressEnd: 0.64,
  },
  {
    // O-piece: 2x2
    color: "#28C840",
    pieceCells: [
      { dr: 0, dc: 0 },
      { dr: 0, dc: 1 },
      { dr: 1, dc: 0 },
      { dr: 1, dc: 1 },
    ],
    targetRow: 8,
    targetCol: 2,
    clearRows: [8, 9],
    progressStart: 0.66,
    progressEnd: 0.84,
  },
];

/* Initial board — pre-filled with gaps shaped for each incoming piece.
 *
 * Row 2:  X X _ _ _   gaps at 2,3,4 (T-piece top)
 * Row 3:  X X X _ X   gap at 3 (T-piece bottom)
 * Row 4:  X X X _ _   gaps at 3,4 (S-piece top)
 * Row 5:  X X _ _ X   gaps at 2,3 (S-piece bottom)
 * Row 6:  X _ X X X   gap at 1 (L-piece top)
 * Row 7:  X _ _ _ X   gaps at 1,2,3 (L-piece bottom)
 * Row 8:  X X _ _ X   gaps at 2,3 (O-piece top)
 * Row 9:  X X _ _ X   gaps at 2,3 (O-piece bottom)
 */
const INITIAL_BOARD: number[][] = (() => {
  const b: number[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  const fillRow = (r: number, cols: number[]) => {
    for (const c of cols) b[r][c] = 1;
  };
  fillRow(2, [0, 1]);
  fillRow(3, [0, 1, 2, 4]);
  fillRow(4, [0, 1, 2]);
  fillRow(5, [0, 1, 4]);
  fillRow(6, [0, 2, 3, 4]);
  fillRow(7, [0, 4]);
  fillRow(8, [0, 1, 4]);
  fillRow(9, [0, 1, 4]);
  return b;
})();

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

interface TetrisRailBoardProps {
  progressRef: React.RefObject<number>;
}

export function TetrisRailBoard({ progressRef }: TetrisRailBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const lastProgressRef = useRef<number>(-1);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const progress = progressRef.current ?? 0;

    if (Math.abs(progress - lastProgressRef.current) < 0.0005) return;
    lastProgressRef.current = progress;

    const container = canvas.parentElement!;
    const cw = container.clientWidth;
    const ch = container.clientHeight;
    const dpr = window.devicePixelRatio || 1;

    canvas.width = cw * dpr;
    canvas.height = ch * dpr;
    canvas.style.width = `${cw}px`;
    canvas.style.height = `${ch}px`;
    ctx.scale(dpr, dpr);

    const cellSize = Math.floor(
      Math.min((cw - 4) / COLS, (ch - 4) / ROWS)
    );
    const boardW = cellSize * COLS;
    const boardH = cellSize * ROWS;
    const boardX = Math.floor((cw - boardW) / 2);
    const boardY = Math.floor((ch - boardH) / 2);

    ctx.clearRect(0, 0, cw, ch);

    // Board background
    ctx.fillStyle = SURFACE;
    ctx.fillRect(boardX, boardY, boardW, boardH);

    // Grid lines
    ctx.strokeStyle = "rgba(156,142,128,0.08)";
    ctx.lineWidth = 0.5;
    for (let r = 0; r <= ROWS; r++) {
      ctx.beginPath();
      ctx.moveTo(boardX, boardY + r * cellSize);
      ctx.lineTo(boardX + boardW, boardY + r * cellSize);
      ctx.stroke();
    }
    for (let c = 0; c <= COLS; c++) {
      ctx.beginPath();
      ctx.moveTo(boardX + c * cellSize, boardY);
      ctx.lineTo(boardX + c * cellSize, boardY + boardH);
      ctx.stroke();
    }

    // Compute which rows have already been fully cleared
    const clearedRows = new Set<number>();
    for (const scene of SCENES) {
      if (progress < scene.progressStart) break;
      const window = scene.progressEnd - scene.progressStart;
      const localP = Math.min(1, (progress - scene.progressStart) / window);
      if (localP >= 0.65) {
        clearedRows.add(scene.clearRows[0]);
        clearedRows.add(scene.clearRows[1]);
      }
    }

    // Determine active scene
    let activeScene: Scene | null = null;
    let activeLocalP = 0;
    for (const scene of SCENES) {
      if (progress >= scene.progressStart && progress < scene.progressEnd) {
        const window = scene.progressEnd - scene.progressStart;
        activeLocalP = (progress - scene.progressStart) / window;
        activeScene = scene;
        break;
      }
    }

    const animatingRows = activeScene
      ? new Set(activeScene.clearRows)
      : new Set<number>();

    // Draw static obstacle cells (skip cleared + animating)
    for (let r = 0; r < ROWS; r++) {
      if (clearedRows.has(r)) continue;
      if (animatingRows.has(r) && activeLocalP >= 0.45) continue;
      for (let c = 0; c < COLS; c++) {
        if (INITIAL_BOARD[r][c]) {
          const bx = boardX + c * cellSize + 1;
          const by = boardY + r * cellSize + 1;
          ctx.strokeStyle = STONE;
          ctx.lineWidth = 0.5;
          ctx.strokeRect(bx, by, cellSize - 2, cellSize - 2);
          ctx.fillStyle = "rgba(92,81,74,0.08)";
          ctx.fillRect(bx + 2, by + 2, cellSize - 6, cellSize - 6);
        }
      }
    }

    // Active scene animation
    if (activeScene) {
      const scene = activeScene;
      const localP = activeLocalP;
      const DROP_END = 0.45;
      const FLASH_END = 0.65;

      const pieceBoardCells = scene.pieceCells.map((cell) => ({
        row: scene.targetRow + cell.dr,
        col: scene.targetCol + cell.dc,
      }));

      const pieceMinRow = Math.min(...pieceBoardCells.map((c) => c.row));

      if (localP < DROP_END) {
        // ── DROP PHASE ──
        const dropP = easeOutCubic(localP / DROP_END);
        const startRow = -3;
        const rowOffset = (startRow - pieceMinRow) * (1 - dropP);

        ctx.save();
        ctx.beginPath();
        ctx.rect(boardX, boardY, boardW, boardH);
        ctx.clip();

        for (const cell of pieceBoardCells) {
          const drawRow = cell.row + rowOffset;
          const bx = boardX + cell.col * cellSize + 1;
          const by = boardY + drawRow * cellSize + 1;

          ctx.fillStyle = scene.color;
          ctx.fillRect(bx, by, cellSize - 2, cellSize - 2);

          ctx.fillStyle = "rgba(255,255,255,0.18)";
          ctx.fillRect(bx, by, cellSize - 2, 2);

          ctx.fillStyle = "rgba(0,0,0,0.22)";
          ctx.fillRect(bx, by + cellSize - 4, cellSize - 2, 2);
        }

        ctx.restore();
      } else if (localP < FLASH_END) {
        // ── FLASH PHASE ──
        const flashP = (localP - DROP_END) / (FLASH_END - DROP_END);
        const flashIntensity = Math.sin(flashP * Math.PI);

        const pieceLookup = new Set<string>();
        for (const cell of pieceBoardCells) {
          pieceLookup.add(`${cell.row},${cell.col}`);
        }

        for (const row of scene.clearRows) {
          for (let c = 0; c < COLS; c++) {
            const bx = boardX + c * cellSize + 1;
            const by = boardY + row * cellSize + 1;
            const key = `${row},${c}`;
            const isPieceCell = pieceLookup.has(key);
            const cellColor = isPieceCell ? scene.color : STONE;

            ctx.fillStyle = isPieceCell ? cellColor : "rgba(92,81,74,0.18)";
            ctx.fillRect(bx, by, cellSize - 2, cellSize - 2);

            ctx.strokeStyle = cellColor;
            ctx.lineWidth = 0.5;
            ctx.strokeRect(bx, by, cellSize - 2, cellSize - 2);

            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            ctx.fillStyle = `rgba(255,255,255,${flashIntensity * 0.7})`;
            ctx.fillRect(bx, by, cellSize - 2, cellSize - 2);
            ctx.restore();
          }
        }
      } else {
        // ── DISSOLVE PHASE ──
        const dissolveP = (localP - FLASH_END) / (1 - FLASH_END);

        const pieceLookup = new Set<string>();
        for (const cell of pieceBoardCells) {
          pieceLookup.add(`${cell.row},${cell.col}`);
        }

        for (const row of scene.clearRows) {
          for (let c = 0; c < COLS; c++) {
            const stagger = c / COLS;
            const cellP = Math.min(
              1,
              Math.max(0, (dissolveP - stagger * 0.3) / 0.7)
            );
            const scale = 1 - cellP;
            const alpha = 1 - cellP;
            if (alpha <= 0) continue;

            const bx = boardX + c * cellSize + 1;
            const by = boardY + row * cellSize + 1;
            const w = cellSize - 2;
            const h = cellSize - 2;
            const cx = bx + w / 2;
            const cy = by + h / 2;
            const key = `${row},${c}`;
            const isPieceCell = pieceLookup.has(key);
            const cellColor = isPieceCell ? scene.color : STONE;

            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.translate(cx, cy);
            ctx.scale(scale, scale);
            ctx.translate(-cx, -cy);

            ctx.fillStyle = isPieceCell ? cellColor : "rgba(92,81,74,0.18)";
            ctx.fillRect(bx, by, w, h);

            ctx.strokeStyle = cellColor;
            ctx.lineWidth = 0.5;
            ctx.strokeRect(bx, by, w, h);

            ctx.restore();
          }
        }
      }
    }
  }, [progressRef]);

  useEffect(() => {
    const loop = () => {
      draw();
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [draw]);

  return (
    <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
  );
}
