'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  Moon,
  Play,
  Sun,
  WifiOff,
  X,
  AlertCircle,
  Info,
  AlertTriangle,
} from 'lucide-react';
import { NAV_GROUPS, NAV_ITEMS } from '@/lib/navigation';
import { useApp } from '@/components/providers/app-providers';
import { cn, formatDuration } from '@/lib/utils';
import { computeElapsedSeconds } from '@/lib/calculations';

const ESSENTIAL_HREFS = new Set([
  '/',
  '/today',
  '/workout',
  '/plan',
  '/exercises',
  '/nutrition',
  '/water',
  '/sleep',
  '/routine',
]);

function LiveSessionBanner() {
  const { state } = useApp();
  const pathname = usePathname();
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!state.activeSession) return;
    const tick = () => setElapsed(computeElapsedSeconds(state.activeSession!));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [state.activeSession]);

  if (!state.activeSession || pathname === '/workout') return null;

  return (
    <Link
      href="/workout"
      className="flex items-center justify-between gap-3 bg-[var(--accent-primary)] px-4 py-2.5 text-[var(--accent-primary-ink)] text-xs sm:text-sm font-semibold hover:opacity-95 transition"
    >
      <div className="flex items-center gap-2 min-w-0">
        <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-primary-ink)] animate-live-pulse shrink-0" />
        <span className="truncate uppercase tracking-wide">
          {state.activeSession.status === 'paused' ? 'Paused: ' : 'Live: '}
          {state.activeSession.title}
        </span>
      </div>
      <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
        <span>{formatDuration(elapsed)}</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-primary-ink)]/18 px-2.5 py-0.5 text-[11px] uppercase">
          <Play className="h-3 w-3 fill-current" /> Resume
        </span>
      </div>
    </Link>
  );
}

function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;
  return (
    <div
      aria-live="polite"
      className="fixed bottom-24 lg:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] no-print"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            'flex items-start gap-2.5 rounded-xl border px-4 py-3 shadow-lg bg-[var(--bg-card)] text-sm',
            t.type === 'success' && 'border-[#2F6F4E]/40',
            t.type === 'error' && 'border-[#8F1D2C]/40',
            t.type === 'warning' && 'border-[#A16207]/40',
            t.type === 'info' && 'border-[var(--accent-secondary)]'
          )}
        >
          {t.type === 'success' && <CheckCircle2 className="h-4 w-4 text-[#2F6F4E] shrink-0 mt-0.5" />}
          {t.type === 'error' && <AlertCircle className="h-4 w-4 text-[#8F1D2C] shrink-0 mt-0.5" />}
          {t.type === 'warning' && <AlertTriangle className="h-4 w-4 text-[#A16207] shrink-0 mt-0.5" />}
          {t.type === 'info' && <Info className="h-4 w-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />}
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-[var(--text-primary)]">{t.title}</p>
            {t.description && <p className="text-xs text-[var(--text-secondary)] mt-0.5">{t.description}</p>}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss notification"
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer p-1"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

const MOBILE_LABELS: Record<string, string> = {
  '/': 'Home',
  '/today': 'Today',
  '/workout': 'Workout',
  '/nutrition': 'Food',
  '/coach': 'Coach',
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state, isOnline, theme, setTheme, supabaseEnabled } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showMoreNav, setShowMoreNav] = useState(false);

  const mobilePrimary = NAV_ITEMS.filter((i) => i.mobilePrimary);
  const essentialItems = NAV_ITEMS.filter((i) => ESSENTIAL_HREFS.has(i.href));
  const extraItems = NAV_ITEMS.filter((i) => !ESSENTIAL_HREFS.has(i.href));
  const isOnExtraRoute = extraItems.some((i) => i.href === pathname);

  useEffect(() => {
    setMobileMenuOpen(false);
    if (isOnExtraRoute) setShowMoreNav(true);
  }, [pathname, isOnExtraRoute]);

  return (
    <div className="flex min-h-dvh w-full bg-[var(--bg-primary)]">
      {/* Calm, Simplified Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)] transition-all duration-200 sticky top-0 h-dvh no-print',
          collapsed ? 'w-[76px]' : 'w-[258px]'
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-3.5 h-16">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-display font-extrabold text-lg shadow-sm">
              SF
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="font-display text-lg font-extrabold uppercase leading-none tracking-wide text-[var(--text-primary)] whitespace-nowrap">
                  SIDDH FITNESS OS
                </p>
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--accent-primary)] mt-1 whitespace-nowrap">
                  BUILD. TRACK. EVOLVE.
                </p>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Clean Essential List + Collapsible More Tools */}
        <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-2">
          <ul className="space-y-1">
            {essentialItems.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-semibold transition-colors',
                      active
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] shadow-sm'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                    {!collapsed && item.href === '/workout' && state.activeSession && (
                      <span
                        className={cn(
                          'ml-auto h-2 w-2 rounded-full animate-live-pulse',
                          active ? 'bg-[var(--accent-primary-ink)]' : 'bg-[var(--accent-primary)]'
                        )}
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="pt-2 border-t border-[var(--border-subtle)]">
            {!collapsed && (
              <button
                type="button"
                onClick={() => setShowMoreNav((v) => !v)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
              >
                <span>More Tools ({extraItems.length})</span>
                <ChevronDown className={cn('h-4 w-4 transition-transform', showMoreNav && 'rotate-180')} />
              </button>
            )}
            {(showMoreNav || collapsed) && (
              <ul className="space-y-0.5 mt-1">
                {extraItems.map((item) => {
                  const active = pathname === item.href;
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        title={collapsed ? item.label : undefined}
                        className={cn(
                          'flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors',
                          active
                            ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] shadow-sm'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </nav>

        <div className="border-t border-[var(--border-subtle)] p-3 flex items-center justify-between gap-2">
          {!collapsed && (
            <div className="min-w-0 px-1">
              <p className="text-xs font-bold text-[var(--text-primary)] truncate">{state.profile.name}</p>
              <p className="text-[11px] text-[var(--text-secondary)] truncate">
                {supabaseEnabled ? 'Cloud Synced' : 'Saved on Device'}
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer mx-auto"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between h-15 px-4 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/95 backdrop-blur-md no-print">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-display font-extrabold text-base">
              SF
            </div>
            <div className="min-w-0">
              <p className="font-display text-base font-extrabold uppercase leading-none text-[var(--text-primary)] whitespace-nowrap">
                SIDDH FITNESS OS
              </p>
              <p className="text-[9px] font-bold tracking-[0.12em] text-[var(--accent-primary)] whitespace-nowrap mt-0.5">
                BUILD. TRACK. EVOLVE.
              </p>
            </div>
          </Link>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle theme"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-primary)] cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open all pages menu"
              className="flex h-10 px-3 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] text-xs font-bold cursor-pointer"
            >
              <Menu className="h-4 w-4" />
              <span>Menu</span>
            </button>
          </div>
        </header>

        {!isOnline && (
          <div className="flex items-center justify-center gap-2 bg-[var(--accent-secondary)]/35 border-b border-[var(--accent-secondary)] px-4 py-2 text-xs font-semibold text-[var(--accent-secondary-ink)] no-print">
            <WifiOff className="h-3.5 w-3.5" />
            Offline mode — workouts auto-save safely on your device.
          </div>
        )}

        <LiveSessionBanner />

        <main className="flex-1 w-full max-w-[1080px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 pb-28 lg:pb-14">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-card)]/96 backdrop-blur-md pb-safe shadow-[0_-6px_24px_-12px_rgba(43,17,21,0.16)] no-print"
      >
        <ul className="grid grid-cols-5 h-[68px] px-1">
          {mobilePrimary.slice(0, 5).map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <li key={item.href} className="flex items-center justify-center">
                <Link
                  href={item.href}
                  className={cn(
                    'flex flex-col items-center justify-center gap-1 w-full max-w-[74px] h-[54px] rounded-2xl text-[11px] font-bold transition-colors',
                    active
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  )}
                >
                  <div className="relative">
                    <Icon className="h-5 w-5" />
                    {item.href === '/workout' && state.activeSession && (
                      <span
                        className={cn(
                          'absolute -top-0.5 -right-1 h-2 w-2 rounded-full animate-live-pulse',
                          active ? 'bg-[var(--accent-primary-ink)]' : 'bg-[var(--accent-primary)]'
                        )}
                      />
                    )}
                  </div>
                  <span className="leading-none">{MOBILE_LABELS[item.href] || item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Mobile Full Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex no-print">
          <div className="fixed inset-0 bg-[#2B1115]/45 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative ml-auto flex h-full w-[85vw] max-w-xs flex-col bg-[var(--bg-primary)] border-l border-[var(--border-subtle)] shadow-2xl">
            <div className="flex items-center justify-between px-4 h-15 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
              <span className="font-display text-lg font-extrabold uppercase tracking-wide text-[var(--text-primary)]">
                All Pages (25)
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              {NAV_GROUPS.map((group) => (
                <div key={group}>
                  <p className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                    {group}
                  </p>
                  <ul className="space-y-1">
                    {NAV_ITEMS.filter((i) => i.group === group).map((item) => {
                      const active = pathname === item.href;
                      const Icon = item.icon;
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            className={cn(
                              'flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold',
                              active
                                ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                                : 'text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--border-subtle)]'
                            )}
                          >
                            <Icon className="h-4 w-4 shrink-0" />
                            <span>{item.label}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
}
