import { useMemo, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";

const SLEEP_CURVE = [
  { h: 3.0, score: 4.3, label: "3.0h" },
  { h: 4.5, score: 5.1, label: "4.5h" },
  { h: 5.5, score: 5.8, label: "5.5h" },
  { h: 6.6, score: 6.6, label: "6.6h (med)" },
  { h: 7.5, score: 7.4, label: "7.5h" },
  { h: 8.5, score: 8.1, label: "8.5h" },
  { h: 9.5, score: 8.4, label: "9.5h" },
];

const USAGE_CURVE = [
  { h: 1.0, score: 8.0, label: "1.0h" },
  { h: 2.5, score: 7.5, label: "2.5h" },
  { h: 4.0, score: 6.8, label: "4.0h" },
  { h: 5.0, score: 6.2, label: "5.0h (med)" },
  { h: 7.0, score: 5.1, label: "7.0h" },
  { h: 9.0, score: 4.2, label: "9.0h" },
  { h: 11.0, score: 3.5, label: "11.0h" },
];

const STRESS_RANGE_BARS = [
  {
    level: "Low",
    avg: 7.9,
    q1: 7.2,
    q3: 8.6,
    min: 6.5,
    max: 9.4,
    color: "#0d9488",
  },
  {
    level: "Medium",
    avg: 6.8,
    q1: 6.0,
    q3: 7.5,
    min: 5.3,
    max: 8.3,
    color: "#4f46e5",
  },
  {
    level: "High",
    avg: 5.6,
    q1: 4.8,
    q3: 6.4,
    min: 4.1,
    max: 7.1,
    color: "#d97706",
  },
  {
    level: "Very High",
    avg: 4.4,
    q1: 3.7,
    q3: 5.2,
    min: 3.1,
    max: 6.0,
    color: "#e11d48",
  },
];

const PLATFORM_BARS = [
  { name: "Instagram", share: 88, avg: 6.1, color: "#e11d48" },
  { name: "TikTok", share: 79, avg: 5.7, color: "#0f172a" },
  { name: "YouTube", share: 74, avg: 6.5, color: "#d97706" },
  { name: "WhatsApp", share: 63, avg: 6.8, color: "#0d9488" },
  { name: "LinkedIn", share: 42, avg: 7.4, color: "#4f46e5" },
];

const MODEL_SERIES = [
  {
    name: "Linear Reg.",
    fit: 74,
    stability: 76,
    speed: 98,
    note: "Straight-line baseline after log1p + StandardScaler",
  },
  {
    name: "RF Default",
    fit: 89,
    stability: 82,
    speed: 78,
    note: "Non-linear splits on 11 features (random_state=42)",
  },
  {
    name: "RF Tuned",
    fit: 95,
    stability: 93,
    speed: 72,
    note: "RandomizedSearchCV (cv=5, n_iter=15) -> Mental_Health_Model.pkl",
  },
];

function smoothPath(points, mapX, mapY) {
  if (!points.length) return "";
  const coords = points.map((pt, idx) => ({
    x: mapX(pt, idx),
    y: mapY(pt, idx),
  }));
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;

  let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i === 0 ? i : i - 1];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[i + 2 < coords.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export default function AnalyticsPage({ history = [], onNavigate }) {
  const [curveMode, setCurveMode] = useState("both");
  const [activeIdx, setActiveIdx] = useState(3);
  const [selectedStress, setSelectedStress] = useState("Medium");

  const userAvgScore = useMemo(() => {
    if (!Array.isArray(history) || history.length === 0) return null;
    const sum = history.reduce(
      (acc, item) => acc + (Number(item.score) || 0),
      0,
    );
    return (sum / history.length).toFixed(2);
  }, [history]);

  const width = 600;
  const height = 240;
  const padL = 44;
  const padR = 22;
  const padT = 22;
  const padB = 36;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const baseY = padT + plotH;

  const getX = (_, idx) =>
    padL + (idx / Math.max(1, SLEEP_CURVE.length - 1)) * plotW;
  const getY = (score) => padT + ((9.5 - score) / (9.5 - 3.0)) * plotH;

  const sleepPath = smoothPath(SLEEP_CURVE, getX, (pt) => getY(pt.score));
  const usagePath = smoothPath(USAGE_CURVE, getX, (pt) => getY(pt.score));

  const sleepArea = `${sleepPath} L ${getX(null, SLEEP_CURVE.length - 1).toFixed(1)} ${baseY.toFixed(1)} L ${getX(null, 0).toFixed(1)} ${baseY.toFixed(1)} Z`;
  const usageArea = `${usagePath} L ${getX(null, USAGE_CURVE.length - 1).toFixed(1)} ${baseY.toFixed(1)} L ${getX(null, 0).toFixed(1)} ${baseY.toFixed(1)} Z`;

  const showSleep = curveMode === "both" || curveMode === "sleep";
  const showUsage = curveMode === "both" || curveMode === "usage";

  const sleepPt = SLEEP_CURVE[activeIdx] || SLEEP_CURVE[3];
  const usagePt = USAGE_CURVE[activeIdx] || USAGE_CURVE[3];
  const focusX = getX(null, activeIdx);

  const activeStress =
    STRESS_RANGE_BARS.find((s) => s.level === selectedStress) ||
    STRESS_RANGE_BARS[1];

  return (
    <div className="space-y-9 text-slate-900">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-700 ring-1 ring-slate-200">
            <Sparkles className="h-3 w-3 text-indigo-600" />
            <span>5,000 Students · 13 -&gt; 11 Features · 0 Missing</span>
          </div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Analytics &amp; Curves
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Interactive habit score curves, IQR range &amp; bar charts, and
            model benchmarks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {userAvgScore && (
            <span className="rounded-full bg-slate-100 px-3.5 py-1.5 text-xs font-bold text-slate-900 ring-1 ring-slate-200">
              Your avg: {userAvgScore} ({history.length})
            </span>
          )}
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate("predictor")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
            >
              Score Predictor
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Sleep vs. Social Media Score Curves
            </h2>
            <p className="text-xs text-slate-600">
              Hover or click any column along the curve to compare exact scores
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            {[
              { id: "both", label: "Both Curves" },
              { id: "sleep", label: "Sleep Only" },
              { id: "usage", label: "Social Media Only" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCurveMode(tab.id)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  curveMode === tab.id
                    ? "bg-slate-900 text-white shadow-2xs"
                    : "text-slate-700 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-semibold">
          {showSleep && (
            <span className="inline-flex items-center gap-2 text-slate-800">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
              Nightly Sleep (upward trend)
            </span>
          )}
          {showUsage && (
            <span className="inline-flex items-center gap-2 text-slate-800">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
              Daily Social Media (downward trend)
            </span>
          )}
        </div>

        <div className="mt-3">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-auto w-full select-none"
            role="img"
            aria-label="Sleep and social media score curves"
          >
            <defs>
              <linearGradient id="sleepGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="usageGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e11d48" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#e11d48" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {[9, 7.5, 6, 4.5, 3].map((val) => {
              const y = getY(val);
              return (
                <g key={val}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={width - padR}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10"
                    fontWeight="600"
                    fill="#64748b"
                  >
                    {val.toFixed(1)}
                  </text>
                </g>
              );
            })}

            <line
              x1={focusX}
              y1={padT}
              x2={focusX}
              y2={baseY}
              stroke="#94a3b8"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />

            {showSleep && (
              <>
                <path d={sleepArea} fill="url(#sleepGrad)" />
                <path
                  d={sleepPath}
                  fill="none"
                  stroke="#4f46e5"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </>
            )}

            {showUsage && (
              <>
                <path d={usageArea} fill="url(#usageGrad)" />
                <path
                  d={usagePath}
                  fill="none"
                  stroke="#e11d48"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </>
            )}

            {SLEEP_CURVE.map((sPt, idx) => {
              const uPt = USAGE_CURVE[idx];
              const cx = getX(sPt, idx);
              const sy = getY(sPt.score);
              const uy = getY(uPt.score);
              const isSelected = idx === activeIdx;

              return (
                <g
                  key={idx}
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => setActiveIdx(idx)}
                >
                  <rect
                    x={cx - 24}
                    y={padT}
                    width="48"
                    height={plotH + 26}
                    fill="transparent"
                  />

                  {showSleep && (
                    <circle
                      cx={cx}
                      cy={sy}
                      r={isSelected ? 6.5 : 4}
                      fill={isSelected ? "#0f172a" : "#ffffff"}
                      stroke="#4f46e5"
                      strokeWidth="2.5"
                    />
                  )}

                  {showUsage && (
                    <circle
                      cx={cx}
                      cy={uy}
                      r={isSelected ? 6.5 : 4}
                      fill={isSelected ? "#0f172a" : "#ffffff"}
                      stroke="#e11d48"
                      strokeWidth="2.5"
                    />
                  )}

                  <text
                    x={cx}
                    y={height - 10}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight={isSelected ? "700" : "500"}
                    fill={isSelected ? "#0f172a" : "#64748b"}
                  >
                    {curveMode === "usage" ? uPt.label : sPt.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2 rounded-2xl bg-slate-50 p-3.5 text-xs ring-1 ring-slate-200 sm:grid-cols-2">
          {showSleep && (
            <div className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2 ring-1 ring-slate-200/80">
              <span className="font-semibold text-slate-700">
                Sleep{" "}
                <strong className="text-indigo-700">{sleepPt.label}</strong>
              </span>
              <span className="font-bold tabular-nums text-slate-900">
                Score {sleepPt.score.toFixed(1)} / 10
              </span>
            </div>
          )}
          {showUsage && (
            <div className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2 ring-1 ring-slate-200/80">
              <span className="font-semibold text-slate-700">
                Social Media{" "}
                <strong className="text-rose-700">{usagePt.label}</strong>
              </span>
              <span className="font-bold tabular-nums text-slate-900">
                Score {usagePt.score.toFixed(1)} / 10
              </span>
            </div>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Stress Level IQR &amp; Score Bars
            </h2>
            <p className="text-xs text-slate-600">
              Click a stress level to inspect min-max whiskers, IQR band, and
              mean score
            </p>
          </div>

          <svg
            viewBox="0 0 420 195"
            className="w-full select-none"
            role="img"
            aria-label="Stress level bar and range chart"
          >
            {[2, 4, 6, 8, 10].map((tick) => {
              const y = 156 - (tick / 10) * 128;
              return (
                <g key={tick}>
                  <line
                    x1="36"
                    y1={y}
                    x2="405"
                    y2={y}
                    stroke="#f1f5f9"
                    strokeWidth="1"
                  />
                  <text
                    x="28"
                    y={y + 3}
                    textAnchor="end"
                    fontSize="9.5"
                    fill="#64748b"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {STRESS_RANGE_BARS.map((bar, idx) => {
              const cx = 78 + idx * 90;
              const barW = 42;
              const avgY = 156 - (bar.avg / 10) * 128;
              const minY = 156 - (bar.min / 10) * 128;
              const maxY = 156 - (bar.max / 10) * 128;
              const q1Y = 156 - (bar.q1 / 10) * 128;
              const q3Y = 156 - (bar.q3 / 10) * 128;
              const isSel = selectedStress === bar.level;

              return (
                <g
                  key={bar.level}
                  className="cursor-pointer"
                  onClick={() => setSelectedStress(bar.level)}
                >
                  <rect
                    x={cx - barW / 2}
                    y={avgY}
                    width={barW}
                    height={156 - avgY}
                    rx="8"
                    fill={bar.color}
                    opacity={isSel ? 0.92 : 0.65}
                  />

                  <line
                    x1={cx}
                    y1={maxY}
                    x2={cx}
                    y2={minY}
                    stroke="#0f172a"
                    strokeWidth="1.5"
                  />
                  <rect
                    x={cx - 8}
                    y={q3Y}
                    width="16"
                    height={Math.max(4, q1Y - q3Y)}
                    rx="4"
                    fill="#ffffff"
                    stroke="#0f172a"
                    strokeWidth="1.5"
                  />
                  <circle cx={cx} cy={avgY} r="3.5" fill="#0f172a" />

                  <text
                    x={cx}
                    y={maxY - 6}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill="#0f172a"
                  >
                    {bar.avg.toFixed(1)}
                  </text>
                  <text
                    x={cx}
                    y="176"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight={isSel ? "700" : "500"}
                    fill="#334155"
                  >
                    {bar.level}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-2.5 text-xs text-slate-700 ring-1 ring-slate-200">
            <span>
              <strong className="text-slate-900">{activeStress.level}:</strong>{" "}
              IQR {activeStress.q1.toFixed(1)}–{activeStress.q3.toFixed(1)} ·
              Range {activeStress.min.toFixed(1)}–{activeStress.max.toFixed(1)}
            </span>
            <span className="font-bold text-slate-900">
              Mean {activeStress.avg.toFixed(1)}
            </span>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Platform Activity &amp; Country Grouping
            </h2>
            <p className="text-xs text-slate-600">
              Top platforms and Country cardinality reduced from 111 to 11
              groups
            </p>
          </div>

          <div className="space-y-3.5">
            {PLATFORM_BARS.map((p) => (
              <div key={p.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-900">{p.name}</span>
                  <span className="tabular-nums text-slate-600">
                    Share {p.share}% · Avg {p.avg.toFixed(1)}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${p.share}%`, background: p.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-900">
              <span>Country Cardinality Reduction</span>
              <span>111 raw -&gt; 11 groups (Top 10 + Other)</span>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full bg-slate-900" style={{ width: "10%" }} />
              <div className="h-full bg-slate-300" style={{ width: "90%" }} />
            </div>
            <p className="text-[11px] text-slate-600">
              11 kept groups for clean OneHotEncoder vs. 100 sparse country
              columns avoided.
            </p>
          </div>
        </section>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Model Benchmark Bars (70/30 Split + 5-Fold CV)
            </h2>
            <p className="text-xs text-slate-600">
              Comparing relative fit, cross-validation stability, and inference
              speed
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-800">
            Pipeline: Mental_Health_Model.pkl
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {MODEL_SERIES.map((m) => (
            <div
              key={m.name}
              className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">
                  {m.name}
                </span>
                <span className="rounded-md bg-white px-2 py-0.5 text-xs font-bold tabular-nums text-slate-900 ring-1 ring-slate-200">
                  {m.fit}% fit
                </span>
              </div>

              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-[11px] text-slate-600">
                    <span>Fit (R2 / MAE / RMSE)</span>
                    <span>{m.fit}%</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-slate-900"
                      style={{ width: `${m.fit}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-slate-600">
                    <span>CV Stability</span>
                    <span>{m.stability}%</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${m.stability}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-slate-600">
                    <span>Speed</span>
                    <span>{m.speed}%</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-teal-600"
                      style={{ width: `${m.speed}%` }}
                    />
                  </div>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-slate-700">{m.note}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
