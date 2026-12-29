"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import s from "./HeroDemo.module.css";

const MAX = 16;
const HOLD = [900, 1300, 1700, 2600, 2300, 1400, 2200, 1500, 2600, 2700, 2600, 1600, 1300, 2600, 1600, 1300, 5600];
const SAY = [
  "",
  "New enquiry from Sara on WhatsApp, captured in the CRM.",
  "Writing the first reply.",
  "Replied on WhatsApp in 38 seconds.",
  "Lead qualified: buying, budget AED 1.2 million, about 2 months.",
  "Offering viewing slots.",
  "Viewing slots offered.",
  "Sara picked Saturday 11 am.",
  "Viewing booked for Saturday 11 am.",
  "Agent Omar alerted, and accepted.",
  "Reminder scheduled for Friday 11 am.",
  "Friday: reminder sent on WhatsApp.",
  "Sara replied 1 to confirm.",
  "Viewing confirmed.",
  "Saturday, after the viewing: follow-up sent.",
  "Sara asked for the floor plan.",
  "Floor plan and payment plan sent. Stage moved to negotiation, and Omar has a call booked for Monday.",
];

type ChatItem =
  | { kind: "day"; at: number; label: string; first?: boolean }
  | { kind: "typing"; at: number; until: number }
  | { kind: "msg"; at: number; dir: "in" | "out"; time: string; body: ReactNode; doc?: boolean };

const CHAT: ChatItem[] = [
  { kind: "day", at: 0, label: "WEDNESDAY", first: true },
  { kind: "msg", at: 1, dir: "in", time: "10:42", body: <>Hi, is the 2BHK in JVC still available? Budget around AED&nbsp;1.2M</> },
  { kind: "typing", at: 2, until: 2 },
  { kind: "msg", at: 3, dir: "out", time: "10:42", body: "Hi Sara, yes it is. Are you buying or renting, and when would you like to move?" },
  { kind: "msg", at: 4, dir: "in", time: "10:44", body: "Buying. In about 2 months" },
  { kind: "typing", at: 5, until: 5 },
  { kind: "msg", at: 6, dir: "out", time: "10:44", body: <>Great. Viewings are open Thu 5&nbsp;pm or Sat 11&nbsp;am. Which suits you?</> },
  { kind: "msg", at: 7, dir: "in", time: "10:45", body: "Sat 11 works" },
  { kind: "msg", at: 8, dir: "out", time: "10:45", body: <>Booked: Sat 11&nbsp;am with Omar. You’ll get a reminder the day before.</> },
  { kind: "day", at: 11, label: "FRIDAY" },
  { kind: "msg", at: 11, dir: "out", time: "11:00", body: <>Hi Sara, a reminder: your viewing is tomorrow, Sat 11&nbsp;am, 2BHK in JVC with Omar. Reply 1 to confirm or 2 to reschedule.</> },
  { kind: "msg", at: 12, dir: "in", time: "11:07", body: "1" },
  { kind: "msg", at: 13, dir: "out", time: "11:07", body: "Confirmed. Omar will meet you in the lobby at 11. See you tomorrow!" },
  { kind: "day", at: 14, label: "SATURDAY" },
  { kind: "msg", at: 14, dir: "out", time: "13:05", body: "Thanks for visiting today, Sara. Shall I send the floor plan and payment plan for the 2BHK?" },
  { kind: "msg", at: 15, dir: "in", time: "13:12", body: "Yes please" },
  {
    kind: "msg",
    at: 16,
    dir: "out",
    time: "13:12",
    doc: true,
    body: (
      <div className={s.file}>
        <i className="mono">PDF</i>
        <div>
          <b>2BHK JVC · floor &amp; payment plan</b>
          <small className="mono">PDF · 4 pages</small>
        </div>
      </div>
    ),
  },
];

type LogItem = { from: number; done: number; text: string; pend?: string; time: string; card: ReactNode };

function Pipe({ on }: { on: number }) {
  return (
    <div className={s.pipe}>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className={i < on ? s.on : undefined} />
      ))}
    </div>
  );
}

export function HeroDemo() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [secs, setSecs] = useState(38);
  const [animate, setAnimate] = useState(false);
  const loops = useRef(0);
  const inView = useRef(true);
  const stage = useRef<HTMLDivElement>(null);
  const reduce = useRef(false);
  const [tickKey, setTickKey] = useState(0);

  const LOG: LogItem[] = [
    {
      from: 1,
      done: 1,
      text: "New enquiry captured",
      time: "10:42:03",
      card: (
        <>
          <div className={s.who}>
            <span className={s.av}>SK</span>
            <div>
              <b>Sara K.</b>2BHK, JVC · from Property Finder
            </div>
          </div>
          <div className={s.note}>Added to your CRM as a new lead. Nobody had to copy it over.</div>
        </>
      ),
    },
    {
      from: 2,
      done: 3,
      text: "Replied on WhatsApp",
      pend: "Writing the first reply…",
      time: "10:42:41",
      card: (
        <>
          <div className={s.big}>
            <span className={s.bigN}>
              <span className="mono">{secs}</span>
              <span className={s.bigU}>s</span>
            </span>
            <span>to the first reply</span>
          </div>
          <div className={s.note}>Same speed at 10 am, at 10 pm and on weekends.</div>
        </>
      ),
    },
    {
      from: 4,
      done: 4,
      text: "Lead qualified",
      time: "10:44:10",
      card: (
        <>
          <div className={s.kv}>
            <div>
              <small>Budget</small>
              <b className="mono">AED 1.2M</b>
            </div>
            <div>
              <small>Intent</small>
              <b>Buying</b>
            </div>
            <div>
              <small>Move-in</small>
              <b>~2 months</b>
            </div>
          </div>
          <Pipe on={3} />
        </>
      ),
    },
    {
      from: 5,
      done: 8,
      text: "Viewing booked",
      pend: "Offering viewing slots…",
      time: "10:45:03",
      card: (
        <div className={s.date}>
          <div className={s.dateD}>
            <small className="mono">SAT</small>
            <b className="mono">19</b>
          </div>
          <div>
            <b className={s.dateT}>Viewing · 2BHK, JVC</b>
            <span className="mono">11:00–11:30</span> · with Omar
          </div>
        </div>
      ),
    },
    {
      from: 9,
      done: 9,
      text: "Omar alerted, and accepted",
      time: "10:45:20",
      card: (
        <>
          <div className={s.who}>
            <span className={s.av}>OM</span>
            <div>
              <b>New viewing for you</b>Sara K. · Sat 11:00
            </div>
          </div>
          <div className={s.note}>
            <span className={`${s.chip} ${s.chipOk}`}>Accepted</span>&nbsp; The next free agent gets it if nobody accepts in 10&nbsp;minutes.
          </div>
        </>
      ),
    },
    {
      from: 10,
      done: 10,
      text: "Reminder scheduled",
      time: "10:45:21",
      card: <>Sara gets a WhatsApp reminder the day before. If she doesn’t confirm, Omar gets a nudge to call her.</>,
    },
    {
      from: 11,
      done: 13,
      text: "Reminder sent, Sara confirmed",
      pend: "Sending the reminder…",
      time: "Fri 11:07",
      card: (
        <>
          <span className={`${s.chip} ${s.chipOk}`}>Confirmed</span>&nbsp; Omar’s Saturday is locked in.
          <div className={s.note}>Had she replied 2, she’d have been offered new slots and Omar’s calendar would have moved with it.</div>
        </>
      ),
    },
    {
      from: 14,
      done: 16,
      text: "Followed up after the viewing",
      pend: "Following up after the viewing…",
      time: "Sat 13:12",
      card: (
        <>
          Floor plan and payment plan sent. Stage moved to <span className={`${s.chip} ${s.chipA}`}>Negotiation</span>
          <Pipe on={4} />
          <div className={s.note}>
            Omar’s next task: call Sara · <span className="mono">Mon 10:00</span>
          </div>
        </>
      ),
    },
  ];

  const stepRef = useRef(0);
  const go = useCallback((n: number, anim: boolean) => {
    const prev = stepRef.current;
    stepRef.current = n;
    setAnimate(anim);
    setStep(n);
    if (anim && n === 3 && prev === 2) {
      const t0 = performance.now();
      const f = (t: number) => {
        const k = Math.min(1, (t - t0) / 650);
        setSecs(Math.round(38 * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    } else setSecs(38);
  }, []);

  useEffect(() => {
    reduce.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = requestAnimationFrame(() => {
      if (reduce.current) go(MAX, false);
      else setPlaying(true);
    });
    const io = new IntersectionObserver(
      (es) => {
        inView.current = es[0].isIntersecting;
        setTickKey((k) => k + 1);
      },
      { threshold: 0.25 },
    );
    if (stage.current) io.observe(stage.current);
    const onVis = () => setTickKey((k) => k + 1);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(id);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [go]);

  useEffect(() => {
    if (!playing || !inView.current || document.hidden) return;
    const t = setTimeout(() => {
      if (step >= MAX) {
        loops.current += 1;
        if (loops.current >= 2) {
          setPlaying(false);
          return;
        }
        go(0, false);
      } else go(step + 1, true);
    }, HOLD[step]);
    return () => clearTimeout(t);
  }, [playing, step, tickKey, go]);

  const shown = LOG.filter((l) => step >= l.from);
  const last = shown[shown.length - 1];

  const togglePlay = () => {
    if (!playing && step >= MAX) {
      loops.current = 0;
      go(0, false);
    }
    setPlaying((p) => !p);
  };

  return (
    <div ref={stage} className={s.stage}>
      <div className={s.phone} aria-hidden="true">
        <div className={s.screen}>
          <div className={s.top}>
            <span className={s.av}>SK</span>
            <div>
              <div className={s.nm}>Sara K.</div>
              <div className={s.ps}>WhatsApp · from Property Finder</div>
            </div>
          </div>
          <div className={s.chat}>
            {CHAT.map((c, i) => {
              const show = step >= c.at && (c.kind !== "typing" || step <= c.until);
              if (!show) return null;
              const enter = animate && step === c.at ? s.enter : "";
              if (c.kind === "day")
                return (
                  <span key={i} className={`${s.day} ${c.first ? s.dayFirst : s.dayNext} ${enter} mono`}>
                    {c.label}
                  </span>
                );
              if (c.kind === "typing")
                return (
                  <div key={i} className={`${s.typing} ${enter}`}>
                    <i />
                    <i />
                    <i />
                  </div>
                );
              return (
                <div key={i} className={`${s.m} ${c.dir === "in" ? s.in : s.out} ${c.doc ? s.doc : ""} ${enter}`}>
                  {c.body}
                  <span className={`${s.t} mono`}>
                    {c.time}
                    {c.dir === "out" ? <span className={s.tk}>✓✓</span> : null}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className={s.side}>
        <div className={s.sideH}>
          <h2 id="demo-h">
            Meanwhile, <span>in your business</span>
          </h2>
          <span className={`${s.sample} mono`}>SAMPLE DATA</span>
        </div>
        <ol className={s.log}>
          {LOG.map((l) => {
            if (step < l.from) return null;
            const pend = step < l.done;
            const open = l === last && !pend;
            return (
              <li key={l.text} className={`${pend ? s.pend : s.done} ${open ? s.open : ""} ${animate && step === l.from ? s.enter : ""}`}>
                <span className={s.dot} />
                <button
                  type="button"
                  className={s.row}
                  disabled={pend}
                  aria-expanded={open}
                  onClick={() => {
                    if (open) return;
                    setPlaying(false);
                    go(l.done, false);
                  }}
                >
                  <span className={s.tx}>{pend ? l.pend : l.text}</span>
                  <span className={`${s.tm} mono`} style={{ visibility: pend ? "hidden" : "visible" }}>
                    {l.time}
                  </span>
                </button>
                <div className={s.det}>
                  <div className={s.detIn}>
                    <div className={s.card}>{l.card}</div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
        <div className={s.ctl}>
          <button type="button" className={s.ib} aria-pressed={!playing} onClick={togglePlay}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              {playing ? (
                <>
                  <rect x="6" y="5" width="4" height="14" rx="1" />
                  <rect x="14" y="5" width="4" height="14" rx="1" />
                </>
              ) : (
                <path d="M7 5v14l12-7z" />
              )}
            </svg>
            {playing ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            className={s.ib}
            onClick={() => {
              loops.current = 0;
              if (reduce.current) {
                go(MAX, false);
                setPlaying(false);
              } else {
                go(0, false);
                setPlaying(true);
              }
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            Replay
          </button>
          <span className={s.hint}>Click any finished step to see it again</span>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {SAY[step]}
      </p>
    </div>
  );
}
