import { useEffect, useId, useRef, useState } from "react";
import { RotateCcw, AlertCircle, ChevronDown, Check } from "lucide-react";

const PLATFORMS = [
  "Instagram",
  "YouTube",
  "TikTok",
  "WhatsApp",
  "Facebook",
  "Snapchat",
  "Twitter",
  "LinkedIn",
  "WeChat",
  "LINE",
  "KakaoTalk",
  "VKontakte",
];
const PURPOSES = ["Education", "Entertainment", "Networking", "News"];
const ACADEMIC_LEVELS = ["High School", "Undergraduate", "Graduate"];
const STRESS_LEVELS = ["Low", "Medium", "High", "Very High"];
const GENDERS = ["Female", "Male"];
const COUNTRIES = [
  "India",
  "USA",
  "UK",
  "Canada",
  "Australia",
  "Germany",
  "France",
  "Turkey",
  "Mexico",
  "Other",
];

const LABELS = {
  Age: "Age",
  Gender: "Gender",
  Country: "Country",
  Academic_Level: "Academic level",
  Most_Used_Platform: "Most used platform",
  Purpose_Of_Use: "Main purpose",
  Avg_Daily_Usage_Hours: "Social media",
  Daily_Unlocks: "Phone unlocks per day",
  Sleep_Hours_Per_Night: "Sleep",
  Study_Hours: "Study",
  Physical_Activity_Hours: "Movement",
  Stress_Level: "Stress level",
};

const INK = "#0F172A";
const SLIDERS = {
  Sleep_Hours_Per_Night: {
    min: 0,
    max: 12,
    step: 0.1,
    unit: "h",
    color: "#4F46E5",
  },
  Study_Hours: { min: 0, max: 14, step: 0.1, unit: "h", color: "#D97706" },
  Physical_Activity_Hours: {
    min: 0,
    max: 6,
    step: 0.1,
    unit: "h",
    color: "#0D9488",
  },
  Avg_Daily_Usage_Hours: {
    min: 0,
    max: 16,
    step: 0.1,
    unit: "h",
    color: "#E11D48",
  },
  Daily_Unlocks: { min: 0, max: 400, step: 1, unit: "", color: INK },
  Age: { min: 18, max: 45, step: 1, unit: "", color: INK },
};

const RANGE =
  "absolute inset-0 h-6 w-full cursor-pointer appearance-none bg-transparent focus:outline-none " +
  "[&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[5px] [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-slate-900 [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_#cbd5e1,0_3px_8px_rgba(15,23,42,.25)] [&::-webkit-slider-thumb]:transition-transform hover:[&::-webkit-slider-thumb]:scale-110 " +
  "[&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[5px] [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-slate-900";

const SAMPLES = {
  healthy: {
    Age: 21,
    Gender: "Female",
    Country: "India",
    Academic_Level: "Undergraduate",
    Most_Used_Platform: "LinkedIn",
    Purpose_Of_Use: "Education",
    Avg_Daily_Usage_Hours: 2.2,
    Daily_Unlocks: 85,
    Study_Hours: 4.5,
    Physical_Activity_Hours: 2.5,
    Sleep_Hours_Per_Night: 8.0,
    Stress_Level: "Low",
  },
  moderate: {
    Age: 21,
    Gender: "Female",
    Country: "India",
    Academic_Level: "Undergraduate",
    Most_Used_Platform: "Instagram",
    Purpose_Of_Use: "Networking",
    Avg_Daily_Usage_Hours: 4.6,
    Daily_Unlocks: 155,
    Study_Hours: 3.1,
    Physical_Activity_Hours: 1.6,
    Sleep_Hours_Per_Night: 6.7,
    Stress_Level: "Medium",
  },
  risky: {
    Age: 19,
    Gender: "Male",
    Country: "India",
    Academic_Level: "Undergraduate",
    Most_Used_Platform: "TikTok",
    Purpose_Of_Use: "Entertainment",
    Avg_Daily_Usage_Hours: 7.8,
    Daily_Unlocks: 245,
    Study_Hours: 1.2,
    Physical_Activity_Hours: 0.4,
    Sleep_Hours_Per_Night: 4.8,
    Stress_Level: "Very High",
  },
};

const TIERS = {
  Thriving: {
    c: "#0E9F5B",
    note: "Your habits are working for you. Keep this rhythm.",
  },
  Moderate: {
    c: "#0284c7",
    note: "A mixed picture. Sleep and screen time move the score most.",
  },
  "At Risk": {
    c: "#E11D48",
    note: "This routine is under strain. Start by protecting sleep.",
  },
};

function useEased(target, ms = 1100) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf, start;
    const step = (t) => {
      start ??= t;
      const p = Math.min(1, (t - start) / ms);
      setV(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

const R = 78;
const SW = 14;

function DayRing({ form, result, hot, loading }) {
  const n = (k) => Number(form[k]) || 0;
  const parts = [
    ["Sleep_Hours_Per_Night", "Sleep"],
    ["Study_Hours", "Study"],
    ["Physical_Activity_Hours", "Movement"],
    ["Avg_Daily_Usage_Hours", "Social media"],
  ].map(([k, name]) => ({ k, name, h: n(k), color: SLIDERS[k].color }));

  const total = parts.reduce((a, p) => a + p.h, 0);
  const scale = total > 24 ? 24 / total : 1;
  const free = Math.max(0, 24 - total);
  const tier = result && (TIERS[result.tier] || TIERS["At Risk"]);
  const score = useEased(result ? result.predicted_score : 0);
  const hotPart = parts.find((p) => p.k === hot);
  let acc = 0;

  let big,
    small,
    color,
    bigSize = 32;
  if (loading) {
    big = "Reading";
    small = "your 24 hours";
    color = INK;
    bigSize = 24;
  } else if (hotPart) {
    big = `${hotPart.h.toFixed(1)}h`;
    small = hotPart.name;
    color = hotPart.color;
  } else if (result) {
    big = score.toFixed(2);
    small = result.tier;
    color = tier.c;
  } else {
    big = total > 24 ? `+${(total - 24).toFixed(1)}h` : `${free.toFixed(1)}h`;
    small = total > 24 ? "over a full day" : "unaccounted";
    color = total > 24 ? "#E11D48" : INK;
  }

  return (
    <div>
      <svg
        viewBox="-16 -16 232 232"
        className="mx-auto w-full max-w-[320px]"
        role="img"
        aria-label={`A 24 hour day: ${parts.map((p) => `${p.name} ${p.h.toFixed(1)} hours`).join(", ")}`}
      >
        <circle
          cx="100"
          cy="100"
          r={R}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={SW}
        />
        <g transform="rotate(-90 100 100)">
          {parts.map((p) => {
            const len = (p.h * scale * 100) / 24;
            const shown = len - 3.4;
            const el = shown > 0.1 && (
              <circle
                key={p.k}
                cx="100"
                cy="100"
                r={R}
                fill="none"
                stroke={p.color}
                strokeWidth={hot === p.k ? SW + 5 : SW}
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray={`${shown} ${100 - shown}`}
                strokeDashoffset={-(acc + 1.7)}
                opacity={loading ? 0.35 : hot && hot !== p.k ? 0.2 : 1}
                style={{ transition: "all .3s ease" }}
              />
            );
            acc += len;
            return el;
          })}
        </g>
        {loading && (
          <>
            <circle
              cx="100"
              cy="100"
              r={R}
              fill="none"
              stroke={INK}
              strokeWidth={SW}
              strokeLinecap="round"
              pathLength="100"
              strokeDasharray="30 70"
              opacity="0.12"
            >
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="-90 100 100"
                to="270 100 100"
                dur="1.2s"
                repeatCount="indefinite"
              />
            </circle>
            <circle
              cx="100"
              cy="100"
              r={R}
              fill="none"
              stroke={INK}
              strokeWidth={SW}
              strokeLinecap="round"
              pathLength="100"
              strokeDasharray="10 90"
              opacity="0.95"
            >
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="-90 100 100"
                to="270 100 100"
                dur="1.2s"
                repeatCount="indefinite"
              />
            </circle>
          </>
        )}
        {[0, 6, 12, 18].map((h) => {
          const a = (h / 24) * 2 * Math.PI - Math.PI / 2;
          return (
            <text
              key={h}
              x={100 + 98 * Math.cos(a)}
              y={100 + 98 * Math.sin(a) + 3}
              textAnchor="middle"
              fontSize="7.5"
              fontWeight="600"
              fill="#475569"
            >
              {h === 0
                ? "12am"
                : h === 12
                  ? "12pm"
                  : h < 12
                    ? `${h}am`
                    : `${h - 12}pm`}
            </text>
          );
        })}
        <text
          x="100"
          y="101"
          textAnchor="middle"
          fontSize={bigSize}
          fontWeight="700"
          fill={color}
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {big}
          {loading && (
            <animate
              attributeName="opacity"
              values="1;0.35;1"
              dur="1.1s"
              repeatCount="indefinite"
            />
          )}
        </text>
        <text
          x="100"
          y="119"
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="600"
          fill="#334155"
        >
          {small}
        </text>
      </svg>

      <p className="mx-auto mt-3 max-w-xs text-center text-sm text-slate-700">
        {loading
          ? "Crunching the numbers…"
          : total > 24
            ? `These add up to ${total.toFixed(1)}h, so some of them overlap.`
            : tier
              ? tier.note
              : "Touch a slider to light up its slice, then read the score."}
      </p>
    </div>
  );
}

function Suggestions({ form, result }) {
  const n = (k) => Number(form[k]) || 0;
  const sleep = n("Sleep_Hours_Per_Night");
  const use = n("Avg_Daily_Usage_Hours");
  const unlocks = n("Daily_Unlocks");
  const move = n("Physical_Activity_Hours");
  const stress = form.Stress_Level;

  const fixes = [];
  const goods = [];
  const sleepC = SLIDERS.Sleep_Hours_Per_Night.color;
  const useC = SLIDERS.Avg_Daily_Usage_Hours.color;
  const moveC = SLIDERS.Physical_Activity_Hours.color;

  if (sleep < 7)
    fixes.push({
      title: "Protect your sleep",
      color: sleepC,
      text: `You're at ${sleep}h a night. Aim for 7 to 9h: keep a fixed bedtime and put the phone down 30 minutes before.`,
    });
  else
    goods.push({
      title: "Sleep is solid",
      color: sleepC,
      text: `${sleep}h a night is a healthy range. Keep the bedtime steady.`,
    });

  if (use >= 4)
    fixes.push({
      title: "Trim social media",
      color: useC,
      text: `${use}h a day is a lot. Set app timers and cut one hour, starting with the evening.`,
    });
  else if (use <= 3)
    goods.push({
      title: "Screen time is in check",
      color: useC,
      text: `${use}h a day leaves room for the rest of your day.`,
    });

  if (stress === "High" || stress === "Very High")
    fixes.push({
      title: "Ease the stress",
      color: INK,
      text: "Add short breaks between study blocks. If it feels heavy, talk to a friend or a counsellor.",
    });
  else if (stress === "Low")
    goods.push({
      title: "Stress is low",
      color: INK,
      text: "Whatever you are doing to stay calm is working.",
    });

  if (unlocks > 170)
    fixes.push({
      title: "Pick up the phone less",
      color: INK,
      text: `${unlocks} unlocks a day is above the typical 171. Mute non-essential notifications and check in batches.`,
    });
  else if (unlocks < 100)
    goods.push({
      title: "Few phone pickups",
      color: INK,
      text: `Only ${unlocks} unlocks a day suggests good focus.`,
    });

  if (move < 1)
    fixes.push({
      title: "Move a little more",
      color: moveC,
      text: `${move}h of activity is low. A 20 to 30 minute walk most days helps mood and sleep.`,
    });
  else if (move >= 1.5)
    goods.push({
      title: "Good movement",
      color: moveC,
      text: `${move}h of activity supports sleep and mood.`,
    });

  let heading, items;
  if (result.tier === "Thriving") {
    heading = "What's working";
    items = [...goods.slice(0, 3), ...fixes.slice(0, 1)];
  } else if (result.tier === "Moderate") {
    heading = "A few small changes";
    items = [...fixes.slice(0, 2), ...goods.slice(0, 1)];
  } else {
    heading = "Start here";
    items = [...fixes.slice(0, 3), ...goods.slice(0, 1)];
  }
  if (!items.length)
    items = [
      {
        title: "Keep tracking",
        color: INK,
        text: "Try the sliders to see which habit moves the score most.",
      },
    ];

  return (
    <div className="mt-7 border-t border-slate-200 pt-6">
      <h2 className="text-sm font-bold text-slate-600">{heading}</h2>
      <ul className="mt-4 space-y-3">
        {items.map((it) => (
          <li
            key={it.title}
            className="rounded-2xl bg-white p-4 ring-1 ring-slate-200"
            style={{ borderLeft: `4px solid ${it.color}` }}
          >
            <p className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
              {goods.includes(it) && (
                <Check className="h-4 w-4 text-emerald-600" />
              )}
              {it.title}
            </p>
            <p className="mt-1 text-sm text-slate-700">{it.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Delta({ label, v, u, scale, good, med }) {
  const w = Math.min(50, (Math.abs(v) / scale) * 50);
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-semibold text-slate-800">
          {label}{" "}
          <span className="text-xs font-normal text-slate-600">
            median {med}
          </span>
        </span>
        <span
          className="font-bold tabular-nums"
          style={{ color: good ? "#0E9F5B" : "#E11D48" }}
        >
          {v > 0 ? "+" : ""}
          {v}
          {u}
        </span>
      </div>
      <div className="relative mt-1.5 h-1.5 rounded-full bg-slate-200/70">
        <span className="absolute -top-[3px] left-1/2 h-3 w-[2px] rounded bg-slate-500" />
        <div
          className="absolute h-full rounded-full transition-all duration-300"
          style={{
            background: good ? "#12B76A" : "#F43F5E",
            width: `${w}%`,
            left: v >= 0 ? "50%" : `${50 - w}%`,
          }}
        />
      </div>
    </div>
  );
}

const Fader = ({ k, form, set, setHot }) => {
  const { min, max, step, unit, color } = SLIDERS[k];
  const pct = Math.max(
    0,
    Math.min(100, ((Number(form[k]) - min) / (max - min)) * 100),
  );
  const on = () => setHot(k);
  const off = () => setHot(null);
  return (
    <label
      className="block"
      onMouseEnter={on}
      onMouseLeave={off}
      onFocus={on}
      onBlur={off}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          {color !== INK && (
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: color }}
            />
          )}
          {LABELS[k]}
        </span>
        <span className="text-lg font-bold tabular-nums text-slate-900">
          {form[k]}
          <span className="ml-0.5 text-xs font-semibold text-slate-600">
            {unit}
          </span>
        </span>
      </div>
      <div className="relative mt-1 h-6">
        <div className="absolute top-1/2 h-1.5 w-full -translate-y-1/2 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full transition-[width] duration-150"
            style={{ width: `${pct}%`, background: color }}
          />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={form[k]}
          onChange={(e) => set(k, e.target.value)}
          className={RANGE}
          aria-label={LABELS[k]}
        />
      </div>
    </label>
  );
};

const Segmented = ({ k, options, form, set }) => {
  const i = Math.max(0, options.indexOf(form[k]));
  const go = (e, j, d) => {
    e.preventDefault();
    const nj = (j + d + options.length) % options.length;
    set(k, options[nj]);
    e.currentTarget.parentElement.querySelectorAll("button")[nj]?.focus();
  };
  return (
    <div>
      <span className="text-sm font-semibold text-slate-900">{LABELS[k]}</span>
      <div
        role="radiogroup"
        aria-label={LABELS[k]}
        style={{
          gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`,
        }}
        className="mt-1.5 grid gap-1 rounded-2xl bg-slate-100 p-1"
      >
        {options.map((o, j) => {
          const active = j === i;
          return (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              onClick={() => set(k, o)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowDown")
                  go(e, j, 1);
                if (e.key === "ArrowLeft" || e.key === "ArrowUp") go(e, j, -1);
              }}
              className={`cursor-pointer rounded-xl px-2 py-2 text-[13px] font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/40 ${
                active
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-700 hover:bg-white hover:text-slate-900"
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
};

function Dropdown({ k, options, form, set, up = false }) {
  const [open, setOpen] = useState(false);
  const [vis, setVis] = useState(false);
  const [hi, setHi] = useState(0);
  const box = useRef(null);
  const list = useRef(null);
  const id = useId();
  const sel = options.indexOf(form[k]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const raf = requestAnimationFrame(() => setVis(true));
    const away = (e) => {
      if (!box.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", away);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("mousedown", away);
    };
  }, [open]);

  useEffect(() => {
    if (open) list.current?.children[hi]?.scrollIntoView({ block: "nearest" });
  }, [hi, open]);

  const choose = (o) => {
    set(k, o);
    setOpen(false);
  };

  const onKey = (e) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        setHi(Math.max(0, sel));
        setOpen(true);
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHi((x) => Math.min(options.length - 1, x + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHi((x) => Math.max(0, x - 1));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(options[hi]);
    } else if (e.key === "Escape" || e.key === "Tab") setOpen(false);
  };

  return (
    <div ref={box} className="relative">
      <span id={id} className="text-sm font-semibold text-slate-900">
        {LABELS[k]}
      </span>
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={id}
        onClick={() => {
          setHi(Math.max(0, sel));
          setOpen((o) => !o);
        }}
        onKeyDown={onKey}
        className={`mt-1.5 flex w-full cursor-pointer items-center justify-between rounded-xl border bg-white px-3.5 py-2.5 text-left text-sm font-medium text-slate-900 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:border-slate-900 ${
          open
            ? "border-slate-900 ring-4 ring-slate-900/10"
            : "border-slate-200"
        }`}
      >
        <span className="truncate">{form[k]}</span>
        <ChevronDown
          className={`ml-2 h-4 w-4 shrink-0 text-slate-600 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <ul
          ref={list}
          id={`${id}-list`}
          role="listbox"
          aria-labelledby={id}
          className={`absolute z-30 ${up ? "bottom-full mb-2" : "mt-2"} max-h-64 w-full overflow-auto [color-scheme:light] [scrollbar-width:thin] [scrollbar-color:#CBD5E1_transparent] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10 transition duration-150 ${
            vis ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0"
          }`}
        >
          {options.map((o, j) => (
            <li
              key={o}
              role="option"
              aria-selected={j === sel}
              onMouseEnter={() => setHi(j)}
              onClick={() => choose(o)}
              className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm ${
                j === sel
                  ? "bg-slate-900 font-semibold text-white"
                  : j === hi
                    ? "bg-slate-100 text-slate-900"
                    : "text-slate-800"
              }`}
            >
              <span>{o}</span>
              {j === sel && <Check className="h-4 w-4 shrink-0" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const Group = ({ title, children }) => (
  <section className="space-y-5">
    <h2 className="text-sm font-bold text-cyan-700">{title}</h2>
    {children}
  </section>
);

export default function PredictorPage({
  apiBase,
  loadedRecord,
  onRecordPrediction,
}) {
  const [form, setForm] = useState(SAMPLES.healthy);
  const [activePreset, setActivePreset] = useState("healthy");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hot, setHot] = useState(null);
  const asideRef = useRef(null);
  const [readForm, setReadForm] = useState(null);

  useEffect(() => {
    if (!loadedRecord) return;
    const src = loadedRecord.inputs || loadedRecord.extra || loadedRecord;
    const timer = setTimeout(() => {
      setForm((prev) => ({
        ...prev,
        Age: src.Age ?? prev.Age,
        Gender: src.Gender ?? prev.Gender,
        Country: src.Country ?? src.country ?? prev.Country,
        Academic_Level: src.Academic_Level ?? prev.Academic_Level,
        Most_Used_Platform:
          src.Most_Used_Platform ??
          src.platform ??
          src.customer_name ??
          prev.Most_Used_Platform,
        Purpose_Of_Use: src.Purpose_Of_Use ?? prev.Purpose_Of_Use,
        Avg_Daily_Usage_Hours:
          src.Avg_Daily_Usage_Hours ?? src.usage ?? prev.Avg_Daily_Usage_Hours,
        Daily_Unlocks: src.Daily_Unlocks ?? prev.Daily_Unlocks,
        Study_Hours: src.Study_Hours ?? prev.Study_Hours,
        Physical_Activity_Hours:
          src.Physical_Activity_Hours ?? prev.Physical_Activity_Hours,
        Sleep_Hours_Per_Night:
          src.Sleep_Hours_Per_Night ?? src.sleep ?? prev.Sleep_Hours_Per_Night,
        Stress_Level: src.Stress_Level ?? src.stress ?? prev.Stress_Level,
      }));
      setActivePreset(null);
      setResult(null);
      setReadForm(null);
      setError("");
    }, 0);
    return () => clearTimeout(timer);
  }, [loadedRecord]);

  const set = (name, value) => {
    setActivePreset(null);
    setForm((p) => ({ ...p, [name]: value }));
  };
  const p = { form, set, setHot };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const minWait = new Promise((r) => setTimeout(r, 1000));
    try {
      const res = await fetch(`${apiBase}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          Age: Number(form.Age),
          Avg_Daily_Usage_Hours: Number(form.Avg_Daily_Usage_Hours),
          Daily_Unlocks: Number(form.Daily_Unlocks),
          Study_Hours: Number(form.Study_Hours),
          Physical_Activity_Hours: Number(form.Physical_Activity_Hours),
          Sleep_Hours_Per_Night: Number(form.Sleep_Hours_Per_Night),
        }),
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.detail || "Unable to fetch prediction.");
      await minWait;
      setResult(data);
      setReadForm(form);
      if (window.innerWidth < 1280)
        asideRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      onRecordPrediction({
        id:
          data.id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: data.timestamp || new Date().toLocaleString(),
        platform: form.Most_Used_Platform,
        usage: Number(form.Avg_Daily_Usage_Hours),
        sleep: Number(form.Sleep_Hours_Per_Night),
        stress: form.Stress_Level,
        score: data.predicted_score,
        tier: data.tier,
        inputs: {
          ...form,
          Age: Number(form.Age),
          Avg_Daily_Usage_Hours: Number(form.Avg_Daily_Usage_Hours),
          Daily_Unlocks: Number(form.Daily_Unlocks),
          Study_Hours: Number(form.Study_Hours),
          Physical_Activity_Hours: Number(form.Physical_Activity_Hours),
          Sleep_Hours_Per_Night: Number(form.Sleep_Hours_Per_Night),
        },
      });
    } catch (err) {
      setError(
        err.message ||
          "Can't reach the backend. Check that the API is running.",
      );
    } finally {
      setLoading(false);
    }
  };
  const PRESET_STYLE = {
    healthy: {
      active: "border-emerald-700 bg-emerald-600 text-white shadow-sm",
      idle: "border-emerald-300 bg-emerald-50 text-green-800 hover:bg-emerald-100",
    },
    moderate: {
      active: "border-sky-700 bg-sky-600 text-white shadow-sm",
      idle: "border-sky-300 bg-sky-50 text-blue-800 hover:bg-sky-100",
    },
    risky: {
      active: "border-rose-700 bg-rose-600 text-white shadow-sm",
      idle: "border-rose-300 bg-rose-50 text-red-600 hover:bg-rose-100",
    },
  };

  const ins = result?.insights;
  const applyPreset = (key) => {
    setForm(SAMPLES[key]);
    setActivePreset(key);
    setResult(null);
    setError("");
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Read a student's day
        </h1>
        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Sample days"
            className="flex flex-wrap items-center gap-2"
          >
            {Object.keys(SAMPLES).map((key) => {
              const s = PRESET_STYLE[key] || PRESET_STYLE.healthy;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={activePreset === key}
                  onClick={() => applyPreset(key)}
                  className={`inline-flex cursor-pointer items-center rounded-full border px-4 py-2 text-sm font-semibold capitalize transition-all active:scale-[0.97] ${
                    activePreset === key ? s.active : s.idle
                  }`}
                >
                  Try {key}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => applyPreset("healthy")}
            aria-label="Reset"
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-full text-slate-700 hover:bg-slate-100 hover:text-slate-900"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-10 xl:grid-cols-12 xl:gap-14">
        <form onSubmit={handleSubmit} className="space-y-9 xl:col-span-7">
          <Group title="The day">
            <Fader k="Sleep_Hours_Per_Night" {...p} />
            <Fader k="Study_Hours" {...p} />
            <Fader k="Physical_Activity_Hours" {...p} />
            <Fader k="Avg_Daily_Usage_Hours" {...p} />
            <Segmented k="Stress_Level" options={STRESS_LEVELS} {...p} />
          </Group>

          <Group title="The phone">
            <Fader k="Daily_Unlocks" {...p} />
            <Dropdown k="Most_Used_Platform" options={PLATFORMS} {...p} />
            <Segmented k="Purpose_Of_Use" options={PURPOSES} {...p} />
          </Group>

          <Group title="The student">
            <Fader k="Age" {...p} />
            <Segmented k="Academic_Level" options={ACADEMIC_LEVELS} {...p} />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Segmented k="Gender" options={GENDERS} {...p} />
              <Dropdown k="Country" options={COUNTRIES} up {...p} />
            </div>
          </Group>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-semibold text-rose-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              {error}
            </div>
          )}

          <div className="sticky bottom-4 z-20 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/95 p-2.5 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.3)] backdrop-blur">
            <button
              type="submit"
              disabled={loading}
              className="cursor-pointer rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-900/25 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Reading…" : "Read score"}
            </button>
            <button
              type="button"
              onClick={() => applyPreset("healthy")}
              className="cursor-pointer rounded-xl px-4 py-3 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              Reset defaults
            </button>
            <div
              className="ml-auto flex items-center gap-2 pr-3 text-sm font-semibold text-slate-900"
              aria-live="polite"
            >
              {loading ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
              ) : result ? (
                <span className="grid h-4 w-4 place-items-center rounded-full bg-slate-900 text-white">
                  <Check className="h-3 w-3" />
                </span>
              ) : (
                <span className="h-4 w-4 rounded-full border-2 border-slate-900" />
              )}
              <span className="hidden sm:inline">
                {loading
                  ? "Reading"
                  : result
                    ? "Score ready"
                    : "Ready to score"}
              </span>
            </div>
          </div>
        </form>

        <aside
          ref={asideRef}
          className="scroll-mt-4 self-start xl:sticky xl:top-6 xl:col-span-5"
        >
          <div className="rounded-[32px] bg-slate-50 p-7 ring-1 ring-slate-200">
            <DayRing form={form} result={result} hot={hot} loading={loading} />

            {result && readForm && !loading && (
              <Suggestions form={readForm} result={result} />
            )}

            {ins && (
              <div className="mt-7 space-y-4 border-t border-slate-200 pt-6">
                <h2 className="text-sm font-bold text-slate-600">
                  Versus the typical student
                </h2>
                <Delta
                  label="Screen time"
                  v={ins.usage_vs_median}
                  u="h"
                  scale={5}
                  good={ins.usage_vs_median <= 0}
                  med="5.0h"
                />
                <Delta
                  label="Sleep"
                  v={ins.sleep_vs_median}
                  u="h"
                  scale={3}
                  good={ins.sleep_vs_median >= 0}
                  med="6.6h"
                />
                <Delta
                  label="Unlocks"
                  v={ins.unlocks_vs_median}
                  u=""
                  scale={150}
                  good={ins.unlocks_vs_median <= 0}
                  med="171"
                />
                <Delta
                  label="Study"
                  v={ins.study_vs_median}
                  u="h"
                  scale={3}
                  good={ins.study_vs_median >= 0}
                  med="2.8h"
                />
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
