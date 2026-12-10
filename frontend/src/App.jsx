import { useEffect, useState } from "react";
import Sidebar, { MobileHeader } from "./components/Sidebar";
import GetStartedPage from "./components/GetStartedPage";
import PredictorPage from "./components/PredictorPage";
import BatchScoringPage from "./components/BatchScoringPage";
import AnalyticsPage from "./components/AnalyticsPage";
import HistoryPage from "./components/HistoryPage";
import MethodologyPage from "./components/MethodologyPage";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const STORAGE_KEY =
  import.meta.env.VITE_STORAGE_KEY || "mindpulse_prediction_history_v1";

const STARTED_KEY = import.meta.env.VITE_STARTED_KEY || "mindpulse_started_v1";

const PAGE_TO_PATH = {
  predictor: "/predict",
  batch: "/batch",
  analytics: "/analytics",
  history: "/history",
  methodology: "/model-data",
};

const PATH_TO_PAGE = {
  "/": "predictor",
  "/predict": "predictor",
  "/predictor": "predictor",
  "/batch": "batch",
  "/batch-scoring": "batch",
  "/analytics": "analytics",
  "/history": "history",
  "/model-data": "methodology",
  "/methodology": "methodology",
};

function getPageFromPathname(pathname) {
  const clean = (pathname || "/").replace(/\/+$/, "") || "/";
  return PATH_TO_PAGE[clean] || "predictor";
}

function Reveal({ children }) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setOn(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div
      className={`mx-auto w-full max-w-6xl transition-all duration-200 ease-out ${
        on ? "opacity-100" : "opacity-0"
      }`}
    >
      {children}
    </div>
  );
}

export default function App() {
  const [hasStarted, setHasStarted] = useState(() => {
    try {
      const path = (window.location.pathname || "/").replace(/\/+$/, "") || "/";
      const isDeepRoute = path !== "/" && path !== "/predict";
      return sessionStorage.getItem(STARTED_KEY) === "1" || isDeepRoute;
    } catch {
      return false;
    }
  });

  const [activePage, setActivePage] = useState(() =>
    getPageFromPathname(window.location.pathname),
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loadedRecord, setLoadedRecord] = useState(null);

  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const syncUrlToPage = (page, replace = false) => {
    const targetPath = PAGE_TO_PATH[page] || "/predict";
    if (window.location.pathname !== targetPath) {
      if (replace) {
        window.history.replaceState({ page }, "", targetPath);
      } else {
        window.history.pushState({ page }, "", targetPath);
      }
    }
  };

  const navigateToPage = (page, { replace = false } = {}) => {
    const validPage = PAGE_TO_PATH[page] ? page : "predictor";
    setActivePage(validPage);
    syncUrlToPage(validPage, replace);
  };

  useEffect(() => {
    if (hasStarted) {
      syncUrlToPage(activePage, true);
    }
  }, [hasStarted]);

  useEffect(() => {
    const onPopState = () => {
      setActivePage(getPageFromPathname(window.location.pathname));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const refreshHistory = async () => {
    try {
      const res = await fetch(`${API_BASE}/history`);

      if (!res.ok) return;

      const data = await res.json();

      if (Array.isArray(data.items)) {
        setHistory(data.items.slice(0, 50));
      }
    } catch {
      // Keep cached history if backend is temporarily unreachable.
    }
  };

  useEffect(() => {
    let active = true;

    fetch(`${API_BASE}/history`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.items)) {
          setHistory(data.items.slice(0, 50));
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors.
    }
  }, [history]);

  const handleGetStarted = () => {
    try {
      sessionStorage.setItem(STARTED_KEY, "1");
    } catch {
      // Ignore storage errors.
    }

    setHasStarted(true);
    navigateToPage("predictor");
  };

  const handleRecordPrediction = async (entry) => {
    if (entry) {
      setHistory((prev) => [entry, ...prev].slice(0, 50));
    }

    await refreshHistory();
  };

  const handleClearHistory = async (adminPassword) => {
    const res = await fetch(`${API_BASE}/history`, {
      method: "DELETE",
      headers: {
        "X-Admin-Key": adminPassword,
      },
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || "Failed to clear history.");
    }

    setHistory([]);

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const handleRemoveItem = async (item, adminPassword) => {
    const res = await fetch(
      `${API_BASE}/history/${encodeURIComponent(item.id)}`,
      {
        method: "DELETE",
        headers: {
          "X-Admin-Key": adminPassword,
        },
      },
    );

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || "Failed to delete record.");
    }

    setHistory((prev) => prev.filter((row) => row.id !== item.id));
  };

  const handleLoadItem = (item) => {
    setLoadedRecord(item);
    navigateToPage("predictor");
  };

  const handleNavigate = (page, item = null) => {
    if (item) {
      setLoadedRecord(item);
    }

    navigateToPage(page);
  };

  if (!hasStarted) {
    return <GetStartedPage onGetStarted={handleGetStarted} />;
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white text-slate-900">
      <Sidebar
        activePage={activePage}
        setActivePage={(page) => navigateToPage(page)}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        historyCount={history.length}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-white">
        <MobileHeader
          onOpen={() => setMobileOpen(true)}
          activePage={activePage}
        />

        <main className="flex-1 overflow-y-auto bg-white px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
          <Reveal key={activePage}>
            {activePage === "predictor" && (
              <PredictorPage
                apiBase={API_BASE}
                loadedRecord={loadedRecord}
                onRecordPrediction={handleRecordPrediction}
              />
            )}

            {activePage === "batch" && <BatchScoringPage apiBase={API_BASE} />}

            {activePage === "analytics" && (
              <AnalyticsPage history={history} onNavigate={handleNavigate} />
            )}

            {activePage === "history" && (
              <HistoryPage
                history={history}
                onClear={handleClearHistory}
                onClearHistory={handleClearHistory}
                onRemoveItem={handleRemoveItem}
                onLoadItem={handleLoadItem}
                onNavigate={handleNavigate}
              />
            )}

            {activePage === "methodology" && <MethodologyPage />}
          </Reveal>
        </main>
      </div>
    </div>
  );
}
