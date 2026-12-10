import { useState } from "react";
import {
  Activity,
  FileSpreadsheet,
  BarChart3,
  History,
  BookOpen,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
} from "lucide-react";
import logoImg from "@logo/Mind Pulse.jpg";

const NAV_ITEMS = [
  { id: "predictor", label: "Score Predictor", icon: Activity },
  { id: "batch", label: "Batch CSV", icon: FileSpreadsheet },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "history", label: "History", icon: History },
  { id: "methodology", label: "Model & Data", icon: BookOpen },
];

const shell = "border-r border-slate-200 bg-white text-slate-900";

function Logo({ text }) {
  return (
    <div className="flex items-center gap-3.5 overflow-hidden">
      <img
        src={logoImg}
        alt="MindPulse logo"
        className="h-10 w-10 shrink-0 rounded-xl object-cover ring-1 ring-slate-200"
      />
      {text && (
        <div className="min-w-0 space-y-0.5">
          <span className="block truncate text-base font-bold tracking-tight text-slate-900">
            MindPulse
          </span>
          <span className="block truncate text-xs font-medium text-slate-500">
            Wellness regression
          </span>
        </div>
      )}
    </div>
  );
}

function NavList({ expanded, activePage, onPick, historyCount }) {
  return (
    <nav
      className="flex-1 space-y-2 overflow-y-auto px-4 py-5"
      aria-label="Main navigation"
    >
      {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
        const active = activePage === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onPick(id)}
            aria-current={active ? "page" : undefined}
            title={!expanded ? label : undefined}
            className={`group relative flex w-full cursor-pointer items-center rounded-xl py-3 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/20 ${
              expanded ? "justify-between px-3.5" : "justify-center px-0"
            } ${
              active
                ? "bg-slate-900 font-semibold text-white"
                : "font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <span className="flex min-w-0 items-center gap-3.5">
              <Icon
                className={`h-[19px] w-[19px] shrink-0 transition-colors ${
                  active
                    ? "text-white"
                    : "text-slate-500 group-hover:text-slate-900"
                }`}
              />
              {expanded && <span className="truncate">{label}</span>}
            </span>

            {id === "history" && historyCount > 0 && expanded && (
              <span
                className={`rounded-md px-2 py-0.5 text-xs font-bold tabular-nums ${
                  active
                    ? "bg-white/15 text-white"
                    : "bg-slate-200/80 text-slate-800"
                }`}
              >
                {historyCount}
              </span>
            )}

            {id === "history" && historyCount > 0 && !expanded && (
              <span
                aria-hidden="true"
                className={`absolute top-2.5 right-2.5 h-2 w-2 rounded-full ${
                  active ? "bg-white" : "bg-slate-900"
                }`}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}

export default function Sidebar({
  activePage,
  setActivePage,
  mobileOpen,
  setMobileOpen,
  historyCount,
}) {
  const [pinnedOpen, setPinnedOpen] = useState(true);
  const [hovered, setHovered] = useState(false);
  const isExpanded = pinnedOpen || hovered;

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col ${shell} transition-transform duration-200 ease-out lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-slate-200 px-5">
          <Logo text />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="cursor-pointer rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <NavList
          expanded
          activePage={activePage}
          historyCount={historyCount}
          onPick={(id) => {
            setActivePage(id);
            setMobileOpen(false);
          }}
        />
      </aside>

      <aside
        onMouseEnter={() => !pinnedOpen && setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={`hidden h-screen shrink-0 flex-col ${shell} transition-[width] duration-200 ease-out lg:flex ${
          isExpanded ? "w-[272px]" : "w-[84px]"
        }`}
      >
        <div
          className={`flex h-[72px] shrink-0 items-center border-b border-slate-200 px-4 ${
            isExpanded ? "justify-between" : "justify-center"
          }`}
        >
          <Logo text={isExpanded} />
          {isExpanded && (
            <button
              type="button"
              onClick={() => {
                setPinnedOpen((p) => !p);
                setHovered(false);
              }}
              title={pinnedOpen ? "Collapse sidebar" : "Pin sidebar open"}
              aria-label={pinnedOpen ? "Collapse sidebar" : "Pin sidebar open"}
              className="cursor-pointer rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              {pinnedOpen ? (
                <PanelLeftClose className="h-4 w-4" />
              ) : (
                <PanelLeftOpen className="h-4 w-4 text-slate-900" />
              )}
            </button>
          )}
        </div>

        <NavList
          expanded={isExpanded}
          activePage={activePage}
          historyCount={historyCount}
          onPick={setActivePage}
        />
      </aside>
    </>
  );
}

export function MobileHeader({ onOpen, activePage }) {
  const title =
    NAV_ITEMS.find((i) => i.id === activePage)?.label || "MindPulse";
  return (
    <header className="flex h-16 shrink-0 items-center border-b border-slate-200 bg-white px-5 text-slate-900 lg:hidden">
      <button
        type="button"
        onClick={onOpen}
        className="cursor-pointer rounded-lg border border-slate-200 bg-white p-2 text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
        aria-label="Open menu"
      >
        <Menu className="h-4 w-4" />
      </button>
      <img
        src={logoImg}
        alt="MindPulse logo"
        className="ml-3.5 h-7 w-7 rounded-lg object-cover ring-1 ring-slate-200"
      />
      <span className="ml-2.5 text-sm font-bold tracking-tight text-slate-900">
        MindPulse
      </span>
      <span className="mx-2 text-slate-400">/</span>
      <span className="text-xs font-medium text-slate-600">{title}</span>
    </header>
  );
}
