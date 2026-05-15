import { useMemo, useState, useEffect } from "react";
import { motion, animate, AnimatePresence } from "framer-motion";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
} from "recharts";
import {
  ArrowDownLeft, ArrowUpRight, Wallet, Plus, Search,
  TrendingUp, CalendarDays, CreditCard, ReceiptText,
  ShieldCheck, Trash2, X, Target,
} from "lucide-react";

const initialTransactions = [
  { id: 1, title: "Maaş Ödemesi", category: "Maaş", type: "income", amount: 42000, date: "12 Mayıs", note: "Aylık ana gelir" },
  { id: 2, title: "Freelance Tasarım", category: "Freelance", type: "income", amount: 8500, date: "10 Mayıs", note: "Ek proje geliri" },
  { id: 3, title: "Ev Kirası", category: "Kira", type: "expense", amount: 14500, date: "06 Mayıs", note: "Aylık kira" },
  { id: 4, title: "Market Alışverişi", category: "Market", type: "expense", amount: 3850, date: "08 Mayıs", note: "Haftalık alışveriş" },
  { id: 5, title: "Elektrik + İnternet", category: "Faturalar", type: "expense", amount: 2180, date: "09 Mayıs", note: "Aylık faturalar" },
  { id: 6, title: "Yakıt / Ulaşım", category: "Ulaşım", type: "expense", amount: 2750, date: "11 Mayıs", note: "Araç gideri" },
  { id: 7, title: "Sinema & Kahve", category: "Eğlence", type: "expense", amount: 970, date: "13 Mayıs", note: "Sosyal harcama" },
  { id: 8, title: "Küçük Harcamalar", category: "Diğer", type: "expense", amount: 1260, date: "14 Mayıs", note: "Çeşitli giderler" },
];

const monthlyData = [
  { month: "Oca", income: 32000, expense: 20500 },
  { month: "Şub", income: 36500, expense: 22100 },
  { month: "Mar", income: 41000, expense: 24700 },
  { month: "Nis", income: 46800, expense: 26000 },
  { month: "May", income: 50500, expense: 25510 },
];

const categoryColors = {
  Kira: "#7C3AED",
  Market: "#06B6D4",
  Ulaşım: "#F59E0B",
  Faturalar: "#EF4444",
  Eğlence: "#EC4899",
  Diğer: "#64748B",
  Maaş: "#10B981",
  Freelance: "#6366F1",
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
  }).format(value);

function AnimatedCounter({ to, fmt }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const ctrl = animate(0, to, {
      duration: 1.4,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setVal(Math.round(v)),
    });
    return ctrl.stop;
  }, [to]);
  return <>{fmt(val)}</>;
}

const STAT_CONFIG = {
  income:  {
    bar: "from-emerald-400/60 via-emerald-500/30 to-transparent",
    icon: "bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20",
    value: "text-emerald-400",
    glow: "shadow-emerald-500/[0.08]",
    radial: "rgba(16,185,129,0.06)",
  },
  expense: {
    bar: "from-rose-400/60 via-rose-500/30 to-transparent",
    icon: "bg-rose-500/10 text-rose-400 ring-1 ring-rose-500/20",
    value: "text-rose-400",
    glow: "shadow-rose-500/[0.08]",
    radial: "rgba(244,63,94,0.06)",
  },
  balance: {
    bar: "from-indigo-400/60 via-indigo-500/30 to-transparent",
    icon: "bg-indigo-500/10 text-indigo-400 ring-1 ring-indigo-500/20",
    value: "text-indigo-400",
    glow: "shadow-indigo-500/[0.08]",
    radial: "rgba(99,102,241,0.06)",
  },
};

function StatCard({ title, value, subtitle, icon: Icon, variant, delay = 0 }) {
  const c = STAT_CONFIG[variant];
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -3, transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } }}
      className={`group relative overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.04] p-6 shadow-2xl ${c.glow} cursor-default backdrop-blur-2xl`}
      style={{ background: `radial-gradient(ellipse at top right, ${c.radial}, transparent 65%), rgba(255,255,255,0.03)` }}
    >
      {/* Top accent bar */}
      <div className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${c.bar}`} />
      {/* Inner shine */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/[0.04] to-transparent" />

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">{title}</p>
          <h3 className={`mt-3 text-[2rem] font-bold leading-none tracking-tight ${c.value}`}
             style={{ fontFamily: "'JetBrains Mono', monospace" }}>
            <AnimatedCounter to={value} fmt={formatCurrency} />
          </h3>
          <p className="mt-2.5 text-[11px] text-slate-500">{subtitle}</p>
        </div>
        <div className={`shrink-0 rounded-2xl p-3 transition-transform duration-200 group-hover:scale-110 ${c.icon}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </motion.div>
  );
}

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-2xl border border-white/[0.12] bg-[#0c0c1a]/98 px-4 py-3 shadow-2xl shadow-black/60 backdrop-blur-xl">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">{payload[0].name}</p>
      <p className="mt-1 text-base font-bold text-white" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
        {formatCurrency(payload[0].value)}
      </p>
    </div>
  );
}

const INPUT_CLS = "w-full rounded-xl border border-white/[0.08] bg-white/[0.05] px-4 py-3 text-sm text-slate-100 placeholder-slate-600 outline-none transition-all duration-200 focus:border-indigo-500/60 focus:bg-white/[0.08] focus:ring-2 focus:ring-indigo-500/15 hover:border-white/[0.14]";
const SELECT_CLS = "w-full cursor-pointer rounded-xl border border-white/[0.08] bg-[#0b0b18] px-3 py-3 text-sm text-slate-100 outline-none transition-all duration-200 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/15 hover:border-white/[0.14]";

export default function PersonalFinanceDashboard() {
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [txList, setTxList] = useState(() => {
    try {
      const saved = localStorage.getItem("finance_txList");
      return saved ? JSON.parse(saved) : initialTransactions;
    } catch {
      return initialTransactions;
    }
  });
  const [form, setForm] = useState({ title: "", type: "expense", amount: "", category: "Market" });
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("finance_txList", JSON.stringify(txList));
  }, [txList]);

  const income  = txList.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expense = txList.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;

  const expenseByCategory = useMemo(() => {
    const grouped = txList
      .filter(t => t.type === "expense")
      .reduce((acc, t) => { acc[t.category] = (acc[t.category] || 0) + t.amount; return acc; }, {});
    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [txList]);

  const filteredTransactions = txList.filter(t => {
    const matchSearch = `${t.title} ${t.category}`.toLowerCase().includes(search.toLowerCase());
    const matchType = selectedType === "all" || t.type === selectedType;
    return matchSearch && matchType;
  });

  const handleAdd = () => {
    const amount = parseFloat(form.amount);
    if (!form.title.trim() || isNaN(amount) || amount <= 0) return;
    setTxList(prev => [{
      id: Date.now(),
      title: form.title.trim(),
      category: form.category,
      type: form.type,
      amount,
      date: new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long" }),
      note: "",
    }, ...prev]);
    setForm({ title: "", type: "expense", amount: "", category: "Market" });
    setIsModalOpen(false);
  };

  const handleDelete = (id) => setTxList(prev => prev.filter(t => t.id !== id));

  return (
    <div className="min-h-screen bg-[#06060e] text-slate-100" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* ── Aurora Background ── */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">

        {/* Dot grid */}
        <div className="absolute inset-0"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(99,102,241,0.18) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
            maskImage: "radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%)",
          }}
        />

        {/* Aurora blobs */}
        <motion.div
          animate={{ x: [0, 60, -20, 0], y: [0, -40, 20, 0], scale: [1, 1.12, 0.95, 1] }}
          transition={{ repeat: Infinity, duration: 18, ease: "easeInOut" }}
          className="absolute left-[-8%] top-[-10%] h-[700px] w-[700px] rounded-full blur-[130px]"
          style={{ background: "radial-gradient(circle, rgba(124,58,237,0.22) 0%, rgba(99,102,241,0.12) 50%, transparent 70%)" }}
        />
        <motion.div
          animate={{ x: [0, -50, 30, 0], y: [0, 60, -20, 0], scale: [1, 0.9, 1.08, 1] }}
          transition={{ repeat: Infinity, duration: 22, ease: "easeInOut" }}
          className="absolute right-[-6%] top-[5%] h-[650px] w-[650px] rounded-full blur-[120px]"
          style={{ background: "radial-gradient(circle, rgba(59,130,246,0.18) 0%, rgba(99,102,241,0.10) 50%, transparent 70%)" }}
        />
        <motion.div
          animate={{ x: [0, 40, -30, 0], y: [0, -25, 45, 0], scale: [1, 1.06, 0.92, 1] }}
          transition={{ repeat: Infinity, duration: 28, ease: "easeInOut" }}
          className="absolute bottom-[-12%] left-[20%] h-[580px] w-[580px] rounded-full blur-[110px]"
          style={{ background: "radial-gradient(circle, rgba(16,185,129,0.13) 0%, rgba(6,182,212,0.08) 50%, transparent 70%)" }}
        />
        <motion.div
          animate={{ x: [0, -30, 50, 0], y: [0, 40, -15, 0], scale: [1, 1.15, 0.88, 1] }}
          transition={{ repeat: Infinity, duration: 15, ease: "easeInOut" }}
          className="absolute left-[40%] top-[30%] h-[400px] w-[400px] rounded-full blur-[100px]"
          style={{ background: "radial-gradient(circle, rgba(236,72,153,0.09) 0%, rgba(124,58,237,0.07) 60%, transparent 80%)" }}
        />
        <motion.div
          animate={{ x: [0, 35, -40, 0], y: [0, -50, 30, 0], scale: [1, 0.93, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 32, ease: "easeInOut" }}
          className="absolute right-[15%] bottom-[10%] h-[480px] w-[480px] rounded-full blur-[115px]"
          style={{ background: "radial-gradient(circle, rgba(245,158,11,0.07) 0%, rgba(239,68,68,0.05) 60%, transparent 80%)" }}
        />

        {/* Vignette */}
        <div className="absolute inset-0"
          style={{ background: "radial-gradient(ellipse 100% 100% at 50% 50%, transparent 40%, rgba(6,6,14,0.7) 100%)" }}
        />
        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-48"
          style={{ background: "linear-gradient(to top, rgba(6,6,14,0.8), transparent)" }}
        />
      </div>

      <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8">

        {/* ── Header ── */}
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/[0.10] bg-white/[0.05] px-4 py-1.5 text-[11px] font-medium text-slate-400 backdrop-blur-xl">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" />
              Dummy data · Lokal Finans Paneli
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-50 md:text-5xl">
              Kişisel Finans
              <span className="mt-1 block bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
                Takip Paneli
              </span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-500">
              Gelir, gider, kategori dağılımı ve işlem hareketlerini tek ekranda izleyen modern dashboard.
            </p>
          </div>
          <motion.button
            onClick={() => setIsModalOpen(true)}
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-xl shadow-indigo-500/35 transition-shadow hover:shadow-indigo-500/50"
          >
            <Plus className="h-4 w-4" />
            Yeni İşlem
          </motion.button>
        </motion.header>

        {/* ── Stat Cards ── */}
        <section className="grid gap-4 sm:grid-cols-3">
          <StatCard
            title="Toplam Gelir"
            value={income}
            subtitle={`${txList.filter(t => t.type === "income").length} işlem · Bu ay`}
            icon={ArrowUpRight}
            variant="income"
            delay={0.05}
          />
          <StatCard
            title="Toplam Gider"
            value={expense}
            subtitle={`${txList.filter(t => t.type === "expense").length} harcama · Bu ay`}
            icon={ArrowDownLeft}
            variant="expense"
            delay={0.1}
          />
          <StatCard
            title="Net Bakiye"
            value={balance}
            subtitle="Gelir − gider farkı"
            icon={Wallet}
            variant="balance"
            delay={0.15}
          />
        </section>

        {/* ── Charts ── */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">

          {/* Area Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="rounded-3xl border border-white/[0.07] bg-white/[0.03] p-6 shadow-2xl shadow-black/30 backdrop-blur-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">Gelir / Gider Trendi</h2>
                <p className="mt-0.5 text-xs text-slate-500">Son 5 aylık finans akışı</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3 text-[11px] text-slate-500">
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" />Gelir</span>
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-rose-400" />Gider</span>
                </div>
                <div className="rounded-lg bg-white/[0.06] p-2 text-slate-400">
                  <TrendingUp className="h-4 w-4" />
                </div>
              </div>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData} margin={{ top: 8, right: 4, left: -26, bottom: 0 }}>
                  <defs>
                    <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f43f5e" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#f43f5e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#475569", fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#475569", fontSize: 11 }} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area type="monotone" dataKey="income"  name="Gelir" stroke="#10b981" strokeWidth={2.5} fill="url(#incomeGrad)"  dot={false} activeDot={{ r: 4, fill: "#10b981",  strokeWidth: 0 }} />
                  <Area type="monotone" dataKey="expense" name="Gider" stroke="#f43f5e" strokeWidth={2.5} fill="url(#expenseGrad)" dot={false} activeDot={{ r: 4, fill: "#f43f5e", strokeWidth: 0 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Pie Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="rounded-3xl border border-white/[0.07] bg-white/[0.03] p-6 shadow-2xl shadow-black/30 backdrop-blur-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">Gider Dağılımı</h2>
                <p className="mt-0.5 text-xs text-slate-500">Kategori bazlı</p>
              </div>
              <div className="rounded-lg bg-white/[0.06] p-2 text-slate-400">
                <ReceiptText className="h-4 w-4" />
              </div>
            </div>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseByCategory}
                    cx="50%" cy="50%"
                    innerRadius={52} outerRadius={82}
                    paddingAngle={3}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {expenseByCategory.map((entry) => (
                      <Cell key={entry.name} fill={categoryColors[entry.name] ?? "#64748b"} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {(() => {
              const total = expenseByCategory.reduce((s, i) => s + i.value, 0);
              return (
                <div className="mt-3 grid grid-cols-2 gap-1.5">
                  {expenseByCategory.map((item) => (
                    <div key={item.name} className="group flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] px-2.5 py-2 transition-all duration-150 hover:border-white/[0.10] hover:bg-white/[0.06]">
                      <span className="h-2 w-2 shrink-0 rounded-full ring-2 ring-offset-1 ring-offset-transparent transition-transform duration-150 group-hover:scale-125"
                            style={{ backgroundColor: categoryColors[item.name], ringColor: categoryColors[item.name] + "40" }} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11px] font-semibold text-slate-300">{item.name}</p>
                        <p className="text-[10px] tabular-nums text-slate-500" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                          {total > 0 ? Math.round((item.value / total) * 100) : 0}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </motion.div>
        </div>

        {/* ── Form + Transactions ── */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[0.78fr_1.22fr]">

          {/* Budget Goals */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="rounded-3xl border border-white/[0.07] bg-white/[0.03] p-6 shadow-2xl shadow-black/30 backdrop-blur-2xl flex flex-col"
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">Bütçe ve Hedefler</h2>
                <p className="mt-0.5 text-xs text-slate-500">Aylık harcama limitleri</p>
              </div>
              <div className="rounded-lg bg-white/[0.06] p-2 text-slate-400">
                <Target className="h-4 w-4" />
              </div>
            </div>
            
            <div className="space-y-5 flex-1 mt-2">
              {[
                { name: "Market Alışverişi", limit: 6000, spent: txList.filter(t => t.type === "expense" && t.category === "Market").reduce((s, t) => s + t.amount, 0), color: "bg-cyan-500" },
                { name: "Eğlence & Sosyal", limit: 3000, spent: txList.filter(t => t.type === "expense" && t.category === "Eğlence").reduce((s, t) => s + t.amount, 0), color: "bg-pink-500" },
                { name: "Ulaşım", limit: 4000, spent: txList.filter(t => t.type === "expense" && t.category === "Ulaşım").reduce((s, t) => s + t.amount, 0), color: "bg-amber-500" },
              ].map(budget => {
                const percent = Math.min(100, Math.round((budget.spent / budget.limit) * 100));
                return (
                  <div key={budget.name}>
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200">{budget.name}</span>
                      <span className="text-slate-500">{formatCurrency(budget.spent)} / {formatCurrency(budget.limit)}</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percent}%` }}
                        transition={{ duration: 1, delay: 0.5 }}
                        className={`h-full rounded-full ${budget.color}`}
                      />
                    </div>
                    <p className="mt-1.5 text-[10px] text-slate-500">
                      {percent >= 100 ? "Limit aşıldı!" : `Limitin %${percent}'i kullanıldı`}
                    </p>
                  </div>
                )
              })}
            </div>
          </motion.div>

          {/* Transaction list */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="rounded-3xl border border-white/[0.07] bg-white/[0.03] p-6 shadow-2xl shadow-black/30 backdrop-blur-2xl"
          >
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">Son İşlemler</h2>
                <p className="mt-0.5 text-xs text-slate-500">{filteredTransactions.length} kayıt gösteriliyor</p>
              </div>
              <div className="flex gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-40 rounded-xl border border-white/[0.08] bg-white/[0.06] py-2 pl-8 pr-3 text-xs text-slate-100 placeholder-slate-600 outline-none transition focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20"
                    placeholder="Ara..."
                  />
                </div>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="rounded-xl border border-white/[0.08] bg-[#0d0d18] px-3 py-2 text-xs text-slate-100 outline-none transition focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="all">Tümü</option>
                  <option value="income">Gelir</option>
                  <option value="expense">Gider</option>
                </select>
              </div>
            </div>

            <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
              {filteredTransactions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 text-center">
                  <div className="rounded-2xl bg-white/[0.05] p-4 text-slate-600">
                    <Search className="h-6 w-6" />
                  </div>
                  <p className="mt-3 text-sm font-medium text-slate-500">Sonuç bulunamadı</p>
                  <p className="text-xs text-slate-600">Arama kriterlerinizi değiştirin</p>
                </div>
              ) : (
                filteredTransactions.map((item, i) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="group relative flex items-center justify-between gap-3 overflow-hidden rounded-2xl border border-white/[0.05] bg-white/[0.025] px-4 py-3.5 transition-all duration-200 hover:border-white/[0.10] hover:bg-white/[0.055]"
                  >
                    {/* Left accent strip */}
                    <div className={`absolute left-0 top-0 h-full w-[3px] rounded-full transition-opacity duration-200 opacity-0 group-hover:opacity-100 ${item.type === "income" ? "bg-emerald-400/70" : "bg-rose-400/70"}`} />

                    <div className="flex min-w-0 items-center gap-3 pl-1">
                      <div className={`shrink-0 rounded-xl p-2.5 transition-all duration-200 group-hover:scale-105 ${item.type === "income" ? "bg-emerald-500/12 text-emerald-400 group-hover:bg-emerald-500/20" : "bg-rose-500/12 text-rose-400 group-hover:bg-rose-500/20"}`}>
                        {item.type === "income" ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownLeft className="h-4 w-4" />}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-200">{item.title}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span className="flex items-center gap-1 rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
                            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: categoryColors[item.category] ?? "#64748b" }} />
                            {item.category}
                          </span>
                          <span className="flex items-center gap-1 text-[10px] text-slate-500">
                            <CalendarDays className="h-2.5 w-2.5" />{item.date}
                          </span>
                          {item.note && (
                            <span className="truncate text-[10px] text-slate-600">· {item.note}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <p
                        className={`text-sm font-bold tabular-nums ${item.type === "income" ? "text-emerald-400" : "text-rose-400"}`}
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        {item.type === "income" ? "+" : "−"}{formatCurrency(item.amount)}
                      </p>
                      <motion.button
                        whileHover={{ scale: 1.15 }}
                        whileTap={{ scale: 0.88 }}
                        onClick={() => handleDelete(item.id)}
                        className="cursor-pointer rounded-lg p-1.5 text-slate-600 opacity-0 transition-all duration-150 hover:bg-rose-500/15 hover:text-rose-400 group-hover:opacity-100"
                        aria-label="İşlemi sil"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </motion.button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        </div>
      </main>

      {/* ── Transaction Modal ── */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/[0.1] bg-[#0c0c1a] p-6 shadow-2xl shadow-black/80"
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-100">Yeni İşlem Ekle</h2>
                  <p className="text-xs text-slate-400">İşlem bilgilerini doldurun</p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl p-2 text-slate-400 hover:bg-white/[0.05] hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-400">İşlem adı</label>
                  <input
                    className={INPUT_CLS}
                    placeholder="Örn: Market alışverişi"
                    value={form.title}
                    onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
                    onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                    autoFocus
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-400">Tür</label>
                    <select
                      className={SELECT_CLS}
                      value={form.type}
                      onChange={(e) => setForm(f => ({ ...f, type: e.target.value }))}
                    >
                      <option value="expense">Gider</option>
                      <option value="income">Gelir</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-400">Tutar (₺)</label>
                    <input
                      className={INPUT_CLS}
                      placeholder="0"
                      type="number"
                      min="0"
                      value={form.amount}
                      onChange={(e) => setForm(f => ({ ...f, amount: e.target.value }))}
                      onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-400">Kategori</label>
                  <select
                    className={SELECT_CLS}
                    value={form.category}
                    onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))}
                  >
                    <option value="Market">Market</option>
                    <option value="Kira">Kira</option>
                    <option value="Ulaşım">Ulaşım</option>
                    <option value="Faturalar">Faturalar</option>
                    <option value="Eğlence">Eğlence</option>
                    <option value="Diğer">Diğer</option>
                    <option value="Maaş">Maaş</option>
                    <option value="Freelance">Freelance</option>
                  </select>
                </div>
                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAdd}
                  className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 py-3.5 text-sm font-semibold text-white shadow-xl shadow-indigo-500/35 transition-shadow hover:shadow-indigo-500/50"
                >
                  <CreditCard className="h-4 w-4" />
                  İşlemi Kaydet
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
