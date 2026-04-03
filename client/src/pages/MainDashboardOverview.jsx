import React from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from 'framer-motion';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  FileText,
  Filter,
  LayoutDashboard,
  MessageSquareText,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';

const SW = 1.5;

function cn(...v) {
  return v.filter(Boolean).join(' ');
}

function formatINR(amount) {
  const n = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
}

function Button({ className, children, ...props }) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold',
        'bg-gradient-to-r from-indigo-600 to-blue-500 text-white',
        'hover:shadow-lg hover:shadow-indigo-500/20 active:scale-[0.98] transition-all duration-200',
        'focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:ring-offset-2 focus:ring-offset-slate-50 dark:focus:ring-offset-slate-950',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

function GhostButton({ className, children, ...props }) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold',
        'bg-white/70 text-slate-700 border border-slate-200 shadow-sm',
        'hover:bg-white hover:shadow-md hover:-translate-y-0.5 transition-all duration-300',
        'dark:bg-slate-900/70 dark:text-slate-100 dark:border-slate-800/50',
        'focus:outline-none focus:ring-2 focus:ring-indigo-500/50',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

function Input({ className, leftIcon: LeftIcon, ...props }) {
  return (
    <div className={cn('relative', className)}>
      {LeftIcon ? (
        <div className="absolute inset-y-0 left-3 flex items-center text-slate-400">
          <LeftIcon className="h-4 w-4" strokeWidth={SW} aria-hidden="true" />
        </div>
      ) : null}
      <input
        className={cn(
          'w-full rounded-lg bg-white/70 dark:bg-slate-900/70 backdrop-blur-md',
          'border border-slate-200 dark:border-slate-800/50',
          'px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400',
          'dark:text-slate-100 dark:placeholder:text-slate-500',
          LeftIcon ? 'pl-9' : '',
          'shadow-sm',
          'focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all duration-200'
        )}
        {...props}
      />
    </div>
  );
}

function Card({ className, children, ...props }) {
  return (
    <motion.section
      className={cn(
        'rounded-xl bg-white shadow-sm border border-slate-200',
        'dark:bg-slate-900 dark:border-slate-800/50',
        'hover:shadow-md hover:-translate-y-1 transition-all duration-300',
        className
      )}
      {...props}
    >
      {children}
    </motion.section>
  );
}

function Badge({ variant = 'neutral', children }) {
  const styles = {
    neutral:
      'bg-slate-100 text-slate-700 dark:bg-slate-800/60 dark:text-slate-200',
    success:
      'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    warning:
      'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
    danger:
      'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold',
        styles[variant] || styles.neutral
      )}
    >
      {children}
    </span>
  );
}

function Tooltip({ open, anchorRef, children }) {
  const [pos, setPos] = React.useState({ top: 0, left: 0, width: 0 });

  React.useEffect(() => {
    if (!open) return;
    const el = anchorRef?.current;
    if (!el) return;

    const update = () => {
      const r = el.getBoundingClientRect();
      setPos({ top: r.top, left: r.left, width: r.width });
    };
    update();

    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [open, anchorRef]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 6 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          style={{
            position: 'fixed',
            top: Math.max(12, pos.top - 44),
            left: pos.left + pos.width / 2,
            transform: 'translateX(-50%)',
            zIndex: 50,
          }}
          className={cn(
            'pointer-events-none',
            'rounded-lg border border-slate-200 bg-white/80 backdrop-blur-md shadow-md px-3 py-2 text-xs font-medium text-slate-700',
            'dark:border-slate-800/50 dark:bg-slate-900/80 dark:text-slate-200'
          )}
          role="tooltip"
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
};

function MiniSparkline({ values = [], className }) {
  const w = 120;
  const h = 40;
  const padding = 4;
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);
  const span = max - min || 1;

  const pts = values
    .map((v, i) => {
      const x = padding + (i * (w - padding * 2)) / Math.max(1, values.length - 1);
      const y = h - padding - ((v - min) * (h - padding * 2)) / span;
      return [x, y];
    })
    .map(([x, y]) => `${x},${y}`)
    .join(' ');

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={cn('h-10 w-[120px]', className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="spark-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <polyline
        points={pts}
        fill="none"
        stroke="url(#spark-grad)"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Sidebar({ active, setActive }) {
  const links = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'invoices', label: 'Invoices', icon: FileText },
    { key: 'payments', label: 'Payments', icon: CreditCard },
    { key: 'customers', label: 'Customers', icon: Users },
    { key: 'activity', label: 'Activity', icon: Activity },
    { key: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="hidden lg:flex w-72 shrink-0 p-6">
      <div className="w-full rounded-xl bg-white shadow-sm border border-slate-200 dark:bg-slate-900 dark:border-slate-800/50 overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-r from-indigo-600 to-blue-500 text-white flex items-center justify-center shadow-sm">
              <ShieldCheck className="h-5 w-5" strokeWidth={SW} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                Business Management
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Modern Enterprise
              </p>
            </div>
          </div>
        </div>

        <nav className="p-2">
          <div className="relative">
            {links.map((l) => {
              const activeNow = active === l.key;
              return (
                <button
                  key={l.key}
                  onClick={() => setActive(l.key)}
                  className={cn(
                    'relative w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-left',
                    'transition-colors',
                    activeNow
                      ? 'text-slate-900 dark:text-slate-50'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-50'
                  )}
                >
                  {activeNow ? (
                    <motion.div
                      layoutId="active-pill"
                      className={cn(
                        'absolute inset-0 rounded-lg',
                        'bg-slate-100 dark:bg-slate-800/60'
                      )}
                      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                    />
                  ) : null}
                  <span className="relative flex items-center justify-center h-8 w-8 rounded-lg bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800/50">
                    <l.icon className="h-4 w-4 text-slate-500 dark:text-slate-300" strokeWidth={SW} aria-hidden="true" />
                  </span>
                  <span className="relative">{l.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </aside>
  );
}

function Topbar() {
  const [open, setOpen] = React.useState(false);
  const bellRef = React.useRef(null);
  const [q, setQ] = React.useState('');

  return (
    <div className="sticky top-0 z-30">
      <div
        className={cn(
          'bg-white/70 dark:bg-slate-900/70 backdrop-blur-md',
          'border-b border-slate-200 dark:border-slate-800/50'
        )}
      >
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center gap-3">
          <div className="flex items-center gap-2 lg:hidden">
            <div className="h-9 w-9 rounded-lg bg-gradient-to-r from-indigo-600 to-blue-500 text-white flex items-center justify-center shadow-sm">
              <Sparkles className="h-4 w-4" strokeWidth={SW} aria-hidden="true" />
            </div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Dashboard
            </p>
          </div>

          <div className="flex-1 max-w-xl ml-auto">
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search invoices, customers, tasks..."
              leftIcon={Search}
            />
          </div>

          <div className="flex items-center gap-2">
            <GhostButton className="hidden sm:inline-flex">
              <Filter className="h-4 w-4" strokeWidth={SW} aria-hidden="true" />
              Filters
            </GhostButton>

            <div className="relative">
              <GhostButton
                ref={bellRef}
                onMouseEnter={() => setOpen(true)}
                onMouseLeave={() => setOpen(false)}
                onFocus={() => setOpen(true)}
                onBlur={() => setOpen(false)}
                aria-label="Notifications"
                className="px-2.5"
              >
                <Bell className="h-4 w-4" strokeWidth={SW} aria-hidden="true" />
              </GhostButton>
              <Tooltip open={open} anchorRef={bellRef}>
                3 new notifications
              </Tooltip>
            </div>

            <Button className="hidden sm:inline-flex">
              <Plus className="h-4 w-4" strokeWidth={SW} aria-hidden="true" />
              New
              <ChevronDown className="h-4 w-4 opacity-90" strokeWidth={SW} aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, delta, trend = 'up', spark }) {
  const up = trend === 'up';
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{title}</p>
          <p className="mt-2 text-2xl font-semibold text-slate-800 dark:text-slate-100">
            {value}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={up ? 'success' : 'warning'}>
            {up ? (
              <ArrowUpRight className="h-3.5 w-3.5 mr-1" strokeWidth={SW} aria-hidden="true" />
            ) : (
              <ArrowDownRight className="h-3.5 w-3.5 mr-1" strokeWidth={SW} aria-hidden="true" />
            )}
            {delta}
          </Badge>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          vs. last period
        </p>
        <MiniSparkline values={spark} />
      </div>
    </Card>
  );
}

function ChartPlaceholder() {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Revenue trend
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Placeholder chart container
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="neutral">
            <CalendarDays className="h-3.5 w-3.5 mr-1" strokeWidth={SW} aria-hidden="true" />
            Last 30 days
          </Badge>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-slate-200 dark:border-slate-800/50 bg-slate-50/60 dark:bg-slate-950/30 p-4">
        <div className="grid grid-cols-12 items-end gap-2 h-40">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className={cn(
                'col-span-1 rounded-md bg-gradient-to-t from-indigo-600 to-blue-500',
                'opacity-80'
              )}
              style={{ height: `${18 + ((i * 13) % 65)}%` }}
            />
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <BarChart3 className="h-4 w-4" strokeWidth={SW} aria-hidden="true" />
        Chart data is placeholder for visual preview.
      </div>
    </Card>
  );
}

function ActivityFeed({ reducedMotion }) {
  const events = [
    {
      title: 'Invoice #INV-1042 paid',
      desc: 'Acme Trading Co. completed payment',
      time: '2h ago',
      icon: CheckCircle2,
      tone: 'success',
    },
    {
      title: 'Expense recorded',
      desc: 'Utilities • ₹12,400',
      time: '6h ago',
      icon: TrendingDown,
      tone: 'warning',
    },
    {
      title: 'New customer added',
      desc: 'Nimbus Retail onboarded',
      time: 'Yesterday',
      icon: Users,
      tone: 'neutral',
    },
  ];

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Recent activity
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Latest updates across your workspace
          </p>
        </div>
        <GhostButton>
          <MessageSquareText className="h-4 w-4" strokeWidth={SW} aria-hidden="true" />
          View
        </GhostButton>
      </div>

      <motion.ul
        variants={stagger}
        initial={reducedMotion ? false : 'hidden'}
        animate={reducedMotion ? false : 'show'}
        className="mt-5 space-y-3"
      >
        {events.map((e) => (
          <motion.li key={e.title} variants={item}>
            <div className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800/50 bg-slate-50/60 dark:bg-slate-950/30 p-4">
              <div className={cn(
                'h-10 w-10 rounded-lg flex items-center justify-center border',
                e.tone === 'success'
                  ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                  : e.tone === 'warning'
                    ? 'bg-amber-50 border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/20 text-amber-800 dark:text-amber-300'
                    : 'bg-slate-100 border-slate-200 dark:bg-slate-800/60 dark:border-slate-700/50 text-slate-700 dark:text-slate-200'
              )}>
                <e.icon className="h-4 w-4" strokeWidth={SW} aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                  {e.title}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
                  {e.desc}
                </p>
              </div>
              <div className="shrink-0 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5" strokeWidth={SW} aria-hidden="true" />
                {e.time}
              </div>
            </div>
          </motion.li>
        ))}
      </motion.ul>
    </Card>
  );
}

function TableSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-xl border border-slate-200 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/70 p-4"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2 flex-1">
              <div className="h-4 w-40 rounded bg-slate-200/70 dark:bg-slate-800/70" />
              <div className="h-3 w-56 rounded bg-slate-200/50 dark:bg-slate-800/50" />
            </div>
            <div className="h-7 w-20 rounded-full bg-slate-200/60 dark:bg-slate-800/60" />
          </div>
        </div>
      ))}
    </div>
  );
}

function Invoices({ reducedMotion }) {
  const [loading, setLoading] = React.useState(true);
  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 900);
    return () => clearTimeout(t);
  }, []);

  const rows = [
    { id: 'INV-1042', customer: 'Acme Trading Co.', total: 182400, status: 'Paid' },
    { id: 'INV-1043', customer: 'Nimbus Retail', total: 96400, status: 'Partial' },
    { id: 'INV-1044', customer: 'BluePeak Logistics', total: 43100, status: 'Overdue' },
    { id: 'INV-1045', customer: 'Orchid Supplies', total: 221900, status: 'Draft' },
  ];

  const badgeFor = (s) => {
    const up = String(s).toLowerCase();
    if (up === 'paid') return <Badge variant="success">Paid</Badge>;
    if (up === 'partial') return <Badge variant="warning">Partial</Badge>;
    if (up === 'overdue') return <Badge variant="danger">Overdue</Badge>;
    return <Badge variant="neutral">Draft</Badge>;
  };

  return (
    <Card className="p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Invoices
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            A quick look at recent billing
          </p>
        </div>
        <div className="flex items-center gap-2">
          <GhostButton>
            <Filter className="h-4 w-4" strokeWidth={SW} aria-hidden="true" />
            Status
          </GhostButton>
          <Button>
            <Plus className="h-4 w-4" strokeWidth={SW} aria-hidden="true" />
            Create invoice
          </Button>
        </div>
      </div>

      <div className="mt-5">
        {loading ? (
          <TableSkeleton />
        ) : (
          <motion.div
            variants={stagger}
            initial={reducedMotion ? false : 'hidden'}
            animate={reducedMotion ? false : 'show'}
            className="space-y-3"
          >
            {rows.map((r) => (
              <motion.div key={r.id} variants={item}>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md p-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                          {r.id}
                        </p>
                        {badgeFor(r.status)}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
                        {r.customer}
                      </p>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                        {formatINR(r.total)}
                      </p>
                      <GhostButton className="px-3">
                        View
                      </GhostButton>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </Card>
  );
}

export default function MainDashboardOverview() {
  const reducedMotion = useReducedMotion();
  const [active, setActive] = React.useState('overview');

  const metrics = [
    {
      title: 'Monthly revenue',
      value: formatINR(1240000),
      delta: '+12.4%',
      trend: 'up',
      spark: [12, 18, 16, 22, 28, 26, 31, 34, 38, 41, 44, 48],
      icon: TrendingUp,
    },
    {
      title: 'Outstanding',
      value: formatINR(318000),
      delta: '-4.1%',
      trend: 'down',
      spark: [42, 40, 37, 35, 34, 33, 32, 31, 30, 29, 29, 28],
      icon: TrendingDown,
    },
    {
      title: 'Active customers',
      value: '128',
      delta: '+6.0%',
      trend: 'up',
      spark: [62, 64, 63, 66, 68, 71, 73, 74, 76, 79, 82, 86],
      icon: Users,
    },
    {
      title: 'Health score',
      value: '92%',
      delta: '+1.2%',
      trend: 'up',
      spark: [84, 85, 86, 87, 87, 88, 89, 90, 90, 91, 92, 92],
      icon: Sparkles,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Background glow */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-indigo-600 opacity-10 blur-[120px]" />
        <div className="absolute -bottom-48 -right-48 h-[520px] w-[520px] rounded-full bg-blue-500 opacity-10 blur-[120px]" />
      </div>

      <Topbar />

      <div className="mx-auto max-w-7xl">
        <div className="flex">
          <Sidebar active={active} setActive={setActive} />

          <main className="flex-1 px-6 py-8">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Main Dashboard Overview
                </p>
                <h1 className="mt-2 text-2xl md:text-3xl font-semibold text-slate-800 dark:text-slate-100">
                  A modern enterprise view of your business
                </h1>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
                  Metrics, trends, and recent activity—built with a consistent design system,
                  premium motion, and clean, readable data presentation.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <GhostButton>
                  <CalendarDays className="h-4 w-4" strokeWidth={SW} aria-hidden="true" />
                  This month
                  <ChevronDown className="h-4 w-4 opacity-80" strokeWidth={SW} aria-hidden="true" />
                </GhostButton>
                <Button>
                  <Plus className="h-4 w-4" strokeWidth={SW} aria-hidden="true" />
                  Add record
                </Button>
              </div>
            </div>

            <motion.div
              variants={stagger}
              initial={reducedMotion ? false : 'hidden'}
              animate={reducedMotion ? false : 'show'}
              className="mt-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
            >
              {metrics.map((m) => (
                <motion.div key={m.title} variants={item}>
                  <MetricCard
                    title={m.title}
                    value={m.value}
                    delta={m.delta}
                    trend={m.trend}
                    spark={m.spark}
                  />
                </motion.div>
              ))}
            </motion.div>

            <div className="mt-6 grid grid-cols-1 xl:grid-cols-3 gap-4">
              <motion.div
                variants={item}
                initial={reducedMotion ? false : 'hidden'}
                animate={reducedMotion ? false : 'show'}
                className="xl:col-span-2"
              >
                <ChartPlaceholder />
              </motion.div>

              <motion.div
                variants={item}
                initial={reducedMotion ? false : 'hidden'}
                animate={reducedMotion ? false : 'show'}
              >
                <ActivityFeed reducedMotion={reducedMotion} />
              </motion.div>
            </div>

            <div className="mt-6">
              <motion.div
                variants={item}
                initial={reducedMotion ? false : 'hidden'}
                animate={reducedMotion ? false : 'show'}
              >
                <Invoices reducedMotion={reducedMotion} />
              </motion.div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

