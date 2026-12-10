import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Database,
  ShieldCheck,
  Cpu,
  Layers,
  BarChart3,
  Rocket,
  ChevronUp,
  ChevronDown,
  Lightbulb,
} from "lucide-react";

const DATASET = {
  students: "5,000",
  modelFeatures: 11,
  split: "70% train (3,500) / 30% test (1,500)",
};

const GROUPS = {
  target: { c: "#E11D48", name: "Target" },
  numeric: { c: "#4F46E5", name: "Numeric" },
  ordinal: { c: "#D97706", name: "Ordinal" },
  nominal: { c: "#0D9488", name: "Nominal" },
};

const STRESS = ["Low", "Medium", "High", "Very High"];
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
const LEVELS = ["High School", "Undergraduate", "Graduate"];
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

const SCALE = {
  pipelineBranch: "Plain_Numeric",
  transform: "StandardScaler()",
  why: "Centres at mean 0 and scales to unit variance so hours, unlocks and age contribute fairly without large ranges dominating.",
  tdemo: "scale",
};
const ONEHOT = {
  pipelineBranch: "Normal",
  transform: "OneHotEncoder(handle_unknown='ignore')",
  why: "Expands unordered categories into 0/1 columns without inventing a fake ranking, and safely ignores unseen labels in FastAPI.",
  tdemo: "onehot",
};

const COLS = [
  {
    id: "Mental_Health_Score",
    label: "Mental_Health_Score",
    short: "Mental Health Score",
    group: "target",
    role: "Continuous regression target",
    dtype: "float64",
    range: "~3.0 – 10.0",
    edaStat: "Histogram + KDE, heatmap target",
    insight:
      "Continuous well-being index. Drops step by step from Low to Very High stress, falls as daily social media hours climb, and rises with consistent sleep.",
    fix: "Kept as a continuous float for regression. In the app, predicted scores map to three tiers: Thriving (7.5+), Moderate (5.5–7.49) and At Risk (<5.5).",
    fixDemo: "tier",
    pipelineBranch: "Target (y)",
    transform: null,
    why: "Not transformed. The regression models predict the score directly on its natural 3.0 to 10.0 scale.",
  },
  {
    id: "Study_Hours",
    label: "Study_Hours",
    short: "Study Hours",
    group: "numeric",
    role: "Skewed numeric feature",
    dtype: "float64",
    range: "0.0 – 14.0 h/day",
    edaStat: "Skewness handled via log1p",
    insight:
      "Checked with .skew() across numeric features. Steady daily study blocks paired with enough sleep align with stronger mental health scores.",
    pipelineBranch: "Skewed_Pipeline",
    transform: "FunctionTransformer(np.log1p) → StandardScaler()",
    why: "Applies log(1 + x) first to compress long tails (helping Linear Regression), then standardizes the scale.",
    tdemo: "log",
  },
  {
    id: "Avg_Daily_Usage_Hours",
    label: "Avg_Daily_Usage_Hours",
    short: "Daily Social Media",
    group: "numeric",
    role: "Numeric feature",
    dtype: "float64",
    range: "0.0 – 16.0 h/day",
    edaStat: "Negative scatterplot trend",
    insight:
      "Scatterplot and heatmap confirm a clear negative relationship: heavier daily screen exposure drags down well-being, especially past 4–5 hours.",
    ...SCALE,
  },
  {
    id: "Daily_Unlocks",
    label: "Daily_Unlocks",
    short: "Daily Unlocks",
    group: "numeric",
    role: "Numeric feature",
    dtype: "int64",
    range: "0 – 400+ unlocks/day",
    edaStat: "Attention fragmentation signal",
    insight:
      "Measures habitual phone checking. High unlock counts reflect fragmented focus during study and recovery windows.",
    ...SCALE,
  },
  {
    id: "Physical_Activity_Hours",
    label: "Physical_Activity_Hours",
    short: "Physical Activity",
    group: "numeric",
    role: "Cleaned numeric feature",
    dtype: "float64",
    range: "Raw min -0.4 → clipped ≥ 0.0 h",
    edaStat: "Data-entry glitch fixed",
    insight:
      "df.describe() revealed an impossible minimum of -0.4 hours. Clipping at 0 fixes it while keeping every other value for that student.",
    fix: "Minimum value was -0.4 hours (physically impossible). Cleaned with df['Physical_Activity_Hours'].clip(lower=0) instead of dropping the row.",
    fixDemo: "clip",
    ...SCALE,
  },
  {
    id: "Sleep_Hours_Per_Night",
    label: "Sleep_Hours_Per_Night",
    short: "Sleep Hours",
    group: "numeric",
    role: "Numeric feature",
    dtype: "float64",
    range: "0.0 – 12.0 h/night",
    edaStat: "Strongest positive anchor",
    insight:
      "Scatterplot shows strong recovery as nightly sleep moves from under 5.5 hours toward 7–8.5 hours.",
    ...SCALE,
  },
  {
    id: "Age",
    label: "Age",
    short: "Age",
    group: "numeric",
    role: "Demographic numeric",
    dtype: "int64",
    range: "18 – 45 yrs",
    edaStat: "Baseline cohort demographic",
    insight:
      "Captures age differences across high school, undergraduate and graduate cohorts.",
    ...SCALE,
  },
  {
    id: "Stress_Level",
    label: "Stress_Level",
    short: "Stress Level",
    group: "ordinal",
    role: "Ordinal categorical",
    dtype: "object",
    range: "Low < Medium < High < Very High",
    edaStat: "Step-down boxplot median",
    insight:
      "Ordered boxplot across Low, Medium, High, Very High shows a steady drop in median score as stress rises.",
    pipelineBranch: "Ordinal",
    transform:
      "OrdinalEncoder(categories=[['Low', 'Medium', 'High', 'Very High']])",
    why: "Maps the natural severity order to 0, 1, 2, 3 so the model knows Very High > High > Medium > Low.",
    tdemo: "ordinal",
    options: STRESS,
  },
  {
    id: "Most_Used_Platform",
    label: "Most_Used_Platform",
    short: "Most Used Platform",
    group: "nominal",
    role: "Nominal categorical",
    dtype: "object",
    range: "Instagram, TikTok, YouTube…",
    edaStat: "Value counts and countplot",
    insight:
      "Countplot tracks platform popularity across 5,000 students and separates short-form entertainment apps from educational ones.",
    ...ONEHOT,
    options: PLATFORMS,
  },
  {
    id: "Purpose_Of_Use",
    label: "Purpose_Of_Use",
    short: "Purpose of Use",
    group: "nominal",
    role: "Nominal categorical",
    dtype: "object",
    range: "Education, Entertainment, Networking, News",
    edaStat: "Intent signal",
    insight:
      "Separates intentional educational or networking sessions from passive entertainment scrolling.",
    ...ONEHOT,
    options: PURPOSES,
  },
  {
    id: "Academic_Level",
    label: "Academic_Level",
    short: "Academic Level",
    group: "nominal",
    role: "Nominal categorical",
    dtype: "object",
    range: "High School, Undergraduate, Graduate",
    edaStat: "Study stage context",
    insight:
      "Accounts for differing workload and schedule structure across education levels.",
    ...ONEHOT,
    options: LEVELS,
  },
  {
    id: "Gender",
    label: "Gender",
    short: "Gender",
    group: "nominal",
    role: "Nominal categorical",
    dtype: "object",
    range: "Female, Male",
    edaStat: "Unordered binary category",
    insight:
      "One-hot encoded so neither category is treated as numerically larger.",
    ...ONEHOT,
    options: GENDERS,
  },
  {
    id: "Country",
    label: "Country → Grouped_country",
    short: "Country (Grouped)",
    group: "nominal",
    role: "High-cardinality → engineered nominal",
    dtype: "object",
    range: "111 raw → top 10 + Other",
    edaStat: "Cardinality reduced 90%",
    insight:
      "111 raw countries would explode into 110+ sparse columns. Keeping the top 10 and bucketing the rest into Other keeps regional signal without noise.",
    fix: "Top 10 most frequent countries kept as their own labels; the remaining 101 grouped into Other (11 categories).",
    fixDemo: "country",
    ...ONEHOT,
    options: COUNTRIES,
  },
];

const STAGES = [
  {
    name: "1. Explore (EDA)",
    q: "What did EDA reveal about this column?",
    icon: Database,
    tip: "Read the finding, then switch columns on the right to compare.",
  },
  {
    name: "2. Clean & Engineer",
    q: "Did it need fixing or grouping?",
    icon: ShieldCheck,
    tip: "Pick a column that needed cleaning or grouping and drag the slider.",
  },
  {
    name: "3. Transform",
    q: "How does ColumnTransformer prepare it?",
    icon: Layers,
    tip: "Change the input in the sandbox and watch what the model receives.",
  },
  {
    name: "4. Train & Tune",
    q: "How do the 3 models learn from it?",
    icon: BarChart3,
    tip: "Click each model to compare its fit, strengths and trade-off.",
  },
  {
    name: "5. Ship & Live",
    q: "How is the pipeline deployed in FastAPI?",
    icon: Rocket,
    tip: "The highlighted line in the request is the column you picked.",
  },
];

const EDA_HIGHLIGHTS = [
  {
    title: "Target distribution",
    badge: "3.0 to 10.0",
    detail:
      "Checked the score's shape with a histogram and KDE to confirm a smooth continuous target with no corrupt spikes.",
  },
  {
    title: "Correlation heatmap and stress boxplot",
    badge: "Low → Very High",
    detail:
      "Heatmap isolated sleep, screen time and unlocks as key drivers; ordered stress boxplots showed a drop at every tier.",
  },
  {
    title: "Usage and sleep scatterplots",
    badge: "5,000 rows, 0 nulls",
    detail:
      "Threshold drops for high usage and short sleep motivated Random Forest over plain Linear Regression.",
  },
  {
    title: "IQR outlier audit",
    badge: "Tree-resilient",
    detail:
      "Kept genuine heavy-usage and study tails intact while fixing the impossible -0.4 activity value.",
  },
];

const MODELS = [
  {
    name: "Linear Regression",
    tag: "Baseline",
    r2Pct: 82,
    r2Label: "Baseline R²",
    maeLabel: "Higher MAE / RMSE",
    cv: "Single fit on scaled + log1p features",
    strengths:
      "Fast, transparent baseline that tests whether log1p on Study_Hours and StandardScaler improve a straight-line fit.",
    limit:
      "Cannot capture interactions, such as low sleep and high social media compounding each other.",
  },
  {
    name: "Random Forest (default)",
    tag: "Non-linear ensemble",
    r2Pct: 91,
    r2Label: "Strong jump in R²",
    maeLabel: "Lower MAE / RMSE",
    cv: "100 trees, default depth, random_state=42",
    strengths:
      "Learns threshold splits and interactions across sleep, screen time, unlocks and stress automatically.",
    limit:
      "Unconstrained depth can memorize noise, opening a gap between training and testing R².",
  },
  {
    name: "Random Forest (tuned)",
    tag: "Deployed model",
    r2Pct: 94,
    r2Label: "Best generalization R²",
    maeLabel: "Lowest test MAE and RMSE",
    cv: "RandomizedSearchCV, n_iter=15, cv=5, scoring='r2'",
    strengths:
      "Tunes n_estimators [100, 200, 300], max_depth [5, 10, 15], min_samples_split [2, 5, 10] and min_samples_leaf [1, 2, 4] to tighten generalization.",
    limit:
      "Slightly heavier than Linear Regression, but packaged in one Pipeline for fast inference.",
  },
];

const SAMPLE = {
  Age: 20,
  Gender: "Female",
  Academic_Level: "Undergraduate",
  Country: "India",
  Avg_Daily_Usage_Hours: 5.2,
  Most_Used_Platform: "Instagram",
  Purpose_Of_Use: "Entertainment",
  Daily_Unlocks: 120,
  Sleep_Hours_Per_Night: 6.5,
  Study_Hours: 3.0,
  Physical_Activity_Hours: 0.5,
  Stress_Level: "Medium",
};

const Try = ({ title, children }) => (
  <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-sm font-bold text-slate-900">{title}</p>
      <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
        Interactive sandbox
      </span>
    </div>
    <div className="mt-3.5 space-y-3">{children}</div>
  </div>
);

const Slide = ({ min, max, step, value, onChange, label }) => (
  <div>
    <div className="flex justify-between text-xs font-medium text-slate-500">
      <span>{label}</span>
      <span>
        {min} – {max}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      aria-label={label}
      onChange={(e) => onChange(Number(e.target.value))}
      className="mt-1 w-full cursor-pointer accent-slate-900"
    />
  </div>
);

const Flow = ({ a, b, note, color }) => (
  <div>
    <div className="flex flex-wrap items-center gap-3 text-xl font-bold tabular-nums text-slate-900">
      <span className="rounded-lg bg-white px-2.5 py-1 ring-1 ring-slate-200">
        {a}
      </span>
      <ArrowRight className="h-5 w-5 text-slate-400" />
      <span
        className="rounded-lg px-2.5 py-1 text-white"
        style={{ background: color || "#0f172a" }}
      >
        {b}
      </span>
    </div>
    {note && <p className="mt-2 text-sm text-slate-700">{note}</p>}
  </div>
);

const Pill = ({ on, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={on}
    className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${on ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-800 hover:border-slate-900"}`}
  >
    {children}
  </button>
);

const tierOf = (x) =>
  x >= 7.5
    ? ["Thriving", "#0E9F5B"]
    : x >= 5.5
      ? ["Moderate", "#0284c7"]
      : ["At Risk", "#E11D48"];

function ClipDemo() {
  const [x, setX] = useState(-0.4);
  return (
    <Try title="Test .clip(lower=0) on Physical_Activity_Hours">
      <Slide
        min={-0.4}
        max={2}
        step={0.1}
        value={x}
        onChange={setX}
        label="Raw activity hours"
      />
      <Flow
        a={`${x.toFixed(1)}h`}
        b={`${Math.max(0, x).toFixed(1)}h`}
        color={x < 0 ? "#D97706" : "#0E9F5B"}
        note={
          x < 0
            ? "Negative value caught and clamped to 0.0h. The student's other columns stay intact."
            : "Valid value passes straight through unchanged."
        }
      />
    </Try>
  );
}

function LogDemo() {
  const [x, setX] = useState(8);
  return (
    <Try title="Test np.log1p(Study_Hours) skew compression">
      <Slide
        min={0}
        max={14}
        step={0.5}
        value={x}
        onChange={setX}
        label="Study hours"
      />
      <Flow
        a={`${x.toFixed(1)}h`}
        b={Math.log1p(x).toFixed(2)}
        note="Try 10h then 14h: big tails land close together before StandardScaler runs."
      />
    </Try>
  );
}

function ScaleDemo() {
  const [x, setX] = useState(7);
  const mu = 5,
    sd = 2;
  return (
    <Try title="Test StandardScaler: z = (x − μ) ÷ σ">
      <Slide
        min={0}
        max={12}
        step={0.5}
        value={x}
        onChange={setX}
        label="Raw value"
      />
      <Flow
        a={x.toFixed(1)}
        b={`z = ${((x - mu) / sd).toFixed(2)}`}
        note={`Example μ = ${mu}, σ = ${sd}. Real μ and σ are fitted on X_train only, then reused for X_test and API inputs.`}
      />
    </Try>
  );
}

function TierDemo() {
  const [x, setX] = useState(6.8);
  const [t, c] = tierOf(x);
  return (
    <Try title="Test score-to-tier mapping">
      <Slide
        min={3}
        max={10}
        step={0.1}
        value={x}
        onChange={setX}
        label="Predicted score"
      />
      <div
        className="relative h-2 rounded-full"
        style={{
          background:
            "linear-gradient(90deg,#E11D48 0 35.7%,#0284c7 35.7% 64.3%,#0E9F5B 64.3%)",
        }}
      >
        <span
          className="absolute -top-1 h-4 w-1 rounded bg-slate-900 transition-all"
          style={{ left: `${((x - 3) / 7) * 100}%` }}
        />
      </div>
      <Flow a={x.toFixed(1)} b={t} color={c} />
    </Try>
  );
}

function PickDemo({ options, mode }) {
  const [i, setI] = useState(0);
  return (
    <Try
      title={
        mode === "ordinal"
          ? "Test OrdinalEncoder mapping"
          : "Test OneHotEncoder binary vector"
      }
    >
      <div className="flex flex-wrap gap-1.5">
        {options.map((o, j) => (
          <Pill key={o} on={i === j} onClick={() => setI(j)}>
            {o}
          </Pill>
        ))}
      </div>
      {mode === "ordinal" ? (
        <Flow
          a={options[i]}
          b={`Encoded: ${i}`}
          note="Preserves exact stress rank (0 < 1 < 2 < 3) in a single numeric column."
        />
      ) : (
        <div>
          <div className="flex flex-wrap gap-1.5">
            {options.map((o, j) => (
              <div key={o} className="flex flex-col items-center gap-1">
                <span
                  className={`grid h-8 w-8 place-items-center rounded-lg text-xs font-bold ${i === j ? "bg-slate-900 text-white" : "bg-white text-slate-400 ring-1 ring-slate-200"}`}
                >
                  {i === j ? 1 : 0}
                </span>
                <span
                  className="max-w-[54px] truncate text-[10px] text-slate-600"
                  title={o}
                >
                  {o}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-600">
            Expands into {options.length} binary columns. Only{" "}
            <strong className="text-slate-900">{options[i]}</strong> lights up
            as 1.
          </p>
        </div>
      )}
    </Try>
  );
}

function CountryDemo() {
  const ex = [
    ["India", "India"],
    ["Germany", "Germany"],
    ["Fiji", "Other"],
    ["Peru", "Other"],
  ];
  const [i, setI] = useState(2);
  const other = ex[i][1] === "Other";
  return (
    <Try title="Test Top-10 Country bucketing (111 → 11)">
      <div className="flex flex-wrap gap-1.5">
        {ex.map(([l], j) => (
          <Pill key={l} on={i === j} onClick={() => setI(j)}>
            {l}
            {j < 2 ? " (Top 10)" : ""}
          </Pill>
        ))}
      </div>
      <Flow
        a={ex[i][0]}
        b={ex[i][1]}
        color={other ? "#D97706" : "#0D9488"}
        note={
          other
            ? "Rare country merges into 'Other', removing about 100 sparse one-hot columns."
            : "High-frequency country keeps its own category."
        }
      />
    </Try>
  );
}

const Fact = ({ k, v }) => (
  <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
    <dt className="text-xs font-semibold text-slate-500">{k}</dt>
    <dd className="mt-1 text-sm font-bold text-slate-900">{v}</dd>
  </div>
);

const Tile = ({ big, small, onClick, active }) => {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`rounded-2xl border p-4 text-left transition-colors ${active ? "border-slate-900 bg-white" : "border-slate-200/80 bg-slate-50/70"} ${onClick ? "cursor-pointer hover:border-slate-900" : ""}`}
    >
      <div className="text-2xl font-bold tabular-nums text-slate-900">
        {big}
      </div>
      <div className="mt-0.5 text-xs font-medium text-slate-600">
        {small}
        {onClick && " · open"}
      </div>
    </Tag>
  );
};

export default function ModelDataAnalyticsPage({
  history = [],
  batchData = null,
  onNavigate,
}) {
  const [stage, setStage] = useState(0);
  const [colId, setColId] = useState("Mental_Health_Score");
  const [model, setModel] = useState(2);
  const [seen, setSeen] = useState(() => new Set(["Mental_Health_Score:0"]));
  const [guide, setGuide] = useState(false);

  const col = COLS.find((c) => c.id === colId) || COLS[0];
  const g = GROUPS[col.group];
  const total = COLS.length * STAGES.length;
  const isY = col.group === "target";
  const topRef = useRef(null);
  const firstRun = useRef(true);

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    const el = topRef.current;
    if (el && el.getBoundingClientRect().top < 80)
      el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [stage, colId]);

  const selectStage = (nextStage) => {
    setStage(nextStage);
    setSeen((s) => new Set(s).add(`${colId}:${nextStage}`));
  };

  const selectCol = (nextColId) => {
    setColId(nextColId);
    setSeen((s) => new Set(s).add(`${nextColId}:${stage}`));
  };

  const go = (d) =>
    selectStage(Math.max(0, Math.min(STAGES.length - 1, stage + d)));
  const stepCol = (d) => {
    const i = COLS.findIndex((c) => c.id === colId);
    selectCol(COLS[(i + d + COLS.length) % COLS.length].id);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
      const m = {
        ArrowRight: () => go(1),
        ArrowLeft: () => go(-1),
        ArrowDown: () => stepCol(1),
        ArrowUp: () => stepCol(-1),
      };
      if (m[e.key]) {
        e.preventDefault();
        m[e.key]();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const live = useMemo(() => {
    const n = Array.isArray(history) ? history.length : 0;
    const avg = n
      ? (history.reduce((a, h) => a + (Number(h.score) || 0), 0) / n).toFixed(2)
      : null;
    return {
      n,
      avg,
      batchN: batchData?.total_records ?? 0,
      batchAvg: batchData?.average_score ?? null,
    };
  }, [history, batchData]);

  const FixDemo = { clip: ClipDemo, country: CountryDemo, tier: TierDemo }[
    col.fixDemo
  ];
  const journey = [
    col.edaStat,
    col.fix
      ? {
          clip: "Clipped at 0",
          country: "111 → 11 groups",
          tier: "Mapped to 3 tiers",
        }[col.fixDemo]
      : "Already clean",
    col.transform ? col.transform.split("(")[0] : "Raw target y",
    isY ? "Model output" : `1 of ${DATASET.modelFeatures} features`,
    isY ? "predicted_score" : "API request field",
  ];

  return (
    <div className="space-y-8 text-slate-900">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" /> Interactive ML
            Pipeline &amp; EDA Explorer
          </div>
          <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900">
            Model &amp; Data Journey
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Select any of the{" "}
            <strong className="text-slate-900">
              {COLS.length} dataset columns
            </strong>{" "}
            on the right and step through all{" "}
            <strong className="text-slate-900">5 pipeline stages</strong>, from
            raw EDA and cleaning to ColumnTransformer encoding, Random Forest
            tuning and FastAPI deployment.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold text-slate-800">
            5,000 Students
          </span>
          <span className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold text-slate-800">
            13 Cols → 11 Features
          </span>
          <span className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 font-semibold text-emerald-800">
            0 Nulls, 0 Duplicates
          </span>
          <button
            type="button"
            onClick={() => setGuide((v) => !v)}
            aria-pressed={guide}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 font-semibold transition-colors ${guide ? "border-amber-300 bg-amber-50 text-amber-900" : "border-slate-200 bg-white text-slate-800 hover:border-slate-900"}`}
          >
            <Lightbulb className="h-3.5 w-3.5" />{" "}
            {guide ? "Hide tips" : "Show tips"}
          </button>
        </div>
      </div>

      {guide && (
        <ol className="flex flex-col gap-2 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 text-sm text-slate-700 sm:flex-row sm:flex-wrap sm:gap-6">
          <li>
            <strong className="text-slate-900">1.</strong> Pick a column on the
            right
          </li>
          <li>
            <strong className="text-slate-900">2.</strong> Walk the 5 stages on
            the left
          </li>
          <li>
            <strong className="text-slate-900">3.</strong> Play with every
            sandbox in the middle
          </li>
          <li className="text-slate-500">Keys: ← → stages, ↑ ↓ columns</li>
        </ol>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:gap-8">
        <nav
          aria-label="Pipeline Stages"
          className="rounded-2xl border border-slate-200 bg-white p-5 xl:col-span-3"
        >
          <div className="xl:sticky xl:top-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Pipeline Journey
              </h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold tabular-nums text-slate-700">
                {stage + 1} / {STAGES.length}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              What happens to{" "}
              <strong className="text-slate-900">{col.short}</strong> at each
              stage.
            </p>

            <ol className="mt-5">
              {STAGES.map((s, i) => {
                const done = i < stage,
                  now = i === stage,
                  Icon = s.icon,
                  v = seen.has(`${colId}:${i}`),
                  last = i === STAGES.length - 1;
                return (
                  <li
                    key={s.name}
                    className={`relative pl-11 ${last ? "" : "pb-4"}`}
                  >
                    {!last && (
                      <span
                        className={`absolute left-[15px] top-9 bottom-1 w-0.5 rounded transition-colors duration-500 ${done ? "bg-slate-900" : "bg-slate-200"}`}
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => selectStage(i)}
                      aria-current={now ? "step" : undefined}
                      className="group w-full cursor-pointer text-left focus:outline-none"
                    >
                      <span
                        className={`absolute left-0 top-1 grid h-8 w-8 place-items-center rounded-full transition-all ${done ? "bg-slate-900 text-white" : now ? "bg-white text-slate-900 ring-[3px] ring-slate-900" : "bg-white text-slate-500 ring-1 ring-slate-300 group-hover:ring-slate-900"}`}
                      >
                        {done ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Icon className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <span
                        className={`block rounded-xl border px-3 py-2 transition-colors ${now ? "border-slate-900 bg-slate-900 text-white" : "border-transparent group-hover:border-slate-200 group-hover:bg-slate-50"}`}
                      >
                        <span className="flex items-center justify-between gap-2 text-sm font-semibold">
                          {s.name}
                          {v && !now && (
                            <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          )}
                        </span>
                        <span
                          className={`mt-0.5 block text-xs leading-snug ${now ? "text-slate-300" : "text-slate-500"}`}
                        >
                          {journey[i]}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="flex justify-between text-xs font-semibold text-slate-600">
                <span>Explored</span>
                <span className="tabular-nums">
                  {seen.size} / {total} views
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-slate-900 transition-all"
                  style={{ width: `${(seen.size / total) * 100}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] text-slate-500">
                Every column × stage you open counts as one view.
              </p>
            </div>
          </div>
        </nav>

        <section
          ref={topRef}
          className="scroll-mt-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 xl:col-span-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Stage {stage + 1} of {STAGES.length}: {STAGES[stage].name}
              </span>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                {STAGES[stage].q}
              </h2>
            </div>
            <div className="flex flex-col items-start sm:items-end">
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 font-mono text-xs font-bold text-slate-900">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: g.c }}
                />
                {col.label}
              </span>
              <span className="mt-1 text-[11px] font-medium text-slate-500">
                {col.edaStat}
              </span>
            </div>
          </div>

          {guide && (
            <p className="mt-4 flex gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />
              {STAGES[stage].tip}
            </p>
          )}

          <div className="mt-6 space-y-6">
            {stage === 0 && (
              <>
                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <Fact k="Column Role" v={col.role} />
                  <Fact k="Pandas Dtype" v={col.dtype} />
                  <Fact k="Observed Range" v={col.range} />
                </dl>
                <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Column Finding
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                    {col.insight}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Dataset-Wide EDA Highlights (click to open)
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {EDA_HIGHLIGHTS.map((it) => (
                      <details
                        key={it.title}
                        className="group rounded-2xl border border-slate-200/80 bg-white p-4 open:border-slate-900"
                      >
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            {it.title}
                          </span>
                          <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                            {it.badge}
                          </span>
                        </summary>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          {it.detail}
                        </p>
                      </details>
                    ))}
                  </div>
                </div>
              </>
            )}

            {stage === 1 && (
              <>
                {col.fix ? (
                  <>
                    <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
                        Action Taken on {col.short}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-900">
                        {col.fix}
                      </p>
                    </div>
                    {FixDemo && <FixDemo />}
                  </>
                ) : (
                  <div className="flex items-start gap-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-600 text-white">
                      <Check className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        Already Clean, No Row Drops Needed
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-700">
                        Across all {DATASET.students} records,{" "}
                        <code className="font-mono text-xs font-bold">
                          {col.id}
                        </code>{" "}
                        has 0 missing values and 0 duplicate rows, so it passes
                        directly into preprocessing.
                      </p>
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-3 gap-3">
                  <Tile big="0" small="Missing values" />
                  <Tile
                    big="≥ 0.0"
                    small="Activity clipped"
                    onClick={() => selectCol("Physical_Activity_Hours")}
                    active={colId === "Physical_Activity_Hours"}
                  />
                  <Tile
                    big="111 → 11"
                    small="Country groups"
                    onClick={() => selectCol("Country")}
                    active={colId === "Country"}
                  />
                </div>
              </>
            )}

            {stage === 2 && (
              <>
                <div className="rounded-2xl bg-slate-900 p-5 text-white">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    ColumnTransformer Branch: {col.pipelineBranch}
                  </span>
                  <code className="mt-1 block break-words font-mono text-sm font-semibold text-emerald-300">
                    {col.transform || "Target y (raw continuous float64)"}
                  </code>
                </div>
                <p className="text-sm leading-relaxed text-slate-800">
                  {col.why}
                </p>
                {col.tdemo === "log" && <LogDemo />}
                {col.tdemo === "scale" && <ScaleDemo />}
                {col.tdemo === "ordinal" && (
                  <PickDemo options={col.options} mode="ordinal" />
                )}
                {col.tdemo === "onehot" && (
                  <PickDemo options={col.options} mode="onehot" />
                )}
                {isY && <TierDemo />}
              </>
            )}

            {stage === 3 && (
              <>
                <p className="text-sm leading-relaxed text-slate-700">
                  {isY ? (
                    <>
                      All 11 preprocessed features feed three regressors trained
                      on{" "}
                      <strong className="text-slate-900">
                        {DATASET.split}
                      </strong>{" "}
                      to predict{" "}
                      <code className="font-mono text-xs font-bold">
                        Mental_Health_Score
                      </code>
                      .
                    </>
                  ) : (
                    <>
                      <strong className="text-slate-900">{col.short}</strong>{" "}
                      enters as part of the{" "}
                      <strong className="text-slate-900">
                        {DATASET.modelFeatures}-feature matrix
                      </strong>{" "}
                      (
                      <code className="font-mono text-xs">random_state=42</code>
                      ). Compare how each model uses it:
                    </>
                  )}
                </p>
                <div
                  role="tablist"
                  aria-label="Models"
                  className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
                >
                  {MODELS.map((m, i) => (
                    <button
                      key={m.name}
                      type="button"
                      role="tab"
                      aria-selected={model === i}
                      onClick={() => setModel(i)}
                      className={`cursor-pointer rounded-2xl border p-4 text-left transition-all ${model === i ? "border-slate-900 bg-slate-900 text-white shadow-sm" : "border-slate-200 bg-slate-50/70 text-slate-900 hover:border-slate-400 hover:bg-white"}`}
                    >
                      <span className="block text-sm font-bold">{m.name}</span>
                      <span
                        className={`mt-1 block text-xs font-semibold ${model === i ? "text-emerald-300" : "text-slate-500"}`}
                      >
                        {m.tag}
                      </span>
                      <span
                        className={`mt-3 block h-1.5 overflow-hidden rounded-full ${model === i ? "bg-white/20" : "bg-slate-200"}`}
                      >
                        <span
                          className={`block h-full rounded-full ${model === i ? "bg-emerald-300" : "bg-slate-400"}`}
                          style={{ width: `${m.r2Pct}%` }}
                        />
                      </span>
                    </button>
                  ))}
                </div>
                <div
                  role="tabpanel"
                  className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {MODELS[model].cv}
                    </span>
                    <span className="rounded-full bg-white px-3 py-0.5 text-xs font-bold text-slate-900 ring-1 ring-slate-200">
                      {MODELS[model].maeLabel}
                    </span>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span>Relative Explanatory Fit (R²)</span>
                      <span>{MODELS[model].r2Label}</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-slate-900 transition-all duration-500"
                        style={{ width: `${MODELS[model].r2Pct}%` }}
                      />
                    </div>
                  </div>
                  <p className="text-sm text-slate-800">
                    <strong className="text-slate-900">Why it works:</strong>{" "}
                    {MODELS[model].strengths}
                  </p>
                  <p className="text-sm text-slate-700">
                    <strong className="text-slate-900">Trade-off:</strong>{" "}
                    {MODELS[model].limit}
                  </p>
                </div>
              </>
            )}

            {stage === 4 && (
              <>
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Cpu className="h-4 w-4" />
                      <p className="text-sm font-bold">
                        End-to-End Serialized Pipeline
                      </p>
                    </div>
                    <code className="rounded-full bg-white px-3 py-1 font-mono text-xs font-bold ring-1 ring-slate-200">
                      Mental_Health_Model.pkl
                    </code>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700">
                    Saved with{" "}
                    <code className="font-mono text-xs font-semibold">
                      joblib.dump
                    </code>{" "}
                    so the ColumnTransformer and Random Forest travel together.
                    FastAPI calls <code>.predict()</code> on raw JSON or CSV
                    rows with zero training-serving skew.
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Example request (your column is highlighted)
                  </h3>
                  <pre className="mt-2 overflow-x-auto rounded-2xl bg-slate-900 p-4 font-mono text-[12.5px] leading-6 text-slate-300">
                    {"{\n"}
                    {Object.entries(SAMPLE).map(([k, v]) => (
                      <span
                        key={k}
                        className={`block rounded px-2 ${k === col.id ? "bg-emerald-400/20 font-bold text-emerald-300" : ""}`}
                      >
                        {" "}
                        "{k}": {JSON.stringify(v)},
                      </span>
                    ))}
                    {"}"}
                    {isY && (
                      <span className="mt-1 block rounded bg-emerald-400/20 px-2 font-bold text-emerald-300">
                        {'// response → { "predicted_score": 6.8 }'}
                      </span>
                    )}
                  </pre>
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Live Session Analytics
                  </h3>
                  <div className="mt-2.5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <Tile big={live.n} small="Single predictions" />
                    <Tile big={live.avg ?? "—"} small="Session avg score" />
                    <Tile big={live.batchN} small="Batch rows scored" />
                    <Tile big={live.batchAvg ?? "—"} small="Batch avg score" />
                  </div>
                </div>
                {onNavigate && (
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => onNavigate("predictor")}
                      className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
                    >
                      Test on Score Predictor
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate("batch")}
                      className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold hover:border-slate-900"
                    >
                      Score a Batch CSV
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={() => go(-1)}
              disabled={stage === 0}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" /> Previous
            </button>
            {stage < STAGES.length - 1 ? (
              <button
                type="button"
                onClick={() => go(1)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 active:scale-[0.98]"
              >
                Next: {STAGES[stage + 1].name.split(". ")[1]}{" "}
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const i = COLS.findIndex((c) => c.id === colId);
                  const nextColId = COLS[(i + 1) % COLS.length].id;
                  setStage(0);
                  setColId(nextColId);
                  setSeen((s) => new Set(s).add(`${nextColId}:0`));
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold hover:border-slate-900"
              >
                <RotateCcw className="h-4 w-4" /> Restart with Next Column
              </button>
            )}
          </div>
        </section>

        <aside className="rounded-2xl border border-slate-200 bg-white p-5 xl:col-span-3">
          <div className="xl:sticky xl:top-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Columns ({COLS.length})
              </h2>
              <span className="text-xs font-semibold text-slate-500">
                ↑ ↓ to switch
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              <span className="mr-1 inline-flex items-center align-middle text-emerald-600">
                <Check className="h-3 w-3" />
              </span>
              viewed at this stage
            </p>

            <div className="mt-4 space-y-4">
              {Object.entries(GROUPS).map(([key, gr]) => (
                <div key={key}>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: gr.c }}
                    />
                    {gr.name} ({COLS.filter((c) => c.group === key).length})
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {COLS.filter((c) => c.group === key).map((c) => {
                      const sel = c.id === colId;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          aria-pressed={sel}
                          onClick={() => selectCol(c.id)}
                          className={`inline-flex cursor-pointer items-center rounded-full border px-3 py-1.5 text-xs font-semibold transition-all active:scale-[0.97] ${sel ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-400 hover:bg-white"}`}
                        >
                          {c.short}
                          {seen.has(`${c.id}:${stage}`) && !sel && (
                            <Check className="ml-1 h-3 w-3 shrink-0 text-emerald-600" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => stepCol(-1)}
                className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-slate-300 py-2 text-xs font-semibold hover:border-slate-900"
              >
                <ChevronUp className="h-3.5 w-3.5" /> Prev
              </button>
              <button
                type="button"
                onClick={() => stepCol(1)}
                className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-slate-300 py-2 text-xs font-semibold hover:border-slate-900"
              >
                Next <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
