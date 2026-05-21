/* Shared tetromino badge — a tiny grid that renders one of four Tetris
 * pieces (L / T / S / O) in a chosen color, with subtle inset bevels so
 * each cell reads as a beveled block. Used as a corner accent on case
 * study panels and Services-page carousel cards. */

type Cell = [number, number];

export const PIECE: Record<
  "L" | "T" | "S" | "O",
  { cells: Cell[]; cols: number; rows: number }
> = {
  L: { cells: [[0, 0], [1, 0], [2, 0], [2, 1]], cols: 2, rows: 3 },
  T: { cells: [[0, 0], [0, 1], [0, 2], [1, 1]], cols: 3, rows: 2 },
  S: { cells: [[0, 1], [0, 2], [1, 0], [1, 1]], cols: 3, rows: 2 },
  O: { cells: [[0, 0], [0, 1], [1, 0], [1, 1]], cols: 2, rows: 2 },
};

export type PieceShape = keyof typeof PIECE;

export function PieceBadge({
  shape,
  color,
  cell = 10,
  gap = 2,
}: {
  shape: PieceShape;
  color: string;
  cell?: number;
  gap?: number;
}) {
  const s = PIECE[shape];
  const filled = new Set(s.cells.map(([r, c]) => `${r}-${c}`));
  return (
    <div
      aria-hidden
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${s.cols}, ${cell}px)`,
        gridTemplateRows: `repeat(${s.rows}, ${cell}px)`,
        gap,
      }}
    >
      {Array.from({ length: s.rows * s.cols }).map((_, i) => {
        const r = Math.floor(i / s.cols);
        const c = i % s.cols;
        const on = filled.has(`${r}-${c}`);
        return (
          <div
            key={i}
            style={
              on
                ? {
                    backgroundColor: color,
                    boxShadow:
                      "inset 1.2px 1.2px 0 rgba(255,255,255,0.3), inset -1.2px -1.2px 0 rgba(0,0,0,0.28)",
                  }
                : undefined
            }
          />
        );
      })}
    </div>
  );
}
