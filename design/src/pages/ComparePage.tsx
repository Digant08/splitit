import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Columns3, Layers, X } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { DashboardScreen } from '../components/screens/DashboardScreen';
import { GroupDetailScreen } from '../components/screens/GroupDetailScreen';
import { SettleUpScreen } from '../components/screens/SettleUpScreen';
import {
  type DesignDirection,
  type ResolvedTheme,
  type ScreenId,
  type ThemePreference,
} from '../data/mockData';

const DIRECTION_OPTIONS: Array<{ id: DesignDirection; label: string; subtitle: string }> =
  [
    { id: 'a', label: 'A · Midnight & Mint', subtitle: 'Chosen direction + light theme' },
    { id: 'b', label: 'B · Warm Paper & Coral', subtitle: 'Editorial ink ledger' },
    { id: 'c', label: 'C · Campus Khata', subtitle: 'Jamun & Haldi-Saffron' },
  ];

const SCREEN_OPTIONS: Array<{ id: ScreenId; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'group', label: 'Group Detail' },
  { id: 'settle', label: 'Settle Up' },
];

function getDefaultThemeForDirection(direction: DesignDirection): ThemePreference {
  return direction === 'a' ? 'dark' : 'light';
}

function parseInitialParams() {
  const params = new URLSearchParams(window.location.search);
  const rawDir = params.get('dir');
  const rawScreen = params.get('screen');
  const rawTheme = params.get('theme');
  const rawView = params.get('view');
  const standalone = params.get('standalone') === '1';

  const direction: DesignDirection =
    rawDir === 'a' || rawDir === 'b' || rawDir === 'c' ? rawDir : 'a';
  const screen: ScreenId =
    rawScreen === 'dashboard' || rawScreen === 'group' || rawScreen === 'settle'
      ? rawScreen
      : 'dashboard';
  const themePreference: ThemePreference =
    rawTheme === 'system' || rawTheme === 'light' || rawTheme === 'dark'
      ? rawTheme
      : getDefaultThemeForDirection(direction);
  const viewMode: 'single' | 'matrix' = rawView === 'matrix' ? 'matrix' : 'single';

  return { direction, screen, themePreference, viewMode, standalone };
}

function useSystemPrefersDark(): boolean {
  const [prefersDark, setPrefersDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => setPrefersDark(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  return prefersDark;
}

export function ComparePage() {
  const initial = parseInitialParams();
  const [direction, setDirection] = useState<DesignDirection>(initial.direction);
  const [screen, setScreen] = useState<ScreenId>(initial.screen);
  const [themePreference, setThemePreference] = useState<ThemePreference>(
    initial.themePreference
  );
  const [viewMode, setViewMode] = useState<'single' | 'matrix'>(initial.viewMode);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const systemPrefersDark = useSystemPrefersDark();

  const resolvedTheme: ResolvedTheme =
    themePreference === 'system'
      ? systemPrefersDark
        ? 'dark'
        : 'light'
      : themePreference;

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  function handleDirectionChange(nextDirection: DesignDirection) {
    setDirection(nextDirection);
    setThemePreference(getDefaultThemeForDirection(nextDirection));
  }

  function renderScreen(activeScreen: ScreenId, forceCompact = false) {
    if (activeScreen === 'dashboard') {
      return (
        <DashboardScreen
          onNavigate={setScreen}
          onAction={setToastMessage}
          forceCompact={forceCompact}
        />
      );
    }
    if (activeScreen === 'group') {
      return (
        <GroupDetailScreen
          onNavigate={setScreen}
          onAction={setToastMessage}
          forceCompact={forceCompact}
        />
      );
    }
    return (
      <SettleUpScreen
        onNavigate={setScreen}
        onAction={setToastMessage}
        forceCompact={forceCompact}
      />
    );
  }

  const toastNode = toastMessage && (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto sm:w-96 z-50 flex items-center justify-between gap-3 rounded-[14px] border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl"
    >
      <span>{toastMessage}</span>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => setToastMessage(null)}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );

  if (initial.standalone) {
    return (
      <>
        <AppShell
          direction={direction}
          resolvedTheme={resolvedTheme}
          themePreference={themePreference}
          onThemeChange={setThemePreference}
          activeScreen={screen}
          onScreenChange={setScreen}
          onQuickAction={setToastMessage}
        >
          {renderScreen(screen)}
        </AppShell>
        {toastNode}
      </>
    );
  }

  return (
    <div className="min-h-dvh bg-zinc-950 text-zinc-100">
      <div
        role="region"
        aria-label="Design comparison controls"
        className="sticky top-0 z-30 border-b border-zinc-800 bg-zinc-950/95 px-4 py-3 backdrop-blur-sm"
      >
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/dashboard"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Phase 0B Prototype</span>
            </Link>

            <span className="rounded-md bg-emerald-400/15 px-2.5 py-1 text-xs font-bold tracking-wide text-emerald-300">
              PHASE 0A · ARCHIVE
            </span>

            <div
              role="group"
              aria-label="Design direction"
              className="flex flex-wrap items-center gap-1"
            >
              {DIRECTION_OPTIONS.map((opt) => {
                const active = direction === opt.id && viewMode === 'single';
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setViewMode('single');
                      handleDirectionChange(opt.id);
                    }}
                    className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-white text-zinc-950'
                        : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white border border-zinc-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Screen selection"
              className="flex items-center gap-1 rounded-lg bg-zinc-900 p-1 border border-zinc-800"
            >
              {SCREEN_OPTIONS.map((item) => {
                const active = screen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setScreen(item.id)}
                    className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                      active ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-pressed={viewMode === 'matrix'}
              onClick={() =>
                setViewMode((prev) => (prev === 'single' ? 'matrix' : 'single'))
              }
              className={`hidden xl:inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'matrix'
                  ? 'border-emerald-400 bg-emerald-400/15 text-emerald-300'
                  : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              {viewMode === 'matrix' ? (
                <>
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Single View</span>
                </>
              ) : (
                <>
                  <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Compare 3-Up</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'single' ? (
        <AppShell
          direction={direction}
          resolvedTheme={resolvedTheme}
          themePreference={themePreference}
          onThemeChange={setThemePreference}
          activeScreen={screen}
          onScreenChange={setScreen}
          onQuickAction={setToastMessage}
        >
          {renderScreen(screen)}
        </AppShell>
      ) : (
        <div className="mx-auto max-w-[1440px] p-6">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            {DIRECTION_OPTIONS.map((opt) => {
              const cardTheme: ResolvedTheme = opt.id === 'a' ? 'dark' : 'light';
              return (
                <div
                  key={opt.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl"
                >
                  <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-2.5">
                    <div>
                      <p className="text-sm font-bold text-white">{opt.label}</p>
                      <p className="text-xs text-zinc-400">{opt.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setViewMode('single');
                        handleDirectionChange(opt.id);
                      }}
                      className="rounded-md bg-zinc-800 px-2.5 py-1 text-xs font-semibold text-zinc-200 hover:bg-zinc-700"
                    >
                      Inspect Full
                    </button>
                  </div>
                  <div className="max-h-[820px] overflow-y-auto">
                    <AppShell
                      direction={opt.id}
                      resolvedTheme={cardTheme}
                      themePreference={cardTheme}
                      onThemeChange={setThemePreference}
                      activeScreen={screen}
                      onScreenChange={setScreen}
                      forceCompact
                      onQuickAction={setToastMessage}
                    >
                      {renderScreen(screen, true)}
                    </AppShell>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {toastNode}
    </div>
  );
}
