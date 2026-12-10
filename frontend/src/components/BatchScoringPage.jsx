import { useEffect, useMemo, useRef, useState } from "react";

const REQUIRED_CSV_COLUMNS = [
  "Age",
  "Gender",
  "Country",
  "Academic_Level",
  "Most_Used_Platform",
  "Purpose_Of_Use",
  "Avg_Daily_Usage_Hours",
  "Daily_Unlocks",
  "Study_Hours",
  "Physical_Activity_Hours",
  "Sleep_Hours_Per_Night",
  "Stress_Level",
];

const COLUMN_DESCRIPTIONS = [
  {
    col: "Age",
    badge: "Required",
    format: "18 - 45 yrs",
    about: "Student age used as a demographic baseline feature.",
  },
  {
    col: "Gender",
    badge: "Required",
    format: "Female / Male",
    about: "Student gender category matching training labels.",
  },
  {
    col: "Country",
    badge: "Required",
    format: "India, USA, UK...",
    about: "Student country or region of residence.",
  },
  {
    col: "Academic_Level",
    badge: "Required",
    format: "High School / Undergraduate / Graduate",
    about: "Current academic stage influencing study load and routine.",
  },
  {
    col: "Most_Used_Platform",
    badge: "Required",
    format: "Instagram, YouTube, TikTok...",
    about: "Primary social media platform used by the student.",
  },
  {
    col: "Purpose_Of_Use",
    badge: "Required",
    format: "Education / Entertainment / Networking / News",
    about: "Main purpose for using social media platforms.",
  },
  {
    col: "Avg_Daily_Usage_Hours",
    badge: "Required",
    format: "0.0 - 16.0 h",
    about: "Average daily social media screen time in hours.",
  },
  {
    col: "Daily_Unlocks",
    badge: "Required",
    format: "0 - 400",
    about: "Approximate number of phone unlocks per day.",
  },
  {
    col: "Study_Hours",
    badge: "Required",
    format: "0.0 - 14.0 h",
    about: "Daily academic study hours outside class.",
  },
  {
    col: "Physical_Activity_Hours",
    badge: "Required",
    format: "0.0 - 6.0 h",
    about: "Daily exercise or physical activity hours.",
  },
  {
    col: "Sleep_Hours_Per_Night",
    badge: "Required",
    format: "0.0 - 12.0 h",
    about: "Average nightly sleep duration in hours.",
  },
  {
    col: "Stress_Level",
    badge: "Required",
    format: "Low / Medium / High / Very High",
    about: "Self-reported daily stress level.",
  },
];

const SAMPLE_CSV_CONTENT = [
  "Age,Gender,Country,Academic_Level,Most_Used_Platform,Purpose_Of_Use,Avg_Daily_Usage_Hours,Daily_Unlocks,Study_Hours,Physical_Activity_Hours,Sleep_Hours_Per_Night,Stress_Level",
  "21,Female,India,Undergraduate,LinkedIn,Education,2.4,92,4.2,2.2,7.8,Low",
  "19,Male,USA,Undergraduate,TikTok,Entertainment,7.2,230,1.5,0.6,5.0,Very High",
  "22,Female,UK,Graduate,Instagram,Networking,4.6,155,3.4,1.8,6.8,Medium",
  "20,Male,Canada,Undergraduate,YouTube,Education,3.5,120,3.8,1.9,7.2,Low",
  "18,Female,Australia,High School,Snapchat,Entertainment,6.1,198,2.0,1.0,5.5,High",
  "23,Male,Germany,Graduate,Twitter,News,3.1,110,4.0,1.7,7.5,Low",
  "20,Female,France,Undergraduate,WhatsApp,Networking,4.2,140,2.9,1.4,6.5,Medium",
  "22,Male,Turkey,Undergraduate,TikTok,Entertainment,6.8,215,1.8,0.8,5.2,High",
  "21,Female,Mexico,Undergraduate,Instagram,Entertainment,5.2,168,2.5,1.2,6.2,Medium",
  "19,Male,India,Undergraduate,YouTube,Education,2.9,98,4.6,2.4,8.0,Low",
  "24,Female,Japan,Graduate,LinkedIn,Education,2.1,85,4.8,2.0,8.1,Low",
  "18,Male,Brazil,High School,Instagram,Entertainment,6.9,225,1.6,0.7,5.1,Very High",
  "21,Female,South Korea,Undergraduate,YouTube,Networking,4.4,148,3.2,1.5,6.7,Medium",
  "20,Male,Spain,Undergraduate,Snapchat,Entertainment,5.9,190,2.2,1.1,5.7,High",
  "22,Female,Italy,Graduate,WhatsApp,Networking,3.8,130,3.6,1.8,7.1,Low",
  "19,Male,India,Undergraduate,TikTok,Entertainment,7.5,245,1.4,0.5,4.8,Very High",
  "23,Female,Netherlands,Graduate,LinkedIn,Education,2.6,95,4.4,2.1,7.7,Low",
  "20,Male,Sweden,Undergraduate,Twitter,News,4.1,138,3.1,1.6,6.6,Medium",
  "18,Female,UK,High School,Instagram,Entertainment,6.4,205,1.9,0.9,5.4,High",
  "21,Male,USA,Undergraduate,YouTube,Education,3.3,115,4.1,2.0,7.4,Low",
  "22,Female,Canada,Graduate,Facebook,Networking,4.8,160,2.8,1.3,6.4,Medium",
  "19,Male,Australia,Undergraduate,Snapchat,Entertainment,6.6,210,1.7,0.8,5.3,High",
  "24,Female,Germany,Graduate,YouTube,Education,2.5,90,4.5,2.3,7.9,Low",
  "20,Male,France,Undergraduate,Instagram,Entertainment,5.4,175,2.4,1.2,6.1,Medium",
  "21,Female,India,Undergraduate,WhatsApp,Education,3.0,105,4.3,2.1,7.6,Low",
  "18,Male,Mexico,High School,TikTok,Entertainment,7.1,235,1.5,0.6,4.9,Very High",
  "22,Female,Spain,Graduate,LinkedIn,Networking,3.7,125,3.7,1.9,7.0,Low",
  "20,Male,Italy,Undergraduate,YouTube,Entertainment,5.0,165,2.7,1.4,6.3,Medium",
  "19,Female,Turkey,Undergraduate,Instagram,Entertainment,6.2,200,2.1,1.0,5.6,High",
  "23,Male,India,Graduate,LinkedIn,Education,2.2,88,4.7,2.5,8.2,Low",
].join("\n");

const PAGE_SIZE = 10;

const DATA_CELL_CLASS = "text-cyan-900 font-semibold";
const ROW_ID_CELL_CLASS = "text-red-700 font-bold";
const HEADER_STRIP_CLASS =
  "bg-blue-50/80 text-blue-800 border-b border-blue-100";

const FEATURE_DETAILS = [
  {
    name: "Screen vs. Sleep Balance",
    formula: "Avg_Daily_Usage_Hours vs. Sleep_Hours_Per_Night",
    desc: "High daily screen time combined with fewer than 6 hours of sleep strongly reduces predicted well-being scores.",
  },
  {
    name: "Phone Checking Friction",
    formula: "Daily_Unlocks + Most_Used_Platform + Purpose_Of_Use",
    desc: "Frequent daily unlocks and entertainment-heavy scrolling reflect fragmented focus across study hours.",
  },
  {
    name: "Academic & Recovery Rhythm",
    formula: "Study_Hours + Physical_Activity_Hours",
    desc: "Balanced daily study blocks paired with regular physical activity support stronger Thriving scores (7.5+).",
  },
  {
    name: "Stress & Stage Context",
    formula: "Stress_Level + Academic_Level + Age",
    desc: "Self-reported stress tiers and academic stage calibrate baseline vulnerability to digital fatigue.",
  },
];

const SCORING_STAGES = [
  {
    title: "Validating CSV Schema",
    sub: "Checking required student routine columns and formats...",
  },
  {
    title: "Preparing Routine Features",
    sub: "Encoding platform, purpose, academic level, and stress tiers...",
  },
  {
    title: "Running Regression Scoring",
    sub: "Predicting student well-being scores (1.0 - 10.0) via FastAPI...",
  },
  {
    title: "Assigning Well-Being Tiers",
    sub: "Classifying rows into Thriving, Moderate, and At Risk...",
  },
];

function validateCsvHeader(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "").replace(/^\uFEFF/, "");
      const firstLine = text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .find((line) => line.length > 0);

      if (!firstLine) {
        resolve({ valid: false, reason: "The CSV file has no header row." });
        return;
      }

      const headers = firstLine
        .split(",")
        .map((col) => col.trim().toLowerCase());
      const missing = REQUIRED_CSV_COLUMNS.filter(
        (req) => !headers.includes(req.toLowerCase()),
      );

      if (missing.length > 0) {
        resolve({
          valid: false,
          reason: `Missing required columns: ${missing.join(", ")}`,
        });
        return;
      }

      resolve({ valid: true, reason: "" });
    };
    reader.onerror = () => {
      resolve({ valid: false, reason: "Could not read the selected file." });
    };
    reader.readAsText(file.slice(0, 8192));
  });
}

export default function BatchScoringPage({
  apiBase,
  batchData: externalBatchData,
  onUploadCsv,
  onClearBatch,
  loading: externalLoading = false,
}) {
  const fileInputRef = useRef(null);
  const [selectedFileName, setSelectedFileName] = useState("");
  const [localBatchData, setLocalBatchData] = useState(null);
  const [localLoading, setLocalLoading] = useState(false);
  const [fileError, setFileError] = useState("");
  const [tierFilter, setTierFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isDragging, setIsDragging] = useState(false);

  const [activePopup, setActivePopup] = useState(null);
  const [formatPopupReason, setFormatPopupReason] = useState("");
  const [exploreTab, setExploreTab] = useState("columns");

  const [stageIndex, setStageIndex] = useState(0);

  const batchData = externalBatchData ?? localBatchData;
  const loading = Boolean(externalLoading || localLoading);

  useEffect(() => {
    if (!loading) {
      return;
    }
    const timer = setInterval(() => {
      setStageIndex((prev) => (prev + 1) % SCORING_STAGES.length);
    }, 900);
    return () => {
      clearInterval(timer);
      setStageIndex(0);
    };
  }, [loading]);

  const activeStageIndex = loading ? stageIndex : 0;

  const openFormatPopup = (message, reasonText = "") => {
    setFileError(message);
    setFormatPopupReason(reasonText);
    setActivePopup("format-error");
  };

  const runUpload = async (file) => {
    if (typeof onUploadCsv === "function") {
      await onUploadCsv(file);
      return;
    }

    setLocalLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`${apiBase}/predict-batch`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Batch scoring failed.");
      }

      setLocalBatchData(data);
    } catch (err) {
      setFileError(err.message || "Error uploading CSV.");
    } finally {
      setLocalLoading(false);
    }
  };

  const processSelectedFile = async (file) => {
    if (!file) return;
    setSelectedFileName(file.name);

    if (!file.name.toLowerCase().endsWith(".csv")) {
      openFormatPopup(
        "Please upload in that mentioned format (.csv file).",
        `Selected file "${file.name}" is not a .csv file.`,
      );
      return;
    }

    if (file.size === 0) {
      openFormatPopup(
        "Please upload in that mentioned format (non-empty .csv).",
        "The selected CSV file is empty (0 bytes).",
      );
      return;
    }

    const check = await validateCsvHeader(file);
    if (!check.valid) {
      openFormatPopup("Please upload in that mentioned format.", check.reason);
      return;
    }

    setFileError("");
    setFormatPopupReason("");
    setTierFilter("ALL");
    setPage(1);
    await runUpload(file);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    await processSelectedFile(file);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    await processSelectedFile(file);
  };

  const handleChooseAnotherFile = () => {
    setSelectedFileName("");
    setFileError("");
    setFormatPopupReason("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  };

  const handleDeleteCsv = () => {
    setSelectedFileName("");
    setFileError("");
    setFormatPopupReason("");
    setTierFilter("ALL");
    setSearch("");
    setPage(1);
    setLocalBatchData(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    if (typeof onClearBatch === "function") {
      onClearBatch();
    } else if (typeof onUploadCsv === "function") {
      onUploadCsv(null);
    }
  };

  const handleDownloadSample = () => {
    const blob = new Blob([SAMPLE_CSV_CONTENT], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "sample_students_30_rows.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportResults = () => {
    if (!batchData?.results?.length) return;
    const headers = Object.keys(batchData.results[0]);
    const rows = batchData.results.map((r) =>
      headers.map((h) => JSON.stringify(r[h] ?? "")).join(","),
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "wellbeing_batch_predictions.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filteredRecords = useMemo(() => {
    if (!batchData?.results) return [];
    return batchData.results.filter((row) => {
      const matchesTier = tierFilter === "ALL" || row.tier === tierFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        String(row.row ?? "")
          .toLowerCase()
          .includes(q) ||
        String(row.Most_Used_Platform ?? "")
          .toLowerCase()
          .includes(q) ||
        String(row.Stress_Level ?? "")
          .toLowerCase()
          .includes(q);
      return matchesTier && matchesQuery;
    });
  }, [batchData, tierFilter, search]);

  const totalFiltered = filteredRecords.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedRows = filteredRecords.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );
  const showingFrom = totalFiltered === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(startIndex + PAGE_SIZE, totalFiltered);

  const canDeleteCsv = Boolean(selectedFileName || batchData) && !loading;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Batch Scoring
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Score multiple student records at once from a CSV file, filter
            well-being tiers, and export predictions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadSample}
            className="px-4 py-3 rounded-xl border border-slate-200 bg-red-100 hover:bg-slate-200 text-green-950 text-[14px] font-semibold transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
          >
            ↓ Download Sample CSV (30 Rows)
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-2xs space-y-4">
        <label
          htmlFor="batchCsvInput"
          className="block text-xs font-bold uppercase tracking-wider text-slate-800"
        >
          Upload Student Routine CSV (.csv)
        </label>

        <input
          ref={fileInputRef}
          id="batchCsvInput"
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          className="hidden"
        />

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`rounded-xl border-2 border-dashed p-4 transition-all duration-200 flex flex-wrap items-center justify-between gap-3 ${
            isDragging
              ? "border-emerald-500 bg-emerald-50/70 scale-[1.005]"
              : "border-slate-300 bg-slate-50/70 hover:border-slate-400"
          }`}
        >
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <button
              type="button"
              disabled={loading}
              onClick={handleChooseAnotherFile}
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-all duration-200 active:scale-95 cursor-pointer shrink-0 disabled:opacity-50"
            >
              {selectedFileName ? "Choose Another File" : "Choose File"}
            </button>

            <span className="text-sm font-medium text-slate-700 truncate">
              {selectedFileName || "No file chosen (or drag & drop .csv here)"}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {(selectedFileName || batchData) && !fileError && !loading && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                CSV Scored
              </span>
            )}

            {canDeleteCsv && (
              <button
                type="button"
                onClick={handleDeleteCsv}
                className="px-3.5 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-all duration-150 active:scale-95 cursor-pointer"
              >
                Delete CSV
              </button>
            )}
          </div>
        </div>

        {fileError && (
          <p className="text-xs font-bold text-rose-700">{fileError}</p>
        )}

        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-red-900">
          <div>
            <strong className="text-green-900">Required CSV Columns:</strong>{" "}
            {REQUIRED_CSV_COLUMNS.join(", ")}
          </div>
          <button
            type="button"
            onClick={() => {
              setExploreTab("columns");
              setActivePopup("explore-more");
            }}
            className="font-bold text-blue-900 hover:underline cursor-pointer shrink-0"
          >
            Explore More About Columns &amp; Features →
          </button>
        </div>
      </div>

      {batchData && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-2xs space-y-5 transition-all duration-300">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 transition-transform duration-200 hover:-translate-y-0.5">
              <div className="text-xs font-semibold text-slate-600">
                Records Scored
              </div>
              <div className="text-2xl font-bold text-slate-950 mt-1">
                {batchData.total_records}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200/70 transition-transform duration-200 hover:-translate-y-0.5">
              <div className="text-xs font-semibold text-emerald-800">
                Thriving (7.5+)
              </div>
              <div className="text-2xl font-bold text-emerald-900 mt-1">
                {batchData.thriving_count}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200/70 transition-transform duration-200 hover:-translate-y-0.5">
              <div className="text-xs font-semibold text-rose-800">
                At Risk (&lt;5.5)
              </div>
              <div className="text-2xl font-bold text-rose-900 mt-1">
                {batchData.at_risk_count}{" "}
                <span className="text-xs font-semibold text-rose-700">
                  ({batchData.at_risk_pct}%)
                </span>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200/70 transition-transform duration-200 hover:-translate-y-0.5">
              <div className="text-xs font-semibold text-amber-800">
                Average Score
              </div>
              <div className="text-2xl font-bold text-amber-900 mt-1">
                {batchData.average_score}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {["ALL", "Thriving", "Moderate", "At Risk"].map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => {
                    setTierFilter(tier);
                    setPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer ${
                    tierFilter === tier
                      ? "bg-emerald-700 text-white shadow-2xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {tier === "ALL" ? "All Tiers" : tier}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search row, platform, or stress..."
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 transition"
              />
              <button
                type="button"
                onClick={handleExportResults}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer"
              >
                Export CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-100">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr
                  className={`text-xs font-bold tracking-wide ${HEADER_STRIP_CLASS}`}
                >
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Platform</th>
                  <th className="py-3 px-4">Usage (h)</th>
                  <th className="py-3 px-4">Sleep (h)</th>
                  <th className="py-3 px-4">Stress</th>
                  <th className="py-3 px-4">Score</th>
                  <th className="py-3 px-4">Tier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className={`py-8 text-center text-xs ${DATA_CELL_CLASS}`}
                    >
                      No matching rows for the current filter.
                    </td>
                  </tr>
                ) : (
                  paginatedRows.map((row, idx) => (
                    <tr
                      key={`${row.row}-${idx}`}
                      className="hover:bg-slate-50/90 transition-colors"
                    >
                      <td
                        className={`py-3 px-4 whitespace-nowrap ${ROW_ID_CELL_CLASS}`}
                      >
                        {row.row}
                      </td>
                      <td
                        className={`py-3 px-4 whitespace-nowrap ${DATA_CELL_CLASS}`}
                      >
                        {row.Most_Used_Platform}
                      </td>
                      <td
                        className={`py-3 px-4 whitespace-nowrap ${DATA_CELL_CLASS}`}
                      >
                        {row.Avg_Daily_Usage_Hours}
                      </td>
                      <td
                        className={`py-3 px-4 whitespace-nowrap ${DATA_CELL_CLASS}`}
                      >
                        {row.Sleep_Hours_Per_Night}
                      </td>
                      <td
                        className={`py-3 px-4 whitespace-nowrap ${DATA_CELL_CLASS}`}
                      >
                        {row.Stress_Level}
                      </td>
                      <td
                        className={`py-3 px-4 whitespace-nowrap ${DATA_CELL_CLASS}`}
                      >
                        {Number(row.predicted_score).toFixed(2)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            row.tier === "Thriving"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80"
                              : row.tier === "Moderate"
                                ? "bg-amber-50 text-amber-700 border border-amber-200/80"
                                : "bg-rose-50 text-rose-700 border border-rose-200/80"
                          }`}
                        >
                          {row.tier}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-slate-700">
              Showing {showingFrom} to {showingTo} of {totalFiltered} filtered
              rows
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 font-bold text-slate-800 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Prev
              </button>
              <span className="font-bold text-slate-900 px-1">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 font-bold text-slate-800 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl p-7 text-center space-y-5">
            <div className="relative mx-auto w-20 h-20 flex items-center justify-center">
              <span className="absolute inset-0 rounded-full border-4 border-emerald-200/70 animate-ping" />
              <span className="absolute inset-1 rounded-full border-4 border-t-emerald-600 border-r-cyan-600 border-b-transparent border-l-transparent animate-spin" />
              <span className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-sm font-extrabold text-emerald-800">
                ML
              </span>
            </div>

            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-bounce" />
                Batch Scoring In Progress
              </span>
              <h3 className="text-lg font-bold text-slate-950 mt-2.5">
                {SCORING_STAGES[activeStageIndex].title}
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                {SCORING_STAGES[activeStageIndex].sub}
              </p>
            </div>

            <div className="grid grid-cols-4 gap-1.5 pt-1">
              {SCORING_STAGES.map((st, idx) => (
                <div
                  key={st.title}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx <= activeStageIndex
                      ? "bg-emerald-600 scale-x-100"
                      : "bg-slate-200"
                  }`}
                />
              ))}
            </div>

            {selectedFileName && (
              <div className="text-[11px] font-semibold text-slate-500 truncate">
                Processing:{" "}
                <span className="text-slate-800">{selectedFileName}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {activePopup === "format-error" && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4"
          onClick={() => setActivePopup(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 md:p-7 text-slate-900 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-rose-700 bg-rose-100 px-3 py-1 rounded-full">
                  Invalid CSV Format
                </span>
                <h2 className="text-xl font-bold text-slate-950 mt-2.5">
                  Please upload in that mentioned format
                </h2>
                {formatPopupReason && (
                  <p className="text-xs font-semibold text-rose-700 mt-1.5 leading-relaxed">
                    {formatPopupReason}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActivePopup(null)}
                className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200/90 p-4 space-y-2.5">
              <div className="text-xs font-bold text-slate-900">
                Required Column Names (12):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {REQUIRED_CSV_COLUMNS.map((col) => (
                  <span
                    key={col}
                    className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-cyan-900"
                  >
                    {col}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setExploreTab("columns");
                  setActivePopup("explore-more");
                }}
                className="px-4 py-2 rounded-xl border border-cyan-200 bg-cyan-50/80 hover:bg-cyan-100 text-cyan-900 text-xs font-bold transition cursor-pointer"
              >
                Explore More
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setActivePopup(null);
                    handleChooseAnotherFile();
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-900 transition cursor-pointer"
                >
                  Choose Another File
                </button>
                <button
                  type="button"
                  onClick={() => setActivePopup(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white transition cursor-pointer"
                >
                  Got It
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activePopup === "explore-more" && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
          onClick={() => setActivePopup(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-3xl bg-white border border-slate-200 shadow-2xl text-slate-900 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 md:px-8 pt-6 pb-4 bg-gradient-to-r from-cyan-50/90 via-blue-50/60 to-emerald-50/70 border-b border-slate-200/80">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-cyan-900 bg-white border border-cyan-200 px-3 py-0.5 rounded-full">
                    Batch Scoring Guide
                  </span>
                  <h2 className="text-xl font-bold text-slate-950 mt-2">
                    Understand CSV Schema &amp; Prediction Features
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Switch between tabs below to explore input columns, model
                    signals, and well-being tiers.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActivePopup(null)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
                >
                  ✕
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-4">
                {[
                  { id: "columns", label: "1. CSV Columns (12)" },
                  { id: "features", label: "2. Routine Signals (4)" },
                  { id: "tiers", label: "3. Well-Being Tiers & Sample" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setExploreTab(tab.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer ${
                      exploreTab === tab.id
                        ? "bg-slate-900 text-white shadow-2xs"
                        : "bg-white/90 text-slate-700 border border-slate-200/80 hover:bg-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6 md:p-8 overflow-y-auto flex-1">
              {exploreTab === "columns" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900">
                      Expected CSV Header Columns
                    </span>
                    <span className="text-slate-500">12 Required Columns</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {COLUMN_DESCRIPTIONS.map((item) => (
                      <div
                        key={item.col}
                        className="rounded-2xl border border-slate-200/90 bg-slate-50/50 p-3.5 hover:bg-white hover:border-cyan-300 transition"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-cyan-900">
                            {item.col}
                          </span>
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100/80 text-blue-900">
                            {item.format}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                          {item.about}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {exploreTab === "features" && (
                <div className="space-y-3.5">
                  <p className="text-xs text-slate-600">
                    Before scoring, the FastAPI backend evaluates how student
                    screen time, sleep, and daily habits interact:
                  </p>

                  {FEATURE_DETAILS.map((feat) => (
                    <div
                      key={feat.name}
                      className="rounded-2xl border border-slate-200/90 bg-slate-50/50 p-4 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-cyan-900">
                          {feat.name}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-800">
                          {feat.formula}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {feat.desc}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {exploreTab === "tiers" && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 p-4">
                      <div className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                        Thriving
                      </div>
                      <div className="text-2xl font-bold text-emerald-950 mt-1">
                        7.5 - 10.0
                      </div>
                      <p className="text-xs text-emerald-800/90 mt-1.5 leading-relaxed">
                        Balanced sleep, healthy study/activity rhythm, and
                        controlled daily screen usage.
                      </p>
                    </div>

                    <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-4">
                      <div className="text-xs font-bold uppercase tracking-wider text-amber-800">
                        Moderate
                      </div>
                      <div className="text-2xl font-bold text-amber-950 mt-1">
                        5.5 - 7.49
                      </div>
                      <p className="text-xs text-amber-800/90 mt-1.5 leading-relaxed">
                        Mixed routine signals where sleep or daily screen habits
                        can be improved.
                      </p>
                    </div>

                    <div className="rounded-2xl bg-rose-50/80 border border-rose-200 p-4">
                      <div className="text-xs font-bold uppercase tracking-wider text-rose-800">
                        At Risk
                      </div>
                      <div className="text-2xl font-bold text-rose-950 mt-1">
                        &lt; 5.5
                      </div>
                      <p className="text-xs text-rose-800/90 mt-1.5 leading-relaxed">
                        High screen usage, heavy unlocks, or low sleep and high
                        stress indicators.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        Ready-to-Test Sample Dataset
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Includes 30 student rows spanning Thriving, Moderate,
                        and At Risk profiles.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadSample}
                      className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition cursor-pointer"
                    >
                      ↓ Download Sample CSV
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 md:px-8 py-4 bg-slate-50 border-t border-slate-200/80 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                Model: Regression Pipeline (Scale 1.0 - 10.0)
              </span>
              <button
                type="button"
                onClick={() => setActivePopup(null)}
                className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
