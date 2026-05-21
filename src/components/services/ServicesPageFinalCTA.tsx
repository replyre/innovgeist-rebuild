"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Container } from "@/components/ui/Container";
import { colors } from "@/lib/theme";

/* ──────────────────────────────────────────────────────────────────────────
 * Slot-the-block mini-game.
 *
 * Layout: one solid stone-colored block sits in the bottom-right of the arena
 * with a T-shaped notch cut out of its bottom-right corner. A separate
 * Tetris piece (matching the notch shape exactly) floats freely in the
 * arena — the player can grab it and drop it anywhere, and when released
 * over the notch it snaps in to complete the block and unlock the CTA.
 * ────────────────────────────────────────────────────────────────────── */

const COLS = 5;
const ROWS = 5;
const CELL = 64;
const ACCENT = "#2DD4BF";
const BLOCK_FILL = "#3D352E";
const BLOCK_EDGE = "#6F6359";

const PIECE_BBOX_COLS = 3;
const PIECE_BBOX_ROWS = 2;

const BLOCK_W = COLS * CELL; // 320
const BLOCK_H = ROWS * CELL; // 320

/* Notch position — bottom-right corner of the block */
const NOTCH_COL = COLS - PIECE_BBOX_COLS; // 2
const NOTCH_ROW = ROWS - PIECE_BBOX_ROWS; // 3

/* Arena gives the piece room to roam beyond the block.
 * Block sits a bit inset from the right edge and vertically centered,
 * so it reads as a deliberate object in space rather than glued to a corner.
 * Piece spawns at the far left with a generous gap. */
const ARENA_W = BLOCK_W + 280; // 600
const ARENA_H = BLOCK_H + 80; // 400

const BLOCK_RIGHT_PAD = 40;
const BLOCK_BOTTOM_PAD = 40;
const BLOCK_X = ARENA_W - BLOCK_W - BLOCK_RIGHT_PAD; // 240
const BLOCK_Y = ARENA_H - BLOCK_H - BLOCK_BOTTOM_PAD; // 40

const PIECE_W = PIECE_BBOX_COLS * CELL; // 192
const PIECE_H = PIECE_BBOX_ROWS * CELL; // 128

/* Spawn the piece at the far-left of the arena, vertically centered
 * so there is a clear horizontal gap (~80px) between piece and block. */
const SPAWN_X = 8;
const SPAWN_Y = (ARENA_H - PIECE_H) / 2;

const TARGET_X = BLOCK_X + NOTCH_COL * CELL;
const TARGET_Y = BLOCK_Y + NOTCH_ROW * CELL;

const MAX_X = ARENA_W - PIECE_W;
const MAX_Y = ARENA_H - PIECE_H;
const SNAP_TOLERANCE = CELL * 0.6;

/* Outline of the block: full rectangle with a T-shaped notch
 * carved out of the bottom-right corner. Traced clockwise. */
const BLOCK_PATH =
  "M 0 0 L 320 0 L 320 256 L 256 256 L 256 192 L 192 192 L 192 256 L 128 256 L 128 320 L 0 320 Z";

/* T-piece outline — exact inverse of the notch, in piece-local coords. */
const PIECE_PATH =
  "M 64 0 L 128 0 L 128 64 L 192 64 L 192 128 L 0 128 L 0 64 L 64 64 Z";

const MIN_SCALE = 0.55;
const MAX_SCALE = 1.25;

type Phase = "idle" | "landed" | "flashing" | "cleared";

export function ServicesPageFinalCTA() {
  const sectionRef = useRef<HTMLElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const supportRef = useRef<HTMLParagraphElement>(null);
  const arenaRef = useRef<HTMLDivElement>(null);
  const rewardRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    pointerX: number;
    pointerY: number;
    pieceX: number;
    pieceY: number;
  } | null>(null);

  const [phase, setPhase] = useState<Phase>("idle");
  const [dragging, setDragging] = useState(false);
  const [piecePos, setPiecePos] = useState({ x: SPAWN_X, y: SPAWN_Y });

  const colRef = useRef<HTMLDivElement>(null);
  const scaleRef = useRef(1);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = colRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      const s = Math.max(MIN_SCALE, Math.min(w / ARENA_W, MAX_SCALE));
      scaleRef.current = s;
      setScale(s);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (phase === "flashing" || phase === "cleared") return;
      e.currentTarget.setPointerCapture(e.pointerId);
      dragStateRef.current = {
        pointerX: e.clientX,
        pointerY: e.clientY,
        pieceX: piecePos.x,
        pieceY: piecePos.y,
      };
      setDragging(true);
      if (phase === "landed") setPhase("idle");
    },
    [phase, piecePos.x, piecePos.y]
  );

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragStateRef.current) return;
    const s = scaleRef.current || 1;
    const dx = (e.clientX - dragStateRef.current.pointerX) / s;
    const dy = (e.clientY - dragStateRef.current.pointerY) / s;
    const nx = Math.max(0, Math.min(MAX_X, dragStateRef.current.pieceX + dx));
    const ny = Math.max(0, Math.min(MAX_Y, dragStateRef.current.pieceY + dy));
    setPiecePos({ x: nx, y: ny });
  }, []);

  const onPointerUp = useCallback(() => {
    if (!dragStateRef.current) return;
    dragStateRef.current = null;
    setDragging(false);

    setPiecePos((cur) => {
      const distX = Math.abs(cur.x - TARGET_X);
      const distY = Math.abs(cur.y - TARGET_Y);
      if (distX < SNAP_TOLERANCE && distY < SNAP_TOLERANCE) {
        setPhase("landed");
        setTimeout(() => setPhase("flashing"), 180);
        setTimeout(() => setPhase("cleared"), 880);
        return { x: TARGET_X, y: TARGET_Y };
      }
      /* Free-form drop — piece stays wherever the user released it. */
      return cur;
    });
  }, []);

  const handleReplay = useCallback(() => {
    setPhase("idle");
    setPiecePos({ x: SPAWN_X, y: SPAWN_Y });
  }, []);

  useGSAP(
    () => {
      if (!sectionRef.current) return;
      const fadeIn = (el: HTMLElement | null, delay = 0) => {
        if (!el) return;
        gsap.fromTo(
          el,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            delay,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 87%",
              toggleActions: "play none none none",
            },
          }
        );
      };

      fadeIn(tagRef.current);
      fadeIn(supportRef.current, 0.05);
      fadeIn(arenaRef.current, 0.1);

      if (headlineRef.current) {
        const chars = headlineRef.current.querySelectorAll(".split-char");
        gsap.fromTo(
          chars,
          { y: "110%", opacity: 0 },
          {
            y: "0%",
            opacity: 1,
            stagger: 0.012,
            duration: 0.6,
            ease: "power3.out",
            scrollTrigger: {
              trigger: headlineRef.current,
              start: "top 85%",
              toggleActions: "play none none none",
            },
          }
        );
      }
    },
    { scope: sectionRef }
  );

  useGSAP(
    () => {
      if (phase !== "cleared" || !rewardRef.current) return;
      gsap.fromTo(
        rewardRef.current.querySelectorAll("[data-reveal]"),
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power3.out" }
      );
    },
    { dependencies: [phase] }
  );

  const words =
    "Ready to Build Systems That Scale With Your Business?".split(" ");

  const overTarget =
    dragging &&
    Math.abs(piecePos.x - TARGET_X) < SNAP_TOLERANCE &&
    Math.abs(piecePos.y - TARGET_Y) < SNAP_TOLERANCE;

  const locked = phase === "landed" || phase === "flashing" || phase === "cleared";
  const flashing = phase === "flashing";
  const completed = phase === "cleared";

  const hudLabel = dragging
    ? overTarget
      ? "★ RELEASE!"
      : "▼ DRAGGING"
    : phase === "idle"
    ? "GRAB · DROP IT IN"
    : phase === "landed"
    ? "LOCKED"
    : phase === "flashing"
    ? "★ CLEAR"
    : "✓ COMPLETE";

  return (
    <section
      ref={sectionRef}
      className="relative pt-10 md:pt-12 lg:pt-14 pb-20 md:pb-28 lg:pb-32 overflow-hidden"
      style={{
        borderTop: `1px solid ${colors.stone[600]}18`,
        backgroundImage: `
          linear-gradient(to right, rgba(92,81,74,0.04) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(92,81,74,0.04) 1px, transparent 1px)
        `,
        backgroundSize: "72px 72px",
      }}
    >
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-700"
        style={{
          background: `radial-gradient(ellipse 80% 50% at 70% 50%, ${ACCENT}${
            completed ? "20" : "08"
          } 0%, transparent 70%)`,
        }}
      />

      <Container className="relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-12 lg:gap-16 items-center">
          {/* ───────── LEFT — text + reward ───────── */}
          <div className="order-2 lg:order-1">
            <div ref={tagRef} className="mb-5" style={{ opacity: 0 }}>
              <span
                className="font-mono text-xs tracking-[0.28em] uppercase"
                style={{ color: colors.stone[600] }}
              >
                Final Call
              </span>
            </div>

            <div ref={headlineRef} className="mb-6">
              <h2 className="flex flex-wrap font-display type-heading text-chalk">
                {words.map((word, wi) => (
                  <span
                    key={wi}
                    className="inline-block overflow-hidden mr-[0.28em]"
                  >
                    {word.split("").map((char, ci) => (
                      <span
                        key={ci}
                        className="split-char inline-block"
                        style={{ opacity: 0 }}
                      >
                        {char}
                      </span>
                    ))}
                  </span>
                ))}
              </h2>
            </div>

            <p
              ref={supportRef}
              className="text-stone-400 type-body max-w-xl mb-8 md:mb-10 leading-relaxed"
              style={{ opacity: 0 }}
            >
              If your growth is being limited by manual processes, fragmented
              tools, or unclear revenue workflows, a focused conversation can
              help determine whether automation and system redesign make sense
              for your business.
            </p>

            <div
              ref={rewardRef}
              className="min-h-[140px] md:min-h-[160px]"
              aria-live="polite"
            >
              {!completed ? (
                <div className="flex flex-col gap-3">
                  <span
                    className="font-mono text-[11px] tracking-[0.24em] uppercase"
                    style={{ color: colors.stone[600] }}
                  >
                    ▶ Locked
                  </span>
                  <p
                    className="font-mono text-sm tracking-wider"
                    style={{ color: colors.stone[400] }}
                  >
                    Slot the piece to unlock your call.
                  </p>
                  <p
                    className="font-mono text-[11px] tracking-[0.18em] uppercase animate-pulse"
                    style={{ color: ACCENT }}
                  >
                    ↳ Grab it &amp; fit it into the notch
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <p
                    className="font-display text-xl md:text-2xl text-chalk leading-tight"
                    data-reveal
                  >
                    Piece fits. Now let&apos;s fit yours.
                  </p>
                  <div className="flex items-center gap-4 mt-1" data-reveal>
                    <a
                      href="/contact"
                      className="group relative inline-flex items-center gap-3 px-7 py-4 rounded-sm font-mono font-bold tracking-[0.22em] uppercase text-sm transition-all duration-300"
                      style={{
                        color: colors.void,
                        backgroundColor: ACCENT,
                        boxShadow: `0 0 0 1px ${ACCENT}, 0 0 28px ${ACCENT}55`,
                      }}
                    >
                      <span
                        className="w-2 h-2 rounded-full animate-pulse"
                        style={{ backgroundColor: colors.void }}
                      />
                      Book a Call
                    </a>
                    <button
                      type="button"
                      onClick={handleReplay}
                      className="font-mono text-[11px] tracking-[0.2em] uppercase transition-colors"
                      style={{ color: colors.stone[600] }}
                    >
                      ↻ Replay
                    </button>
                  </div>
                  <p
                    data-reveal
                    className="font-mono text-[11px] tracking-[0.22em] uppercase max-w-md mt-2"
                    style={{
                      color: colors.stone[200],
                      backgroundColor: `${ACCENT}0E`,
                      borderLeft: `2px solid ${ACCENT}`,
                      padding: "10px 14px",
                      borderRadius: 2,
                      lineHeight: 1.6,
                    }}
                  >
                    Consultative · Selective engagements · We work with a
                    limited number of partners at a time.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* ───────── RIGHT — solid block + free-floating piece ───────── */}
          <div
            ref={colRef}
            className="order-1 lg:order-2 w-full flex flex-col items-center lg:items-end gap-4"
          >
            <div
              className="flex items-center justify-end"
              style={{ width: ARENA_W * scale, color: colors.stone[600] }}
            >
              <span
                className="font-mono text-[10px] tracking-[0.24em] uppercase font-bold"
                style={{
                  color:
                    overTarget || completed ? ACCENT : colors.stone[600],
                }}
              >
                {hudLabel}
              </span>
            </div>

            {/* Scaled arena wrapper — internal coords stay simple integers. */}
            <div
              style={{
                width: ARENA_W * scale,
                height: ARENA_H * scale,
                position: "relative",
              }}
            >
              <div
                ref={arenaRef}
                className="select-none"
                style={{
                  width: ARENA_W,
                  height: ARENA_H,
                  opacity: 0,
                  touchAction: "none",
                  position: "absolute",
                  top: 0,
                  left: 0,
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                }}
              >
                {/* ── Solid block with T-notch carved out of bottom-right ── */}
                <svg
                  width={BLOCK_W}
                  height={BLOCK_H}
                  viewBox={`0 0 ${BLOCK_W} ${BLOCK_H}`}
                  style={{
                    position: "absolute",
                    left: BLOCK_X,
                    top: BLOCK_Y,
                    pointerEvents: "none",
                    overflow: "visible",
                    filter:
                      overTarget || completed
                        ? `drop-shadow(0 18px 40px ${ACCENT}55)`
                        : `drop-shadow(0 8px 22px rgba(0,0,0,0.45))`,
                    transition: "filter 0.3s ease",
                  }}
                >
                  <defs>
                    <clipPath id="blockClip">
                      <path d={BLOCK_PATH} />
                    </clipPath>
                  </defs>
                  <path
                    d={BLOCK_PATH}
                    fill={completed ? ACCENT : BLOCK_FILL}
                    stroke={completed ? ACCENT : BLOCK_EDGE}
                    strokeWidth={1.5}
                    style={{
                      transition: "fill 500ms ease, stroke 500ms ease",
                    }}
                  />
                  {/* Cell grid — clipped to the block shape */}
                  <g
                    clipPath="url(#blockClip)"
                    stroke={completed ? "rgba(0,0,0,0.3)" : BLOCK_EDGE}
                    strokeWidth={1}
                    opacity={completed ? 0.8 : 0.55}
                    style={{
                      transition: "stroke 500ms ease, opacity 500ms ease",
                    }}
                  >
                    {[1, 2, 3, 4].map((r) => (
                      <line
                        key={`bh${r}`}
                        x1={0}
                        y1={r * CELL}
                        x2={BLOCK_W}
                        y2={r * CELL}
                      />
                    ))}
                    {[1, 2, 3, 4].map((c) => (
                      <line
                        key={`bv${c}`}
                        x1={c * CELL}
                        y1={0}
                        x2={c * CELL}
                        y2={BLOCK_H}
                      />
                    ))}
                  </g>
                </svg>

                {/* ── Success overlay — appears centered over the completed
                     unified block once the piece slots in ── */}
                <div
                  className="absolute flex flex-col items-center justify-center pointer-events-none"
                  style={{
                    left: BLOCK_X,
                    top: BLOCK_Y,
                    width: BLOCK_W,
                    height: BLOCK_H,
                    color: colors.void,
                    zIndex: 20,
                    opacity: completed ? 1 : 0,
                    transform: completed
                      ? "translateY(0) scale(1)"
                      : "translateY(10px) scale(0.94)",
                    transition:
                      "opacity 600ms cubic-bezier(0.34, 1.4, 0.64, 1) 320ms, transform 600ms cubic-bezier(0.34, 1.4, 0.64, 1) 320ms",
                  }}
                >
                  <span
                    className="font-mono uppercase font-bold"
                    style={{
                      fontSize: 12,
                      letterSpacing: "0.34em",
                      opacity: 0.7,
                      marginBottom: 10,
                    }}
                  >
                    ✓ Stage Complete
                  </span>
                  <span
                    className="font-display italic"
                    style={{
                      fontSize: 68,
                      lineHeight: 1,
                      letterSpacing: "-0.025em",
                    }}
                  >
                    Ready.
                  </span>
                  <span
                    className="font-mono uppercase font-bold"
                    style={{
                      fontSize: 11,
                      letterSpacing: "0.32em",
                      marginTop: 12,
                      opacity: 0.55,
                    }}
                  >
                    System · Aligned
                  </span>
                </div>

                {/* ── Notch indicator — pulses while empty, hides on land ── */}
                {!locked && (
                  <svg
                    width={PIECE_W}
                    height={PIECE_H}
                    viewBox={`0 0 ${PIECE_W} ${PIECE_H}`}
                    style={{
                      position: "absolute",
                      left: TARGET_X,
                      top: TARGET_Y,
                      pointerEvents: "none",
                      animation: overTarget
                        ? "none"
                        : "notchPulse 1.5s ease-in-out infinite",
                    }}
                  >
                    <defs>
                      <clipPath id="notchClip">
                        <path d={PIECE_PATH} />
                      </clipPath>
                    </defs>
                    <path
                      d={PIECE_PATH}
                      fill={overTarget ? `${ACCENT}38` : `${ACCENT}12`}
                      stroke={overTarget ? "#FFFFFF" : ACCENT}
                      strokeWidth={overTarget ? 2 : 1.5}
                      strokeDasharray={overTarget ? "0" : "5 4"}
                      style={{
                        transition: "all 0.2s ease",
                        filter: overTarget
                          ? `drop-shadow(0 0 16px ${ACCENT})`
                          : "none",
                      }}
                    />
                    {/* Cell grid inside the notch — same color as the outline */}
                    <g
                      clipPath="url(#notchClip)"
                      stroke={ACCENT}
                      strokeWidth={1}
                      opacity={overTarget ? 0.6 : 0.4}
                      strokeDasharray="3 3"
                    >
                      <line x1={0} y1={CELL} x2={PIECE_W} y2={CELL} />
                      <line x1={CELL} y1={0} x2={CELL} y2={PIECE_H} />
                      <line x1={2 * CELL} y1={0} x2={2 * CELL} y2={PIECE_H} />
                    </g>
                  </svg>
                )}

                {/* ── The draggable piece ── completely free, lives at the
                     arena level so it can travel anywhere. */}
                <div
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                  className="absolute"
                  style={{
                    left: piecePos.x,
                    top: piecePos.y,
                    width: PIECE_W,
                    height: PIECE_H,
                    cursor: completed
                      ? "default"
                      : dragging
                      ? "grabbing"
                      : "grab",
                    transform: dragging
                      ? "scale(1.06) rotate(-2deg)"
                      : "scale(1) rotate(0deg)",
                    transformOrigin: "center",
                    filter: dragging
                      ? `drop-shadow(0 16px 28px ${ACCENT}90)`
                      : completed
                      ? `drop-shadow(0 0 18px ${ACCENT}80)`
                      : `drop-shadow(0 8px 16px ${ACCENT}55)`,
                    transition: dragging
                      ? "transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1), filter 200ms ease"
                      : "left 320ms cubic-bezier(0.34, 1.4, 0.64, 1), top 320ms cubic-bezier(0.34, 1.4, 0.64, 1), transform 260ms cubic-bezier(0.34, 1.4, 0.64, 1), filter 220ms ease",
                    touchAction: "none",
                    pointerEvents:
                      phase === "flashing" || completed ? "none" : "auto",
                    zIndex: 10,
                  }}
                >
                  <svg
                    width={PIECE_W}
                    height={PIECE_H}
                    viewBox={`0 0 ${PIECE_W} ${PIECE_H}`}
                    style={{ display: "block", overflow: "visible" }}
                  >
                    <defs>
                      <clipPath id="pieceClip">
                        <path d={PIECE_PATH} />
                      </clipPath>
                    </defs>
                    <path
                      d={PIECE_PATH}
                      fill={flashing ? "#FFFFFF" : ACCENT}
                      stroke={flashing ? "#FFFFFF" : ACCENT}
                      strokeWidth={1}
                      style={{ transition: "fill 0.15s ease" }}
                    />
                    {/* Cell grid lines on the piece — clipped to the T-shape */}
                    <g
                      clipPath="url(#pieceClip)"
                      stroke={flashing ? "rgba(0,0,0,0.15)" : "rgba(0,0,0,0.35)"}
                      strokeWidth={1.25}
                    >
                      <line x1={0} y1={CELL} x2={PIECE_W} y2={CELL} />
                      <line x1={CELL} y1={0} x2={CELL} y2={PIECE_H} />
                      <line x1={2 * CELL} y1={0} x2={2 * CELL} y2={PIECE_H} />
                    </g>
                    {/* Inset highlight bevel — fades on completion so the
                         piece blends seamlessly into the unified block */}
                    <path
                      d={PIECE_PATH}
                      fill="none"
                      stroke="rgba(255,255,255,0.45)"
                      strokeWidth={2}
                      transform="translate(1.5,1.5)"
                      opacity={completed ? 0 : dragging ? 0.75 : 0.4}
                      style={{
                        pointerEvents: "none",
                        transition: "opacity 500ms ease",
                      }}
                    />
                  </svg>
                </div>
              </div>
            </div>

            {!completed && (
              <span
                className="font-mono text-[10px] tracking-[0.22em] uppercase text-center"
                style={{
                  color: colors.stone[400],
                  width: ARENA_W * scale,
                }}
              >
                → Drag the piece into the notch
              </span>
            )}
          </div>
        </div>
      </Container>

      <style>{`
        @keyframes notchPulse {
          0%, 100% { opacity: 0.7; }
          50%      { opacity: 1; }
        }
      `}</style>
    </section>
  );
}
