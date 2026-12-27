"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type SVGProps,
} from "react";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUp,
  ArrowUpDown,
  ArrowUpRight,
  Bell,
  Blocks,
  ChartArea,
  ChartNoAxesCombined,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Download,
  FileText,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShoppingBag,
  Table2,
  Users,
  UsersRound,
  X,
} from "lucide-react";
import {
  BlockButton,
  BlockDrawer,
  IconButton,
  InitialsAvatar,
  Kbd,
  blockRoot,
  focusRing,
  useAnnouncer,
  useAppBlockTheme,
  useBlockReducedMotion,
  useElementWidth,
  type AppBlockTheme,
} from "@/components/ui/app-dashboard-shell-utils/app-block-kit";
import { cn } from "@/lib/utils";

/* ----------------------------------------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------------------------------------- */

export type DashboardRange = "7d" | "30d" | "90d" | "12m";

export type OrderStatus = "paid" | "pending" | "refunded" | "failed";

export interface DashboardOrder {
  id: string;
  customer: string;
  email: string;
  status: OrderStatus;
  channel: string;
  date: string;
  amount: number;
}

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  badge?: string;
}

export interface DashboardNavGroup {
  label?: string;
  items: DashboardNavItem[];
}

export interface DashboardPoint {
  label: string;
  tick: string;
  current: number;
  previous: number;
}

export interface DashboardKpi {
  id: string;
  label: string;
  value: number;
  previous: number;
  format: "currency" | "number" | "percent";
  lowerIsBetter?: boolean;
  spark: number[];
}

export interface DashboardSeries {
  points: DashboardPoint[];
  kpis: DashboardKpi[];
  channels: { label: string; value: number }[];
}

export interface AppDashboardShellProps {
  workspace?: { name: string; plan: string };
  user?: { name: string; email: string };
  nav?: DashboardNavGroup[];
  defaultActive?: string;
  onNavigate?: (id: string) => void;
  orders?: DashboardOrder[];
  getSeries?: (range: DashboardRange) => DashboardSeries;
  defaultRange?: DashboardRange;
  onRangeChange?: (range: DashboardRange) => void;
  defaultCollapsed?: boolean;
  currency?: string;
  locale?: string;
  theme?: AppBlockTheme;
  disableAnimation?: boolean;
  className?: string;
}

/* ----------------------------------------------------------------------------------------------------------
 * Sample data
 * -------------------------------------------------------------------------------------------------------- */

export const DASHBOARD_NAV: DashboardNavGroup[] = [
  {
    items: [
      { id: "overview", label: "Overview", icon: LayoutDashboard },
      { id: "analytics", label: "Analytics", icon: ChartNoAxesCombined },
      { id: "orders", label: "Orders", icon: ShoppingBag, badge: "12" },
      { id: "customers", label: "Customers", icon: Users },
      { id: "products", label: "Products", icon: Package },
      { id: "reports", label: "Reports", icon: FileText },
    ],
  },
  {
    label: "Workspace",
    items: [
      { id: "team", label: "Team", icon: UsersRound },
      { id: "integrations", label: "Integrations", icon: Blocks, badge: "New" },
      { id: "settings", label: "Settings", icon: Settings },
    ],
  },
];

export const DASHBOARD_ORDERS: DashboardOrder[] = [
  { id: "HL-48213", customer: "Maren Okafor", email: "maren@fieldnote.studio", status: "paid", channel: "Direct", date: "2026-10-08", amount: 24800 },
  { id: "HL-48212", customer: "Tomás Reyes", email: "tomas@kilnworks.co", status: "pending", channel: "Partner", date: "2026-10-08", amount: 112000 },
  { id: "HL-48211", customer: "Ines Halvorsen", email: "ines@northpier.no", status: "paid", channel: "Organic", date: "2026-10-07", amount: 8900 },
  { id: "HL-48210", customer: "Dev Raman", email: "dev@quietloop.io", status: "refunded", channel: "Paid social", date: "2026-10-07", amount: 31250 },
  { id: "HL-48209", customer: "Aiko Brandt", email: "aiko@lumenhaus.de", status: "paid", channel: "Direct", date: "2026-10-06", amount: 243000 },
  { id: "HL-48208", customer: "Callum Ferris", email: "callum@saltmarsh.co.uk", status: "failed", channel: "Email", date: "2026-10-06", amount: 6400 },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RANGE_SHAPE: Record<
  DashboardRange,
  { count: number; seed: number; base: number; unit: "day" | "week" | "month" }
> = {
  "7d": { count: 7, seed: 7, base: 18400, unit: "day" },
  "30d": { count: 30, seed: 30, base: 17600, unit: "day" },
  "90d": { count: 13, seed: 90, base: 121000, unit: "week" },
  "12m": { count: 12, seed: 12, base: 486000, unit: "month" },
};

const ANCHOR = Date.UTC(2026, 9, 8);
const DAY = 86400000;

function utcLabel(ms: number) {
  const d = new Date(ms);
  return { day: d.getUTCDate(), month: MONTHS[d.getUTCMonth()], year: d.getUTCFullYear() };
}

export function sampleDashboardSeries(range: DashboardRange): DashboardSeries {
  const { count, seed, base, unit } = RANGE_SHAPE[range];
  const rand = mulberry32(seed);
  const points: DashboardPoint[] = [];
  let level = base * 0.86;
  let prevLevel = base * 0.8;
  for (let i = 0; i < count; i += 1) {
    const progress = i / Math.max(1, count - 1);
    const weekly = unit === "day" ? Math.sin(((i + 2) / 7) * Math.PI * 2) * 0.07 : 0;
    level = level * (1 + (rand() - 0.42) * 0.09) + base * 0.012;
    prevLevel = prevLevel * (1 + (rand() - 0.47) * 0.08) + base * 0.006;
    const current = Math.round(level * (1 + weekly) * (0.94 + progress * 0.12));
    const previous = Math.round(prevLevel * (1 + weekly * 0.8));
    let label: string;
    let tick: string;
    if (unit === "month") {
      const m = (9 - (count - 1 - i) + 24) % 12;
      const y = 2026 - (9 - (count - 1 - i) < 0 ? 1 : 0);
      label = `${MONTHS[m]} ${y}`;
      tick = MONTHS[m];
    } else {
      const step = unit === "week" ? 7 : 1;
      const d = utcLabel(ANCHOR - (count - 1 - i) * step * DAY);
      label = unit === "week" ? `Week of ${d.month} ${d.day}` : `${d.month} ${d.day}, ${d.year}`;
      tick = `${d.month} ${d.day}`;
    }
    points.push({ label, tick, current, previous });
  }

  const revenue = points.reduce((s, p) => s + p.current, 0);
  const revenuePrev = points.reduce((s, p) => s + p.previous, 0);
  const scale = revenue / 520000;
  const spark = (k: number, drift: number) => {
    const r = mulberry32(seed * 31 + k);
    let v = 50;
    return Array.from({ length: 14 }, () => (v = Math.max(8, v + (r() - 0.5 + drift) * 14)));
  };

  return {
    points,
    kpis: [
      { id: "revenue", label: "Net revenue", value: revenue, previous: revenuePrev, format: "currency", spark: points.slice(-14).map((p) => p.current) },
      { id: "customers", label: "Active customers", value: Math.round(2380 * Math.sqrt(scale)), previous: Math.round(2210 * Math.sqrt(scale)), format: "number", spark: spark(1, 0.12) },
      { id: "conversion", label: "Conversion", value: 3.84 + (seed % 5) * 0.07, previous: 3.62, format: "percent", spark: spark(2, 0.06) },
      { id: "churn", label: "Churn", value: 1.92 - (seed % 3) * 0.08, previous: 2.31, format: "percent", lowerIsBetter: true, spark: spark(3, -0.1) },
    ],
    channels: [
      { label: "Direct", value: Math.round(revenue * 0.34) },
      { label: "Organic search", value: Math.round(revenue * 0.27) },
      { label: "Partner", value: Math.round(revenue * 0.19) },
      { label: "Email", value: Math.round(revenue * 0.12) },
      { label: "Paid social", value: Math.round(revenue * 0.08) },
    ],
  };
}

function useFormatters(currency: string, locale: string) {
  return useMemo(() => {
    const money = new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 });
    const moneyCents = new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2 });
    const compact = new Intl.NumberFormat(locale, { style: "currency", currency, notation: "compact", maximumFractionDigits: 1 });
    const number = new Intl.NumberFormat(locale);
    return {
      kpi(value: number, format: DashboardKpi["format"]) {
        if (format === "currency") return money.format(value);
        if (format === "percent") return `${value.toFixed(2)}%`;
        return number.format(value);
      },
      money: (v: number) => money.format(v),
      cents: (v: number) => moneyCents.format(v / 100),
      compact: (v: number) => compact.format(v),
    };
  }, [currency, locale]);
}

function orderDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

const RANGES: { id: DashboardRange; label: string; long: string }[] = [
  { id: "7d", label: "7D", long: "Last 7 days" },
  { id: "30d", label: "30D", long: "Last 30 days" },
  { id: "90d", label: "90D", long: "Last 90 days" },
  { id: "12m", label: "12M", long: "Last 12 months" },
];

const DRAWER_BELOW = 768;

export function AppDashboardShell({
  workspace = { name: "Halcyon", plan: "Scale plan" },
  user = { name: "Rhea Castillo", email: "rhea@halcyon.app" },
  nav = DASHBOARD_NAV,
  defaultActive = "overview",
  onNavigate,
  orders = DASHBOARD_ORDERS,
  getSeries = sampleDashboardSeries,
  defaultRange = "30d",
  onRangeChange,
  defaultCollapsed = false,
  currency = "USD",
  locale = "en-US",
  theme = "auto",
  disableAnimation = false,
  className,
}: AppDashboardShellProps) {
  const { style } = useAppBlockTheme(theme);
  const rootRef = useRef<HTMLDivElement>(null);
  const width = useElementWidth(rootRef);
  const narrow = width > 0 && width < DRAWER_BELOW;

  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [active, setActive] = useState(defaultActive);
  const [range, setRange] = useState<DashboardRange>(defaultRange);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const { announce, region } = useAnnouncer();
  const fmt = useFormatters(currency, locale);

  const series = useMemo(() => getSeries(range), [getSeries, range]);
  const rangeLong = RANGES.find((r) => r.id === range)?.long ?? "";
  const activeLabel = nav.flatMap((g) => g.items).find((i) => i.id === active)?.label ?? "Overview";

  const navigate = (id: string) => {
    setActive(id);
    onNavigate?.(id);
    setDrawerOpen(false);
  };

  const changeRange = (next: DashboardRange) => {
    setRange(next);
    onRangeChange?.(next);
    announce(`Showing ${RANGES.find((r) => r.id === next)?.long.toLowerCase()}`);
  };

  const onRootKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target as HTMLElement;
    if (target.closest("input, textarea, select, [contenteditable=true]")) return;
    event.preventDefault();
    searchRef.current?.focus();
  };

  const sidebar = (mode: "rail" | "drawer") => (
    <SidebarContent
      mode={mode}
      collapsed={mode === "rail" && collapsed}
      workspace={workspace}
      user={user}
      nav={nav}
      active={active}
      onNavigate={navigate}
      onToggleCollapsed={() => setCollapsed((v) => !v)}
      onClose={() => setDrawerOpen(false)}
    />
  );

  return (
    <div ref={rootRef} className={cn(blockRoot, "h-full", className)} style={style} onKeyDown={onRootKeyDown}>
      {!narrow && (
        <aside
          aria-label="Primary"
          className={cn(
            "relative z-20 flex h-full shrink-0 flex-col border-r border-[color:var(--bjork-border)] bg-[var(--bjork-panel)] transition-[width] duration-[260ms] ease-[cubic-bezier(0.32,0.72,0,1)]",
            collapsed ? "w-[64px]" : "w-[244px]",
          )}
        >
          {sidebar("rail")}
        </aside>
      )}

      <div className="flex min-w-0 flex-1 flex-col" inert={narrow && drawerOpen}>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-[color:var(--bjork-border)] px-3 sm:px-5">
          {narrow && (
            <IconButton label="Open navigation" onClick={() => setDrawerOpen(true)} aria-expanded={drawerOpen}>
              <Menu />
            </IconButton>
          )}
          <nav aria-label="Breadcrumb" className="min-w-0">
            <ol className="flex min-w-0 items-center gap-1.5 text-[13px]">
              <li className="hidden truncate text-[color:var(--bjork-text-muted)] sm:block">{workspace.name}</li>
              <li aria-hidden="true" className="hidden text-[color:var(--bjork-text-faint)] sm:block">/</li>
              <li aria-current="page" className="truncate font-medium text-[color:var(--bjork-text)]">{activeLabel}</li>
            </ol>
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <label className="group relative hidden items-center md:flex">
              <span className="sr-only">Search orders</span>
              <Search aria-hidden="true" className="pointer-events-none absolute left-2.5 size-[15px] text-[color:var(--bjork-text-soft)]" />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape" && query) {
                    e.stopPropagation();
                    setQuery("");
                  }
                }}
                placeholder="Search orders"
                className="h-8 w-[220px] rounded-[9px] border border-[color:var(--bjork-border)] bg-[var(--bjork-field)] pl-8 pr-8 text-[13px] text-[color:var(--bjork-text)] shadow-[var(--bjork-shadow-soft)] outline-none placeholder:text-[color:var(--bjork-text-soft)] focus:w-[260px] focus-visible:border-[color:var(--bjork-accent)]"
              />
              <Kbd className="pointer-events-none absolute right-2 group-focus-within:opacity-0">/</Kbd>
            </label>
            <IconButton label="Notifications, 3 unread" className="relative">
              <Bell />
              <span aria-hidden="true" className="absolute right-2 top-2 size-1.5 rounded-full bg-[var(--bjork-accent)] ring-2 ring-[color:var(--bjork-bg)]" />
            </IconButton>
            <BlockButton variant="secondary" size="sm" className="hidden sm:inline-flex">
              <Download aria-hidden="true" />
              Export
            </BlockButton>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-4 px-3 pb-10 pt-5 sm:gap-5 sm:px-6 sm:pt-6">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
              <div className="min-w-0">
                <h1 className="font-bjork-display text-[24px] font-bold italic leading-none tracking-[-0.02em] sm:text-[28px]">{activeLabel}</h1>
                <p className="mt-2 text-[13px] text-[color:var(--bjork-text-muted)]">{rangeLong} · compared with the previous period</p>
              </div>
              <RangeControl value={range} onChange={changeRange} />
            </div>

            <section aria-label="Key metrics" className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-3">
              {series.kpis.map((kpi) => (
                <KpiCard key={kpi.id} kpi={kpi} format={fmt.kpi} />
              ))}
            </section>

            <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_300px]">
              <RevenueChart key={range} points={series.points} rangeLabel={rangeLong} money={fmt.money} compact={fmt.compact} animate={!disableAnimation} />
              <ChannelBreakdown channels={series.channels} money={fmt.compact} />
            </div>

            <OrdersTable orders={orders} query={query} onQueryChange={setQuery} cents={fmt.cents} announce={announce} />
          </div>
        </main>
      </div>

      {narrow && (
        <BlockDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} label="Navigation">
          {sidebar("drawer")}
        </BlockDrawer>
      )}
      {region}
    </div>
  );
}

function SidebarContent({
  mode, collapsed, workspace, user, nav, active, onNavigate, onToggleCollapsed, onClose,
}: {
  mode: "rail" | "drawer"; collapsed: boolean; workspace: { name: string; plan: string }; user: { name: string; email: string };
  nav: DashboardNavGroup[]; active: string; onNavigate: (id: string) => void; onToggleCollapsed: () => void; onClose: () => void;
}) {
  return (
    <>
      <div className={cn("flex h-14 shrink-0 items-center gap-2 border-b border-[color:var(--bjork-border)]", collapsed ? "justify-center px-2" : "px-3")}>
        <button type="button" className={cn("flex min-w-0 flex-1 items-center gap-2.5 rounded-[10px] p-1.5 text-left hover:bg-[var(--bjork-surface-hover)]", collapsed && "flex-none", focusRing)}>
          <span aria-hidden="true" className="relative grid size-8 shrink-0 place-items-center rounded-[9px] bg-[var(--blk-accent-fill)] text-[color:var(--blk-accent-fill-ink)] font-semibold">
            {workspace.name.charAt(0)}
          </span>
          {!collapsed && (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] font-semibold leading-tight">{workspace.name}</span>
                <span className="block truncate text-[11.5px] leading-tight text-[color:var(--bjork-text-muted)]">{workspace.plan}</span>
              </span>
              <ChevronsUpDown aria-hidden="true" className="size-3.5 shrink-0 text-[color:var(--bjork-text-soft)]" />
            </>
          )}
        </button>
        {mode === "drawer" && <IconButton label="Close navigation" size="sm" onClick={onClose}><X /></IconButton>}
      </div>
      <nav aria-label="Main" className={cn("hide-scrollbar flex-1 overflow-y-auto py-3", collapsed ? "px-2" : "px-2.5")}>
        {nav.map((group, gi) => (
          <div key={group.label ?? gi} className={cn(gi > 0 && "mt-5")}>
            {group.label && !collapsed && (
              <h2 className="mb-1.5 px-2.5 font-mono text-[10.5px] uppercase tracking-[0.1em] text-[color:var(--bjork-text-soft)]">{group.label}</h2>
            )}
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const isActive = item.id === active;
                const Icon = item.icon;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => { e.preventDefault(); onNavigate(item.id); }}
                      aria-current={isActive ? "page" : undefined}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        "group relative flex h-9 items-center gap-2.5 rounded-[9px] text-[13.5px] transition-colors",
                        collapsed ? "justify-center px-0" : "px-2.5",
                        isActive ? "bg-[var(--bjork-surface)] font-medium text-[color:var(--bjork-text)] shadow-[var(--bjork-shadow-soft),0_0_0_1px_var(--bjork-border)]" : "text-[color:var(--bjork-text-medium)] hover:bg-[var(--bjork-surface-hover)] hover:text-[color:var(--bjork-text)]",
                        focusRing,
                      )}
                    >
                      {isActive && <span aria-hidden="true" className="absolute -left-2.5 top-2 h-5 w-[3px] rounded-r-full bg-[var(--bjork-accent)]" />}
                      <Icon aria-hidden="true" className={cn("size-[17px] shrink-0", isActive ? "text-[color:var(--blk-accent-ink)]" : "text-[color:var(--bjork-text-muted)]")} />
                      {!collapsed && <span className="min-w-0 flex-1 truncate">{item.label}</span>}
                      {!collapsed && item.badge && (
                        <span className={cn("rounded-[6px] px-1.5 py-px font-mono text-[11px] tabular-nums", item.badge === "New" ? "bg-[var(--bjork-accent-soft)] text-[color:var(--blk-accent-ink)]" : "bg-[var(--bjork-surface-active)] text-[color:var(--bjork-text-muted)]")}>
                          {item.badge}
                        </span>
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className={cn("shrink-0 border-t border-[color:var(--bjork-border)] p-2.5", collapsed && "px-2")}>
        <div className={cn("flex items-center gap-1", collapsed && "flex-col")}>
          <button type="button" className={cn("flex min-w-0 items-center gap-2.5 rounded-[10px] p-1.5 text-left hover:bg-[var(--bjork-surface-hover)]", collapsed ? "flex-none" : "flex-1", focusRing)}>
            <InitialsAvatar name={user.name} size={28} />
            {!collapsed && (
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-medium leading-tight">{user.name}</span>
                <span className="block truncate text-[11.5px] leading-tight text-[color:var(--bjork-text-muted)]">{user.email}</span>
              </span>
            )}
          </button>
          {!collapsed && <IconButton label="Help and support" size="sm"><LifeBuoy /></IconButton>}
          {mode === "rail" && (
            <IconButton label={collapsed ? "Expand sidebar" : "Collapse sidebar"} size="sm" onClick={onToggleCollapsed} aria-expanded={!collapsed}>
              {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
            </IconButton>
          )}
        </div>
      </div>
    </>
  );
}

function RangeControl({ value, onChange }: { value: DashboardRange; onChange: (range: DashboardRange) => void }) {
  const index = RANGES.findIndex((r) => r.id === value);
  return (
    <div role="radiogroup" aria-label="Date range" className="relative inline-grid grid-cols-4 rounded-[11px] border border-[color:var(--bjork-border)] bg-[var(--bjork-field-inset)] p-[3px] shadow-[var(--bjork-shadow-inset)]">
      <span aria-hidden="true" className="absolute inset-y-[3px] left-[3px] w-[calc((100%-6px)/4)] rounded-[8px] bg-[var(--bjork-surface)] shadow-[var(--bjork-shadow-surface),0_0_0_1px_var(--bjork-border)] transition-transform duration-200" style={{ transform: `translateX(${index * 100}%)` }} />
      {RANGES.map((r) => (
        <button key={r.id} type="button" role="radio" aria-checked={r.id === value} onClick={() => onChange(r.id)} className={cn("relative z-10 h-7 min-w-[46px] cursor-pointer rounded-[8px] px-2.5 font-mono text-[11.5px] font-medium tabular-nums", r.id === value ? "text-[color:var(--bjork-text)]" : "text-[color:var(--bjork-text-muted)] hover:text-[color:var(--bjork-text)]", focusRing)}>
          {r.label}
        </button>
      ))}
    </div>
  );
}

function KpiCard({ kpi, format }: { kpi: DashboardKpi; format: (v: number, f: DashboardKpi["format"]) => string }) {
  const change = kpi.previous === 0 ? 0 : ((kpi.value - kpi.previous) / kpi.previous) * 100;
  const up = change >= 0;
  const good = kpi.lowerIsBetter ? !up : up;
  const Arrow = up ? ArrowUpRight : ArrowDownRight;
  return (
    <article className="relative flex min-w-0 flex-col rounded-[16px] border border-[color:var(--bjork-border)] bg-[var(--bjork-surface)] p-4 shadow-[var(--bjork-shadow-surface)]">
      <h3 className="text-[12.5px] font-medium text-[color:var(--bjork-text-muted)]">{kpi.label}</h3>
      <p className="mt-3 truncate text-[24px] font-semibold leading-none tracking-[-0.03em] tabular-nums">{format(kpi.value, kpi.format)}</p>
      <p className="mt-2.5 flex items-center gap-1.5 text-[12px]">
        <span className={cn("inline-flex items-center gap-0.5 rounded-[6px] px-1.5 py-[2px] font-mono text-[11px] font-medium tabular-nums", good ? "bg-[var(--blk-success-soft)] text-[color:var(--blk-success)]" : "bg-[var(--blk-error-soft)] text-[color:var(--blk-error)]")}>
          <Arrow aria-hidden="true" className="size-3" strokeWidth={2.25} />
          {up ? "+" : "−"}{Math.abs(change).toFixed(1)}%
        </span>
        <span className="text-[color:var(--bjork-text-soft)]">vs prior</span>
      </p>
    </article>
  );
}

function RevenueChart({ points, rangeLabel, money, compact, animate }: { points: DashboardPoint[]; rangeLabel: string; money: (v: number) => string; compact: (v: number) => string; animate: boolean }) {
  const [view, setView] = useState<"chart" | "table">("chart");
  const plotRef = useRef<HTMLDivElement>(null);
  const width = useElementWidth(plotRef);
  const reduce = useBlockReducedMotion();
  const [revealed, setRevealed] = useState(!animate);
  const titleId = useId();
  const gradId = useId();

  useEffect(() => {
    if (!animate || reduce) return;
    const id = window.requestAnimationFrame(() => setRevealed(true));
    return () => window.cancelAnimationFrame(id);
  }, [animate, reduce]);

  const total = points.reduce((s, p) => s + p.current, 0);
  const totalPrev = points.reduce((s, p) => s + p.previous, 0);
  const max = Math.max(...points.map((p) => Math.max(p.current, p.previous))) * 1.1;
  const w = Math.max(width, 240);
  const h = 220;
  const pad = { top: 16, right: 12, bottom: 26, left: 50 };
  const innerW = w - pad.left - pad.right;
  const innerH = h - pad.top - pad.bottom;
  const x = useCallback((i: number) => pad.left + (points.length === 1 ? innerW / 2 : (i / (points.length - 1)) * innerW), [innerW, pad.left, points.length]);
  const y = (v: number) => pad.top + innerH - (v / max) * innerH;
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${y(p.current).toFixed(1)}`).join(" ");
  const area = `${line} L ${x(points.length - 1)} ${pad.top + innerH} L ${x(0)} ${pad.top + innerH} Z`;
  const change = ((total - totalPrev) / totalPrev) * 100;

  return (
    <section aria-labelledby={titleId} className="flex min-w-0 flex-col rounded-[16px] border border-[color:var(--bjork-border)] bg-[var(--bjork-surface)] shadow-[var(--bjork-shadow-surface)]">
      <div className="flex flex-wrap items-start justify-between gap-3 px-4 pt-4">
        <div>
          <h2 id={titleId} className="text-[13.5px] font-semibold">Revenue</h2>
          <p className="mt-1 flex items-baseline gap-2 text-[12.5px] text-[color:var(--bjork-text-muted)]">
            <span className="text-[19px] font-semibold tabular-nums text-[color:var(--bjork-text)]">{money(total)}</span>
            <span className="tabular-nums">{change >= 0 ? "+" : "−"}{Math.abs(change).toFixed(1)}% vs prior</span>
          </p>
        </div>
        <div className="flex rounded-[9px] border border-[color:var(--bjork-border)] p-[2px]">
          <IconButton label="Chart view" size="sm" pressed={view === "chart"} onClick={() => setView("chart")} className="size-6 rounded-[7px] aria-pressed:bg-[var(--bjork-surface-active)]"><ChartArea /></IconButton>
          <IconButton label="Table view" size="sm" pressed={view === "table"} onClick={() => setView("table")} className="size-6 rounded-[7px] aria-pressed:bg-[var(--bjork-surface-active)]"><Table2 /></IconButton>
        </div>
      </div>
      {view === "chart" ? (
        <div ref={plotRef} className="mx-1 mb-2 mt-2" style={{ height: h }}>
          {width > 0 && (
            <svg width={w} height={h} className="block overflow-visible" style={{ opacity: revealed || reduce ? 1 : 0, transition: "opacity 400ms ease" }}>
              <defs>
                <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="var(--bjork-accent)" stopOpacity="0.22" />
                  <stop offset="1" stopColor="var(--bjork-accent)" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[0, 0.5, 1].map((t) => (
                <g key={t}>
                  <line x1={pad.left} x2={w - pad.right} y1={y(max * t)} y2={y(max * t)} stroke="var(--bjork-border)" strokeDasharray={t === 0 ? undefined : "2 4"} />
                  <text x={pad.left - 8} y={y(max * t)} dy="0.32em" textAnchor="end" className="fill-[color:var(--bjork-text-soft)] font-mono text-[10.5px]">{compact(max * t)}</text>
                </g>
              ))}
              <path d={area} fill={`url(#${gradId})`} />
              <path d={line} fill="none" stroke="var(--bjork-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      ) : (
        <div className="mx-2 mb-2 mt-2 max-h-[220px] overflow-auto">
          <table className="w-full text-[12.5px]">
            <caption className="sr-only">Revenue, {rangeLabel.toLowerCase()}</caption>
            <thead><tr className="text-left text-[11px] uppercase tracking-[0.06em] text-[color:var(--bjork-text-soft)]"><th className="px-3 py-2">Period</th><th className="px-3 py-2 text-right">Current</th><th className="px-3 py-2 text-right">Prior</th></tr></thead>
            <tbody>
              {points.map((p) => (
                <tr key={p.label} className="border-t border-[color:var(--bjork-border)]">
                  <td className="px-3 py-1.5 text-[color:var(--bjork-text-medium)]">{p.label}</td>
                  <td className="px-3 py-1.5 text-right font-mono tabular-nums">{money(p.current)}</td>
                  <td className="px-3 py-1.5 text-right font-mono tabular-nums text-[color:var(--bjork-text-muted)]">{money(p.previous)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function ChannelBreakdown({ channels, money }: { channels: { label: string; value: number }[]; money: (v: number) => string }) {
  const total = channels.reduce((s, c) => s + c.value, 0);
  const max = Math.max(...channels.map((c) => c.value));
  return (
    <section className="flex min-w-0 flex-col rounded-[16px] border border-[color:var(--bjork-border)] bg-[var(--bjork-surface)] p-4 shadow-[var(--bjork-shadow-surface)]">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[13.5px] font-semibold">Revenue by channel</h2>
        <span className="font-mono text-[11.5px] tabular-nums text-[color:var(--bjork-text-muted)]">{money(total)}</span>
      </div>
      <ul className="mt-4 flex flex-1 flex-col justify-between gap-3">
        {channels.map((c, i) => (
          <li key={c.label}>
            <div className="flex items-baseline justify-between text-[12.5px]">
              <span className="truncate text-[color:var(--bjork-text-medium)]">{c.label}</span>
              <span className="font-mono text-[11.5px] tabular-nums">{money(c.value)}</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--bjork-surface-active)]">
              <div className="h-full rounded-full" style={{ width: `${(c.value / max) * 100}%`, background: "var(--bjork-accent)", opacity: 1 - i * 0.14 }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

const STATUS: Record<OrderStatus, { label: string; ink: string; soft: string }> = {
  paid: { label: "Paid", ink: "var(--blk-success)", soft: "var(--blk-success-soft)" },
  pending: { label: "Pending", ink: "var(--blk-warning)", soft: "var(--blk-warning-soft)" },
  refunded: { label: "Refunded", ink: "var(--bjork-text-muted)", soft: "var(--bjork-surface-active)" },
  failed: { label: "Failed", ink: "var(--blk-error)", soft: "var(--blk-error-soft)" },
};

function OrdersTable({ orders, query, onQueryChange, cents, announce }: { orders: DashboardOrder[]; query: string; onQueryChange: (q: string) => void; cents: (v: number) => string; announce: (m: string) => void }) {
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [sort, setSort] = useState<{ key: "id" | "customer" | "date" | "amount"; dir: "asc" | "desc" }>({ key: "date", dir: "desc" });
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 6;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = orders.filter((o) => (filter === "all" || o.status === filter) && (!q || o.customer.toLowerCase().includes(q) || o.id.toLowerCase().includes(q) || o.email.toLowerCase().includes(q)));
    const dir = sort.dir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const av = a[sort.key]; const bv = b[sort.key];
      return typeof av === "number" && typeof bv === "number" ? (av - bv) * dir : String(av).localeCompare(String(bv)) * dir;
    });
  }, [orders, filter, query, sort]);

  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const visible = rows.slice(current * PAGE_SIZE, current * PAGE_SIZE + PAGE_SIZE);

  const toggleSort = (key: "id" | "customer" | "date" | "amount") => {
    const next = { key, dir: sort.key === key && sort.dir === "desc" ? ("asc" as const) : ("desc" as const) };
    setSort(next);
    announce(`Sorted by ${key}, ${next.dir}`);
  };

  return (
    <section className="min-w-0 rounded-[16px] border border-[color:var(--bjork-border)] bg-[var(--bjork-surface)] shadow-[var(--bjork-shadow-surface)]">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 pb-3 pt-4">
        <div className="flex items-baseline gap-2">
          <h2 className="text-[13.5px] font-semibold">Recent orders</h2>
          <span className="font-mono text-[11.5px] tabular-nums text-[color:var(--bjork-text-soft)]">{rows.length}</span>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {(["all", "paid", "pending", "refunded", "failed"] as const).map((s) => (
            <button key={s} type="button" aria-pressed={filter === s} onClick={() => { setFilter(s); setPage(0); }} className={cn("inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-[12px]", filter === s ? "border-[color:var(--bjork-border-strong)] bg-[var(--bjork-surface-active)] text-[color:var(--bjork-text)]" : "border-transparent text-[color:var(--bjork-text-muted)] hover:bg-[var(--bjork-surface-hover)]", focusRing)}>
              {s === "all" ? "All" : STATUS[s].label}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr className="border-y border-[color:var(--bjork-border)] bg-[var(--bjork-panel)] text-left text-[11px] uppercase tracking-[0.06em] text-[color:var(--bjork-text-soft)]">
              <th className="px-3 py-2"><button type="button" onClick={() => toggleSort("id")} className="inline-flex cursor-pointer items-center gap-1">Order {sort.key === "id" ? (sort.dir === "asc" ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />) : <ArrowUpDown className="size-3 opacity-50" />}</button></th>
              <th className="px-3 py-2"><button type="button" onClick={() => toggleSort("customer")} className="inline-flex cursor-pointer items-center gap-1">Customer</button></th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Date</th>
              <th className="px-3 py-2 text-right"><button type="button" onClick={() => toggleSort("amount")} className="inline-flex cursor-pointer items-center gap-1">Amount</button></th>
            </tr>
          </thead>
          <tbody>
            {visible.map((o) => (
              <tr key={o.id} className="border-b border-[color:var(--bjork-border)] last:border-b-0 hover:bg-[var(--bjork-surface-hover)]">
                <td className="px-3 py-2.5 font-mono text-[12px] text-[color:var(--bjork-text-muted)]">{o.id}</td>
                <td className="px-3 py-2.5 font-medium">{o.customer}</td>
                <td className="px-3 py-2.5"><span className="inline-flex items-center gap-1.5 rounded-full px-2 py-[3px] text-[11.5px] font-medium" style={{ background: STATUS[o.status].soft, color: STATUS[o.status].ink }}><StatusGlyph status={o.status} />{STATUS[o.status].label}</span></td>
                <td className="px-3 py-2.5 text-[color:var(--bjork-text-muted)]">{orderDate(o.date)}</td>
                <td className="px-3 py-2.5 text-right font-mono tabular-nums">{cents(o.amount)}</td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center"><BlockButton size="sm" variant="secondary" onClick={() => { setFilter("all"); onQueryChange(""); }}>Clear filters</BlockButton></td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-[color:var(--bjork-border)] px-4 py-2 text-[12px] text-[color:var(--bjork-text-muted)]">
        <span className="tabular-nums">{rows.length === 0 ? "0 results" : `${current * PAGE_SIZE + 1}–${Math.min(rows.length, (current + 1) * PAGE_SIZE)} of ${rows.length}`}</span>
        <div className="flex items-center gap-1">
          <IconButton label="Previous page" size="sm" disabled={current === 0} onClick={() => setPage(current - 1)}><ChevronLeft /></IconButton>
          <span className="font-mono tabular-nums">{current + 1}/{pages}</span>
          <IconButton label="Next page" size="sm" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}><ChevronRight /></IconButton>
        </div>
      </div>
    </section>
  );
}

function StatusGlyph({ status }: { status: OrderStatus }): ReactNode {
  const common = { width: 10, height: 10, viewBox: "0 0 10 10", "aria-hidden": true, fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const };
  if (status === "paid") return <svg {...common}><path d="M2 5.2 4.1 7.2 8 2.8" strokeLinejoin="round" /></svg>;
  if (status === "pending") return <svg {...common}><circle cx="5" cy="5" r="3.6" /><path d="M5 3.2V5l1.2.8" /></svg>;
  if (status === "failed") return <svg {...common}><path d="M2.8 2.8l4.4 4.4M7.2 2.8 2.8 7.2" /></svg>;
  return <svg {...common}><path d="M7.8 4.2A3 3 0 1 0 7.4 7M7.8 1.8v2.4H5.4" strokeLinejoin="round" /></svg>;
}

export default AppDashboardShell;
