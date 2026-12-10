import { useMemo, useState } from "react";

const ROWS_PER_PAGE = 10;

const DATA_CELL_CLASS = "text-cyan-900 font-semibold";
const HEADER_STRIP_CLASS =
  "bg-blue-50/80 text-blue-800 border-b border-blue-100";

export default function HistoryPage({
  history = [],
  onClear,
  onClearHistory,
  onRemoveItem,
  onLoadItem,
  onNavigate,
}) {
  const [tierFilter, setTierFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [busyId, setBusyId] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const [modalState, setModalState] = useState({
    mode: null,
    targetItem: null,
    step: "password",
    passwordInput: "",
    errorMessage: "",
    submitting: false,
  });

  const handleClearAllAction = onClearHistory || onClear;

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return history.filter((item) => {
      const tierValue = String(
        item.tier || item.risk_level || "",
      ).toLowerCase();

      const matchesTier =
        tierFilter === "ALL" || tierValue === tierFilter.toLowerCase();

      if (!matchesTier) return false;
      if (!q) return true;

      const platform = String(
        item.platform || item.customer_name || item.id || "",
      ).toLowerCase();

      const stress = String(item.stress || item.country || "").toLowerCase();

      return (
        platform.includes(q) || stress.includes(q) || tierValue.includes(q)
      );
    });
  }, [history, tierFilter, searchQuery]);

  const totalFiltered = filteredHistory.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / ROWS_PER_PAGE));

  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ROWS_PER_PAGE;

  const paginatedHistory = filteredHistory.slice(
    startIndex,
    startIndex + ROWS_PER_PAGE,
  );

  const showingFrom = totalFiltered === 0 ? 0 : startIndex + 1;

  const showingTo = Math.min(startIndex + ROWS_PER_PAGE, totalFiltered);

  const openProtectedModal = (mode, targetItem = null) => {
    setShowPassword(false);

    setModalState({
      mode,
      targetItem,
      step: "password",
      passwordInput: "",
      errorMessage: "",
      submitting: false,
    });
  };

  const closeModal = (force = false) => {
    if (modalState.submitting && !force) return;

    setShowPassword(false);

    setModalState({
      mode: null,
      targetItem: null,
      step: "password",
      passwordInput: "",
      errorMessage: "",
      submitting: false,
    });
  };

  const handlePasswordVerify = (e) => {
    e.preventDefault();

    if (!modalState.passwordInput.trim()) {
      setModalState((prev) => ({
        ...prev,
        errorMessage: "Admin password is required.",
      }));
      return;
    }

    setModalState((prev) => ({
      ...prev,
      step: "confirm",
      errorMessage: "",
    }));
  };
  const handleFinalConfirm = async () => {
    const { mode, targetItem } = modalState;

    setModalState((prev) => ({
      ...prev,
      submitting: true,
      errorMessage: "",
    }));

    try {
      if (mode === "clear-all") {
        await handleClearAllAction?.(modalState.passwordInput);
        setCurrentPage(1);
      } else if (mode === "remove-one" && targetItem) {
        setBusyId(targetItem.id);
        await onRemoveItem?.(targetItem, modalState.passwordInput);
      }

      closeModal(true);
    } catch (error) {
      setModalState((prev) => ({
        ...prev,
        submitting: false,
        errorMessage:
          error?.message || "Action could not be completed. Please try again.",
      }));
    } finally {
      setBusyId(null);
    }
  };

  const handleLoadClick = async (item) => {
    setBusyId(item.id);

    try {
      await onLoadItem?.(item);
      onNavigate?.("predictor", item);
    } finally {
      setBusyId(null);
    }
  };

  const handleExportCsv = () => {
    if (!filteredHistory.length) return;

    const headers = [
      "Time",
      "Platform",
      "Usage (h)",
      "Sleep (h)",
      "Stress",
      "Score",
      "Tier",
    ];

    const rows = filteredHistory.map((item) => {
      const scoreVal =
        typeof item.score === "number"
          ? item.score.toFixed(2)
          : (item.score ?? "");

      return [
        `"${item.timestamp || ""}"`,
        `"${item.platform || item.customer_name || item.id || ""}"`,
        `"${item.usage ?? ""}"`,
        `"${item.sleep ?? ""}"`,
        `"${item.stress || item.country || ""}"`,
        `"${scoreVal}"`,
        `"${item.tier || item.risk_level || ""}"`,
      ];
    });

    const csvContent = [
      headers.join(","),
      ...rows.map((r) => r.join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `wellbeing_history_${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    link.click();
    URL.revokeObjectURL(url);
  };

  const getTierBadge = (tier) => {
    if (tier === "Thriving" || tier === "Low") {
      return "bg-emerald-50 text-emerald-700 border border-emerald-200/80";
    }

    if (tier === "Moderate" || tier === "Medium") {
      return "bg-amber-50 text-amber-700 border border-amber-200/80";
    }

    return "bg-rose-50 text-rose-700 border border-rose-200/80";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Prediction History
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Audit log of recent single-student well-being predictions with
            search, tier filter, and export.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredHistory.length === 0}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            ↓ Export CSV
          </button>

          <button
            type="button"
            onClick={() => openProtectedModal("clear-all")}
            disabled={history.length === 0}
            className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-sm font-semibold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {["ALL", "Thriving", "Moderate", "At Risk"].map((tier) => {
              const active = tierFilter === tier;

              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => {
                    setTierFilter(tier);
                    setCurrentPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-emerald-700 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {tier === "ALL" ? "All" : tier}
                </button>
              );
            })}
          </div>

          <div className="w-full sm:w-64">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search platform or stress"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 transition"
            />
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-semibold text-slate-800">
              No prediction records found.
            </p>

            <p className="text-xs text-slate-500 mt-1">
              Run a prediction on the Score Predictor page to populate this log.
            </p>

            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate("predictor")}
                className="mt-4 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer"
              >
                + Score Predictor
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-xl border border-slate-100">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr
                    className={`text-xs font-bold tracking-wide ${HEADER_STRIP_CLASS}`}
                  >
                    <th className="py-3 px-4">Time</th>
                    <th className="py-3 px-4">Platform</th>
                    <th className="py-3 px-4">Usage</th>
                    <th className="py-3 px-4">Sleep</th>
                    <th className="py-3 px-4">Stress</th>
                    <th className="py-3 px-4">Score</th>
                    <th className="py-3 px-4">Tier</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 text-sm">
                  {paginatedHistory.map((item) => {
                    const isBusy = busyId === item.id;
                    const tierLabel =
                      item.tier || item.risk_level || "Moderate";

                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50/90 transition-colors"
                      >
                        <td className="py-3.5 px-4 text-xs whitespace-nowrap text-red-700 font-semibold">
                          {item.timestamp || "-"}
                        </td>

                        <td
                          className={`py-3.5 px-4 whitespace-nowrap ${DATA_CELL_CLASS}`}
                        >
                          {item.platform || item.customer_name || "-"}
                        </td>

                        <td
                          className={`py-3.5 px-4 whitespace-nowrap ${DATA_CELL_CLASS}`}
                        >
                          {item.usage !== undefined && item.usage !== null
                            ? `${item.usage}h`
                            : "-"}
                        </td>

                        <td
                          className={`py-3.5 px-4 whitespace-nowrap ${DATA_CELL_CLASS}`}
                        >
                          {item.sleep !== undefined && item.sleep !== null
                            ? `${item.sleep}h`
                            : "-"}
                        </td>

                        <td
                          className={`py-3.5 px-4 whitespace-nowrap ${DATA_CELL_CLASS}`}
                        >
                          {item.stress || item.country || "-"}
                        </td>

                        <td
                          className={`py-3.5 px-4 whitespace-nowrap ${DATA_CELL_CLASS}`}
                        >
                          {typeof item.score === "number"
                            ? item.score.toFixed(2)
                            : (item.score ?? "-")}
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${getTierBadge(
                              tierLabel,
                            )}`}
                          >
                            {tierLabel}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleLoadClick(item)}
                              className="text-xs font-bold text-emerald-700 hover:text-emerald-900 hover:underline transition cursor-pointer disabled:opacity-50"
                            >
                              {isBusy ? "Loading..." : "Load"}
                            </button>

                            <span className="text-slate-300">|</span>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                openProtectedModal("remove-one", item)
                              }
                              className="text-xs font-bold text-rose-600 hover:text-rose-800 hover:underline transition cursor-pointer disabled:opacity-50"
                            >
                              Remove
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="font-semibold text-slate-700">
                Showing {showingFrom} to {showingTo} of {totalFiltered} filtered
                rows
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 font-bold text-slate-800 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Prev
                </button>

                <span className="font-bold text-slate-900 px-1">
                  Page {safePage} / {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={safePage >= totalPages}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 font-bold text-slate-800 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {modalState.mode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 text-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            {modalState.step === "password" ? (
              <form onSubmit={handlePasswordVerify} className="space-y-4">
                <div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full">
                    Admin Verification Required
                  </span>

                  <h2 className="text-lg font-bold text-slate-900 mt-2">
                    {modalState.mode === "clear-all"
                      ? "Clear All Predictions"
                      : "Remove Prediction Record"}
                  </h2>

                  <p className="text-xs font-medium text-slate-600 mt-1">
                    {modalState.mode === "clear-all"
                      ? "Only an admin can clear the full history log. Enter the admin password to continue."
                      : `Only an admin can remove the "${
                          modalState.targetItem?.platform ||
                          modalState.targetItem?.customer_name ||
                          "this"
                        }" record. Enter the admin password to continue.`}
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="adminPassInput"
                    className="block text-xs font-bold text-slate-800 mb-1.5"
                  >
                    Admin Password
                  </label>

                  <div className="flex items-center rounded-xl border border-slate-300 bg-white overflow-hidden focus-within:border-slate-900">
                    <input
                      id="adminPassInput"
                      type={showPassword ? "text" : "password"}
                      autoFocus
                      value={modalState.passwordInput}
                      onChange={(e) =>
                        setModalState((prev) => ({
                          ...prev,
                          passwordInput: e.target.value,
                          errorMessage: "",
                        }))
                      }
                      placeholder="Enter admin password"
                      className="w-full px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 bg-white focus:outline-none"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="px-3 py-2.5 text-xs font-bold text-slate-700 hover:text-slate-950 hover:bg-slate-100 border-l border-slate-200 transition cursor-pointer shrink-0"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>

                  {modalState.errorMessage && (
                    <p className="mt-2 text-xs font-bold text-rose-700">
                      {modalState.errorMessage}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-800 transition cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white transition cursor-pointer"
                  >
                    Verify Password
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full">
                    Password Verified
                  </span>

                  <h2 className="text-lg font-bold text-slate-900 mt-2">
                    Are you sure?
                  </h2>

                  <p className="text-xs font-medium text-slate-700 mt-1 leading-relaxed">
                    {modalState.mode === "clear-all"
                      ? `This will permanently delete all ${history.length} prediction records from the log.`
                      : `This will permanently delete the ${
                          modalState.targetItem?.platform ||
                          modalState.targetItem?.customer_name ||
                          "selected"
                        } record (Score: ${
                          typeof modalState.targetItem?.score === "number"
                            ? modalState.targetItem.score.toFixed(2)
                            : (modalState.targetItem?.score ?? "-")
                        }).`}
                  </p>
                </div>

                {modalState.errorMessage && (
                  <p className="text-xs font-bold text-rose-700">
                    {modalState.errorMessage}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={modalState.submitting}
                    onClick={closeModal}
                    className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-800 transition cursor-pointer disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    disabled={modalState.submitting}
                    onClick={handleFinalConfirm}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-bold text-white transition cursor-pointer disabled:opacity-50"
                  >
                    {modalState.submitting
                      ? "Deleting..."
                      : modalState.mode === "clear-all"
                        ? "Yes, Clear All"
                        : "Yes, Delete"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
