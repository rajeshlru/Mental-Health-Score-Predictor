import { ArrowRight } from "lucide-react";
import logoImg from "@logo/Mind Pulse.jpg";

const SEGMENTS = [
  { from: 23, to: 31, color: "#7C83F0", key: "sleep" },
  { from: 7.3, to: 8.2, color: "#3FB68B", key: "move" },
  { from: 9, to: 12.8, color: "#F2B544", key: "study" },
  { from: 14.5, to: 17.5, color: "#F2B544", key: "study" },
  { from: 18, to: 18.9, color: "#3FB68B", key: "move" },
  { from: 20, to: 22.5, color: "#F07A8C", key: "screen" },
];

const LEGEND = [
  { label: "Sleep", color: "#7C83F0" },
  { label: "Study", color: "#F2B544" },
  { label: "Movement", color: "#3FB68B" },
  { label: "Screen time", color: "#F07A8C" },
];

const FACTS = [
  { value: "24h", text: "day ring you can drag and reshape" },
  { value: "1–10", text: "continuous wellness score" },
  { value: "5,000", text: "student routines behind the model" },
];

const C = 120;
const R = 92;

function point(hour, r) {
  const a = ((hour % 24) / 24) * Math.PI * 2 - Math.PI / 2;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
}

function arc(from, to, r) {
  const [x1, y1] = point(from, r);
  const [x2, y2] = point(to, r);
  const large = to - from > 12 ? 1 : 0;
  return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
}

function DayRing() {
  return (
    <svg
      viewBox="0 0 240 240"
      className="h-full w-full"
      role="img"
      aria-label="Sample 24-hour day: 8 hours sleep, 7 hours study, 2 hours movement, 2.5 hours screen time, scoring 7.4 out of 10"
    >
      <circle
        cx={C}
        cy={C}
        r={R}
        fill="none"
        stroke="#ECEDF5"
        strokeWidth="18"
      />

      {Array.from({ length: 24 }).map((_, h) => {
        const major = h % 6 === 0;
        const [x1, y1] = point(h, R + 15);
        const [x2, y2] = point(h, R + (major ? 22 : 18));
        return (
          <line
            key={h}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={major ? "#1B1E3C" : "#C9CBDD"}
            strokeWidth={major ? 1.6 : 1}
            strokeLinecap="round"
          />
        );
      })}
      {[
        ["00", 0],
        ["06", 6],
        ["12", 12],
        ["18", 18],
      ].map(([t, h]) => {
        const [x, y] = point(h, R - 26);
        return (
          <text
            key={t}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            className="fill-[#9A9DB8] text-[8.5px] font-medium"
          >
            {t}
          </text>
        );
      })}

      {SEGMENTS.map((s, i) => (
        <path
          key={i}
          d={arc(s.from, s.to, R)}
          fill="none"
          stroke={s.color}
          strokeWidth="18"
          strokeLinecap="round"
          pathLength="1"
          className="mp-draw"
          style={{ animationDelay: `${180 + i * 110}ms` }}
        />
      ))}

      <text
        x={C}
        y={C - 4}
        textAnchor="middle"
        className="mp-display fill-[#1B1E3C] text-[44px] font-semibold"
      >
        7.4
      </text>
      <text
        x={C}
        y={C + 20}
        textAnchor="middle"
        className="fill-[#6B6F8E] text-[9.5px] font-medium"
      >
        wellness, out of 10
      </text>
    </svg>
  );
}

export default function GetStartedPage({ onGetStarted }) {
  return (
    <div className="mp-root relative min-h-screen w-full overflow-hidden bg-[#FBFBFD] text-[#1B1E3C]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=DM+Sans:wght@400;500;600&display=swap');
        .mp-root { font-family: 'DM Sans', system-ui, sans-serif; }
        .mp-display { font-family: 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif; }
        .mp-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: mp-draw 900ms cubic-bezier(.6,0,.2,1) forwards; }
        @keyframes mp-draw { to { stroke-dashoffset: 0; } }
        @media (prefers-reduced-motion: reduce) { .mp-draw { animation: none; stroke-dashoffset: 0; } }
      `}</style>

      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 top-1/2 h-[640px] w-[640px] -translate-y-1/2 rounded-full opacity-60 blur-3xl"
        style={{
          background:
            "conic-gradient(from 200deg, #DCDDFB, #FCEBC4, #D3F0E4, #FBD9DF, #DCDDFB)",
        }}
      />

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-8 sm:px-10">
        <header className="flex items-center gap-3">
          <img
            src={logoImg}
            alt=""
            className="h-10 w-10 rounded-full object-cover"
          />
          <span className="mp-display text-lg font-bold tracking-tight">
            MindPulse
          </span>
        </header>

        <main className="grid flex-1 items-center gap-12 py-10 lg:grid-cols-[1.05fr_1fr] lg:gap-6">
          <section className="order-2 lg:order-1">
            <h1 className="mp-display max-w-xl text-[40px] font-bold leading-[1.02] tracking-[-0.03em] sm:text-[60px]">
              Every hour of a student’s day leaves a mark.
            </h1>
            <p className="mt-6 max-w-md text-[17px] leading-relaxed text-[#53577A]">
              Shape a day around the clock — sleep, study, movement, screens,
              stress and phone unlocks — and MindPulse estimates how that
              routine weighs on mental wellness.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onGetStarted}
                className="group inline-flex items-center gap-3 rounded-full bg-[#1B1E3C] py-3.5 pl-7 pr-3.5 text-[15px] font-semibold text-white shadow-[0_10px_30px_-10px_rgba(27,30,60,0.6)] transition hover:bg-[#2A2E58] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#7C83F0]/40"
              >
                Open the score predictor
                <span className="grid h-8 w-8 place-items-center rounded-full bg-white/15 transition group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </button>
              <span className="text-sm text-[#8A8DAA]">
                Also scores CSV batches
              </span>
            </div>

            <dl className="mt-14 grid max-w-lg grid-cols-3 gap-6">
              {FACTS.map((f) => (
                <div key={f.value}>
                  <dt className="mp-display text-2xl font-bold tracking-tight">
                    {f.value}
                  </dt>
                  <dd className="mt-1 text-[13px] leading-snug text-[#6B6F8E]">
                    {f.text}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="order-1 flex flex-col items-center lg:order-2">
            <div className="aspect-square w-full max-w-[300px] sm:max-w-[420px]">
              <DayRing />
            </div>
            <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2">
              {LEGEND.map((l) => (
                <li
                  key={l.label}
                  className="flex items-center gap-2 text-[13px] text-[#53577A]"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: l.color }}
                  />
                  {l.label}
                </li>
              ))}
            </ul>
          </section>
        </main>
      </div>
    </div>
  );
}
