import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  CalendarCheck,
  Droplets,
  FileSpreadsheet,
  FlaskConical,
  IndianRupee,
  LayoutDashboard,
  Mail,
  MapPin,
  MessageCircle,
  Plus,
  RotateCcw,
  Sprout,
  Tractor,
  Trash2,
  TrendingDown,
  TrendingUp,
  Users,
  X,
  Download,
} from 'lucide-react';
import { DEFAULT_AGRICULTURE_DATA } from '../../config/agricultureDefaults';
import type {
  AgriModuleId,
  AgricultureData,
  CropRecord,
  EquipmentItem,
  FarmExpense,
  FarmTask,
  FertilizerRecord,
  IrrigationSchedule,
  LabourWorker,
  MandiMarketPrice,
} from '../../types/agriculture';
import type { StoreConfig } from '../../types/store';
import { getWhatsAppUrl } from '../../utils/whatsapp';

const AGRI_STORAGE_KEY = 'luckybasket_agri_data_v2';

function getOneYearLater(dateStr: string): string {
  const base = dateStr ? new Date(`${dateStr}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) return dateStr;
  base.setFullYear(base.getFullYear() + 1);
  return base.toISOString().slice(0, 10);
}

function getStageMeta(stage: CropRecord['stage']): {
  badge: string;
  barColor: string;
  progress: number;
} {
  switch (stage) {
    case 'Sowing':
      return { badge: 'bg-sky-100 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200', barColor: 'bg-sky-500', progress: 20 };
    case 'Growing':
      return { badge: 'bg-teal-100 text-teal-900 dark:bg-teal-950/60 dark:text-teal-200', barColor: 'bg-teal-500', progress: 45 };
    case 'Flowering':
      return { badge: 'bg-violet-100 text-violet-900 dark:bg-violet-950/60 dark:text-violet-200', barColor: 'bg-violet-500', progress: 70 };
    case 'Ready':
      return { badge: 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200', barColor: 'bg-amber-500', progress: 92 };
    case 'Harvested':
      return { badge: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200', barColor: 'bg-emerald-500', progress: 100 };
    case 'Closed':
    default:
      return { badge: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200', barColor: 'bg-slate-400', progress: 100 };
  }
}

function getCropEmoji(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes('cane')) return '🎋';
  if (lower.includes('cotton')) return '☁️';
  if (lower.includes('tomato')) return '🍅';
  if (lower.includes('onion')) return '🧅';
  if (lower.includes('maize') || lower.includes('corn')) return '🌽';
  if (lower.includes('paddy') || lower.includes('rice')) return '🌾';
  return '🌱';
}

interface SmartAgricultureSuiteProps {
  storeConfig: StoreConfig;
}

const MODULES: { id: AgriModuleId; label: string; short: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Farmer Dashboard', short: 'Dashboard', icon: LayoutDashboard },
  { id: 'crops', label: 'Crop Management', short: 'Crops', icon: Sprout },
  { id: 'tasks', label: 'Daily Farm Work', short: 'Daily Work', icon: CalendarCheck },
  { id: 'labour', label: 'Labour Management', short: 'Labour', icon: Users },
  { id: 'equipment', label: 'Equipment', short: 'Equipment', icon: Tractor },
  { id: 'expenses', label: 'Expense Tracking', short: 'Expenses', icon: IndianRupee },
  { id: 'irrigation', label: 'Irrigation', short: 'Irrigation', icon: Droplets },
  { id: 'fertilizer', label: 'Fertilizer', short: 'Fertilizer', icon: FlaskConical },
  { id: 'market', label: 'Market Prices', short: 'Mandi Rates', icon: BarChart3 },
  { id: 'reports', label: 'Reports & Profit', short: 'Reports', icon: FileSpreadsheet },
];

export function SmartAgricultureSuite({ storeConfig }: SmartAgricultureSuiteProps) {
  const [activeModule, setActiveModule] = useState<AgriModuleId>('dashboard');
  const [showDashAddCrop, setShowDashAddCrop] = useState(false);
  const [summaryPeriod, setSummaryPeriod] = useState<'yearly' | 'monthly'>('yearly');
  const [selectedYear, setSelectedYear] = useState<string>(() =>
    String(new Date().getFullYear()),
  );
  const [selectedMonth, setSelectedMonth] = useState<string>(() =>
    new Date().toISOString().slice(0, 7),
  );
  const [data, setData] = useState<AgricultureData>(() => {
    try {
      const saved = localStorage.getItem(AGRI_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as AgricultureData) : DEFAULT_AGRICULTURE_DATA;
    } catch {
      return DEFAULT_AGRICULTURE_DATA;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(AGRI_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }, [data]);

  const currency = storeConfig.currencySymbol;

  const availableYears = Array.from(
    new Set([
      String(new Date().getFullYear()),
      ...data.expenses.map((e) => e.date.slice(0, 4)).filter(Boolean),
      ...data.incomes.map((i) => i.date.slice(0, 4)).filter(Boolean),
      ...data.crops.flatMap((c) => [c.sowingDate.slice(0, 4), c.harvestDate.slice(0, 4)]).filter(Boolean),
    ]),
  ).sort((a, b) => b.localeCompare(a));

  const matchesPeriod = (dateStr: string) =>
    summaryPeriod === 'yearly'
      ? dateStr.startsWith(selectedYear)
      : dateStr.startsWith(selectedMonth);

  const periodPrefix = summaryPeriod === 'yearly' ? `${selectedYear} Yearly` : `${selectedMonth} Monthly`;

  // Derived Totals (Period-aware for Yearly / Monthly Reporting & Dashboard)
  const activeCrops = data.crops.filter((c) => c.stage !== 'Closed');
  const harvestedCrops = data.crops.filter(
    (c) => c.stage === 'Harvested' || c.stage === 'Closed',
  );
  const periodCrops = data.crops.filter(
    (c) => matchesPeriod(c.harvestDate) || matchesPeriod(c.sowingDate),
  );
  const uniqueFields = new Set(activeCrops.map((c) => c.field)).size;
  const totalAcres = activeCrops.reduce((s, c) => s + c.acres, 0);
  const pendingTasksCount = data.tasks.filter((t) => t.status !== 'Done').length;
  const periodExpensesList = data.expenses.filter((e) => matchesPeriod(e.date));
  const periodIncomesList = data.incomes.filter((i) => matchesPeriod(i.date));
  const totalExpenses = periodExpensesList.reduce((s, e) => s + e.amount, 0);
  const totalIncome = periodIncomesList.reduce((s, i) => s + i.amount, 0);
  const netBalance = totalIncome - totalExpenses;
  const totalHarvestedKg = periodIncomesList.reduce((s, i) => s + i.weightKg, 0);
  const presentWorkers = data.workers.filter((w) => w.attendance !== 'Absent').length;
  const todayWagePayable = data.workers.reduce((s, w) => {
    if (w.attendance === 'Present') return s + w.dailyWage;
    if (w.attendance === 'Half-Day') return s + Math.round(w.dailyWage / 2);
    return s;
  }, 0);

  // Quick Form States
  const [cropForm, setCropForm] = useState({
    name: '',
    field: '',
    acres: '1',
    sowingDate: new Date().toISOString().slice(0, 10),
    harvestDate: '',
    expectedYieldKg: '1500',
  });
  const [taskForm, setTaskForm] = useState({
    title: '',
    field: '',
    assignedTo: '',
    dueDate: new Date().toISOString().slice(0, 10),
  });
  const [workerForm, setWorkerForm] = useState({
    name: '',
    role: 'Farm Worker',
    phone: '',
    dailyWage: '500',
  });
  const [equipForm, setEquipForm] = useState({
    name: '',
    type: 'Tractor' as EquipmentItem['type'],
    lastService: new Date().toISOString().slice(0, 10),
    nextService: '',
  });
  const [expForm, setExpForm] = useState({
    category: 'Seeds' as FarmExpense['category'],
    title: '',
    amount: '',
    date: new Date().toISOString().slice(0, 10),
  });
  const [incomeForm, setIncomeForm] = useState({
    crop: '',
    buyer: '',
    weightKg: '',
    amount: '',
    date: new Date().toISOString().slice(0, 10),
  });
  const [irrForm, setIrrForm] = useState({
    field: '',
    crop: '',
    method: 'Drip' as IrrigationSchedule['method'],
    frequency: 'Every 2 days',
    nextTime: 'Tomorrow 6:00 AM',
  });
  const [fertForm, setFertForm] = useState({
    crop: '',
    field: '',
    fertilizerName: '',
    dosage: '',
    appliedDate: new Date().toISOString().slice(0, 10),
    notes: '',
  });
  const [mktForm, setMktForm] = useState({
    crop: '',
    market: '',
    minPerKg: '',
    maxPerKg: '',
    modalPerKg: '',
    trend: 'up' as MandiMarketPrice['trend'],
  });

  // Handlers
  const addCrop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cropForm.name.trim() || !cropForm.field.trim()) return;
    const item: CropRecord = {
      id: `c-${Date.now()}`,
      name: cropForm.name.trim(),
      field: cropForm.field.trim(),
      acres: Number(cropForm.acres) || 1,
      sowingDate: cropForm.sowingDate,
      harvestDate: cropForm.harvestDate || getOneYearLater(cropForm.sowingDate),
      stage: 'Sowing',
      expectedYieldKg: Number(cropForm.expectedYieldKg) || 1000,
    };
    setData((d) => ({ ...d, crops: [item, ...d.crops] }));
    setCropForm({ ...cropForm, name: '', field: '', harvestDate: '' });
    setShowDashAddCrop(false);
  };

  const toggleCloseCrop = (id: string) => {
    setData((d) => ({
      ...d,
      crops: d.crops.map((c) =>
        c.id === id
          ? { ...c, stage: c.stage === 'Closed' ? 'Growing' : 'Closed' }
          : c,
      ),
    }));
  };

  const cycleCropStage = (id: string) => {
    const order: CropRecord['stage'][] = ['Sowing', 'Growing', 'Flowering', 'Ready', 'Harvested'];
    setData((d) => ({
      ...d,
      crops: d.crops.map((c) =>
        c.id === id ? { ...c, stage: order[(order.indexOf(c.stage) + 1) % order.length] } : c,
      ),
    }));
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return;
    const item: FarmTask = {
      id: `t-${Date.now()}`,
      title: taskForm.title.trim(),
      field: taskForm.field.trim() || 'Main Farm',
      assignedTo: taskForm.assignedTo.trim() || 'Farm Team',
      dueDate: taskForm.dueDate,
      status: 'Pending',
    };
    setData((d) => ({ ...d, tasks: [item, ...d.tasks] }));
    setTaskForm({ ...taskForm, title: '', field: '', assignedTo: '' });
  };

  const cycleTaskStatus = (id: string) => {
    const order: FarmTask['status'][] = ['Pending', 'In Progress', 'Done'];
    setData((d) => ({
      ...d,
      tasks: d.tasks.map((t) =>
        t.id === id ? { ...t, status: order[(order.indexOf(t.status) + 1) % order.length] } : t,
      ),
    }));
  };

  const addWorker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workerForm.name.trim()) return;
    const item: LabourWorker = {
      id: `w-${Date.now()}`,
      name: workerForm.name.trim(),
      role: workerForm.role.trim() || 'Farm Worker',
      phone: workerForm.phone.trim(),
      dailyWage: Number(workerForm.dailyWage) || 500,
      attendance: 'Present',
    };
    setData((d) => ({ ...d, workers: [item, ...d.workers] }));
    setWorkerForm({ ...workerForm, name: '', phone: '' });
  };

  const cycleAttendance = (id: string) => {
    const order: LabourWorker['attendance'][] = ['Present', 'Half-Day', 'Absent'];
    setData((d) => ({
      ...d,
      workers: d.workers.map((w) =>
        w.id === id
          ? { ...w, attendance: order[(order.indexOf(w.attendance) + 1) % order.length] }
          : w,
      ),
    }));
  };

  const addEquipment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!equipForm.name.trim()) return;
    const item: EquipmentItem = {
      id: `e-${Date.now()}`,
      name: equipForm.name.trim(),
      type: equipForm.type,
      lastService: equipForm.lastService,
      nextService: equipForm.nextService || equipForm.lastService,
      status: 'Active',
    };
    setData((d) => ({ ...d, equipment: [item, ...d.equipment] }));
    setEquipForm({ ...equipForm, name: '', nextService: '' });
  };

  const cycleEquipStatus = (id: string) => {
    const order: EquipmentItem['status'][] = ['Active', 'Service Due', 'Repair'];
    setData((d) => ({
      ...d,
      equipment: d.equipment.map((eq) =>
        eq.id === id ? { ...eq, status: order[(order.indexOf(eq.status) + 1) % order.length] } : eq,
      ),
    }));
  };

  const addExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expForm.title.trim() || !expForm.amount) return;
    const item: FarmExpense = {
      id: `ex-${Date.now()}`,
      category: expForm.category,
      title: expForm.title.trim(),
      amount: Number(expForm.amount) || 0,
      date: expForm.date,
    };
    setData((d) => ({ ...d, expenses: [item, ...d.expenses] }));
    setExpForm({ ...expForm, title: '', amount: '' });
  };

  const addIncome = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incomeForm.crop.trim() || !incomeForm.amount) return;
    setData((d) => ({
      ...d,
      incomes: [
        {
          id: `in-${Date.now()}`,
          crop: incomeForm.crop.trim(),
          buyer: incomeForm.buyer.trim() || 'Direct Sale',
          weightKg: Number(incomeForm.weightKg) || 0,
          amount: Number(incomeForm.amount) || 0,
          date: incomeForm.date,
        },
        ...d.incomes,
      ],
    }));
    setIncomeForm({ ...incomeForm, crop: '', buyer: '', weightKg: '', amount: '' });
  };

  const addIrrigation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!irrForm.field.trim() || !irrForm.crop.trim()) return;
    const item: IrrigationSchedule = {
      id: `ir-${Date.now()}`,
      field: irrForm.field.trim(),
      crop: irrForm.crop.trim(),
      method: irrForm.method,
      frequency: irrForm.frequency,
      nextTime: irrForm.nextTime,
      lastWatered: new Date().toISOString().slice(0, 10),
      reminderOn: true,
    };
    setData((d) => ({ ...d, irrigations: [item, ...d.irrigations] }));
    setIrrForm({ ...irrForm, field: '', crop: '' });
  };

  const addFertilizer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fertForm.crop.trim() || !fertForm.fertilizerName.trim()) return;
    const item: FertilizerRecord = {
      id: `f-${Date.now()}`,
      crop: fertForm.crop.trim(),
      field: fertForm.field.trim() || 'Main Farm',
      fertilizerName: fertForm.fertilizerName.trim(),
      dosage: fertForm.dosage.trim() || 'Standard',
      appliedDate: fertForm.appliedDate,
      notes: fertForm.notes.trim(),
    };
    setData((d) => ({ ...d, fertilizers: [item, ...d.fertilizers] }));
    setFertForm({ ...fertForm, crop: '', field: '', fertilizerName: '', dosage: '', notes: '' });
  };

  const addMarketPrice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mktForm.crop.trim() || !mktForm.modalPerKg) return;
    const item: MandiMarketPrice = {
      id: `m-${Date.now()}`,
      crop: mktForm.crop.trim(),
      market: mktForm.market.trim() || 'Local Mandi',
      minPerKg: Number(mktForm.minPerKg) || Number(mktForm.modalPerKg),
      maxPerKg: Number(mktForm.maxPerKg) || Number(mktForm.modalPerKg),
      modalPerKg: Number(mktForm.modalPerKg),
      trend: mktForm.trend,
    };
    setData((d) => ({ ...d, marketPrices: [item, ...d.marketPrices] }));
    setMktForm({ ...mktForm, crop: '', market: '', minPerKg: '', maxPerKg: '', modalPerKg: '' });
  };

  const shareMandiOnWhatsApp = () => {
    const lines = data.marketPrices.map(
      (m, i) =>
        `${i + 1}. ${m.crop} (${m.market}): ${currency}${m.modalPerKg}/kg (Range ${currency}${m.minPerKg}–${currency}${m.maxPerKg})`,
    );
    const msg = `🌾 *${storeConfig.storeName} — Crop Market Prices*\n--------------------------------\n${lines.join('\n')}`;
    window.open(getWhatsAppUrl(msg, storeConfig.whatsappNumber), '_blank', 'noopener,noreferrer');
  };

  const emailAgriReport = () => {
    const subject = `${storeConfig.storeName} Smart Agriculture ${periodPrefix} Report`;
    const body = [
      `${storeConfig.storeName} — Farm Operations & ${periodPrefix} Summary`,
      `Date: ${new Date().toLocaleDateString('en-IN')}`,
      `==========================================`,
      `Fields: ${uniqueFields} (${totalAcres} acres) | Active Crops: ${activeCrops.length} | Harvested/Closed: ${harvestedCrops.length}`,
      `Pending Tasks: ${pendingTasksCount} | Workers Present: ${presentWorkers}/${data.workers.length}`,
      `${periodPrefix} Harvest Income: ${currency}${totalIncome.toLocaleString('en-IN')} (${totalHarvestedKg.toLocaleString('en-IN')} kg)`,
      `${periodPrefix} Farm Expenses: ${currency}${totalExpenses.toLocaleString('en-IN')}`,
      `${periodPrefix} Net Farm Balance: ${currency}${netBalance.toLocaleString('en-IN')}`,
      ``,
      `CROP PRODUCTIVITY & YEARLY HARVEST SCHEDULE`,
      ...data.crops.map(
        (c) =>
          `• ${c.name} (${c.field}, ${c.acres} ac) — ${c.stage} — Sowed ${c.sowingDate} -> Harvest ${c.harvestDate} — Est. ${c.expectedYieldKg} kg`,
      ),
    ].join('\n');

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      storeConfig.ceo.email,
    )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
  };

  const downloadAgriCsv = () => {
    const lines = [
      `Period,Type,Category/Crop,Title/Buyer,Amount,Date`,
      ...periodExpensesList.map(
        (e) => `${periodPrefix},Expense,${e.category},"${e.title}",-${e.amount},${e.date}`,
      ),
      ...periodIncomesList.map(
        (i) => `${periodPrefix},Income,${i.crop},"${i.buyer}",${i.amount},${i.date}`,
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smart-agriculture-${summaryPeriod}-${
      summaryPeriod === 'yearly' ? selectedYear : selectedMonth
    }.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderPeriodSwitcher = () => (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-2.5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
      <div className="flex items-center gap-2 text-xs font-bold text-emerald-950 dark:text-emerald-200">
        <CalendarCheck className="h-4 w-4 text-[#1B6B3A] dark:text-emerald-400" />
        <span>
          {summaryPeriod === 'yearly'
            ? `Yearly Farm Summary (${selectedYear} — Harvest Once/Year Cycle)`
            : `Monthly Farm Summary (${selectedMonth})`}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-xl border border-emerald-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setSummaryPeriod('yearly')}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
              summaryPeriod === 'yearly'
                ? 'bg-[#1B6B3A] text-white'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            Yearly
          </button>
          <button
            type="button"
            onClick={() => setSummaryPeriod('monthly')}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
              summaryPeriod === 'monthly'
                ? 'bg-[#1B6B3A] text-white'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            Monthly
          </button>
        </div>

        {summaryPeriod === 'yearly' ? (
          <select
            aria-label="Select Report Year"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="rounded-xl border border-emerald-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                Year {yr}
              </option>
            ))}
          </select>
        ) : (
          <input
            type="month"
            aria-label="Select Report Month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-xl border border-emerald-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        )}
      </div>
    </div>
  );

  const expenseCategories: FarmExpense['category'][] = [
    'Seeds',
    'Fertilizer',
    'Labour',
    'Fuel',
    'Equipment',
  ];

  return (
    <div className="space-y-5">
      {/* Smart Agriculture Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-teal-800 p-4 text-white shadow-lg sm:rounded-3xl sm:p-6"
      >
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.18, 0.28, 0.18] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-16 -right-16 h-60 w-60 rounded-full bg-amber-300/35 blur-3xl"
        />
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold backdrop-blur-xs">
              <Sprout className="h-3.5 w-3.5 text-amber-300" />
              Smart Agriculture Operations Suite
            </span>
            <h2 className="mt-2 text-xl font-extrabold tracking-tight sm:text-3xl">
              Daily Farm, Crop, Labour &amp; Expense Tracker
            </h2>
            <p className="mt-1 text-xs text-slate-200 sm:text-sm">
              Track plots, crop stages, daily work, irrigation, mandi rates &amp; yearly harvest profit in one place.
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-bold">
              <span className="rounded-xl border border-white/15 bg-white/10 px-2.5 py-1">
                🌾 {totalAcres} Active Acres ({uniqueFields} Plots)
              </span>
              <span className="rounded-xl border border-white/15 bg-white/10 px-2.5 py-1">
                ✅ {presentWorkers}/{data.workers.length} Workers Active
              </span>
              <span className="rounded-xl border border-amber-300/30 bg-amber-400/15 px-2.5 py-1 text-amber-200">
                💰 {periodPrefix} Net: {currency}{netBalance.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem(AGRI_STORAGE_KEY);
              setData(DEFAULT_AGRICULTURE_DATA);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        </div>
      </motion.section>

      {/* All 10 Modules Navigation Grid — Visible Without Horizontal Scrolling */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-200/90 bg-white/95 p-2 shadow-sm sm:grid-cols-5 lg:grid-cols-10 dark:border-slate-800 dark:bg-slate-900">
        {MODULES.map((m) => {
          const active = activeModule === m.id;
          return (
            <motion.button
              key={m.id}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setActiveModule(m.id)}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-center text-[11px] font-bold transition ${
                active
                  ? 'bg-gradient-to-br from-slate-900 via-indigo-950 to-teal-800 text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-100/90 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
                  active
                    ? 'bg-white/15 text-amber-300'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <m.icon className="h-4 w-4 shrink-0" />
              </span>
              <span className="line-clamp-1">{m.short}</span>
            </motion.button>
          );
        })}
      </div>

      {/* MODULE 1: FARMER DASHBOARD */}
      {activeModule === 'dashboard' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          {renderPeriodSwitcher()}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              {
                label: 'Total Fields',
                val: `${uniqueFields} (${totalAcres} ac)`,
                mod: 'crops' as AgriModuleId,
                icon: MapPin,
                tone: 'border border-emerald-200/80 bg-gradient-to-br from-emerald-50 to-teal-50/70 text-emerald-950 dark:border-emerald-900/60 dark:from-emerald-950/50 dark:to-teal-950/30 dark:text-emerald-200',
                iconTone: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
              },
              {
                label: 'Active / Harvested',
                val: `${activeCrops.length} / ${harvestedCrops.length}`,
                mod: 'crops' as AgriModuleId,
                icon: Sprout,
                tone: 'border border-teal-200/80 bg-gradient-to-br from-teal-50 to-cyan-50/70 text-teal-950 dark:border-teal-900/60 dark:from-teal-950/50 dark:to-cyan-950/30 dark:text-teal-200',
                iconTone: 'bg-teal-500/15 text-teal-700 dark:text-teal-300',
              },
              {
                label: 'Pending Tasks',
                val: `${pendingTasksCount}`,
                mod: 'tasks' as AgriModuleId,
                icon: CalendarCheck,
                tone: 'border border-amber-200/80 bg-gradient-to-br from-amber-50 to-orange-50/70 text-amber-950 dark:border-amber-900/60 dark:from-amber-950/50 dark:to-orange-950/30 dark:text-amber-200',
                iconTone: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
              },
              {
                label: 'Workers Present',
                val: `${presentWorkers}/${data.workers.length}`,
                mod: 'labour' as AgriModuleId,
                icon: Users,
                tone: 'border border-sky-200/80 bg-gradient-to-br from-sky-50 to-indigo-50/70 text-sky-950 dark:border-sky-900/60 dark:from-sky-950/50 dark:to-indigo-950/30 dark:text-sky-200',
                iconTone: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
              },
              {
                label: `${summaryPeriod === 'yearly' ? `${selectedYear} Expenses` : 'Monthly Expenses'}`,
                val: `${currency}${totalExpenses.toLocaleString('en-IN')}`,
                mod: 'expenses' as AgriModuleId,
                icon: TrendingDown,
                tone: 'border border-rose-200/80 bg-gradient-to-br from-rose-50 to-pink-50/70 text-rose-950 dark:border-rose-900/60 dark:from-rose-950/50 dark:to-pink-950/30 dark:text-rose-200',
                iconTone: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
              },
              {
                label: `${summaryPeriod === 'yearly' ? `${selectedYear} Net Profit` : 'Monthly Balance'}`,
                val: `${currency}${netBalance.toLocaleString('en-IN')}`,
                mod: 'reports' as AgriModuleId,
                icon: TrendingUp,
                tone: 'border border-indigo-900/20 bg-gradient-to-br from-slate-900 via-indigo-950 to-teal-800 text-white shadow-sm',
                iconTone: 'bg-white/15 text-amber-300',
              },
            ].map((kpi) => (
              <motion.button
                key={kpi.label}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveModule(kpi.mod)}
                className={`flex flex-col justify-between rounded-2xl p-3.5 text-left shadow-2xs transition ${kpi.tone}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-wide opacity-80">
                    {kpi.label}
                  </p>
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${kpi.iconTone}`}>
                    <kpi.icon className="h-3.5 w-3.5" />
                  </span>
                </div>
                <p className="mt-2 text-lg font-extrabold tabular-nums sm:text-xl">
                  {kpi.val}
                </p>
              </motion.button>
            ))}
          </div>

          {/* Quick Crops Manager Directly on Farmer Dashboard */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-extrabold sm:text-base">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
                    <Sprout className="h-4 w-4" />
                  </span>
                  Farm Plots &amp; Active Crops ({totalAcres} Acres)
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  Tap any stage badge to advance growth, or add &amp; close crop cycles right from your dashboard
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDashAddCrop((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-bold shadow-2xs transition ${
                  showDashAddCrop
                    ? 'border border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    : 'bg-gradient-to-r from-slate-900 via-indigo-950 to-teal-800 text-white hover:opacity-95'
                }`}
              >
                {showDashAddCrop ? (
                  <>
                    <X className="h-3.5 w-3.5" /> Close Form
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" /> Add Crop
                  </>
                )}
              </button>
            </div>

            {showDashAddCrop && (
              <form
                onSubmit={addCrop}
                className="mb-4 grid grid-cols-2 gap-2.5 rounded-2xl border border-indigo-200 bg-gradient-to-br from-slate-50 to-indigo-50/40 p-3.5 sm:grid-cols-6 dark:border-indigo-900/60 dark:from-slate-800/80 dark:to-indigo-950/30"
              >
                <div className="col-span-2">
                  <label className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-500">
                    Crop Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Sugar Cane"
                    value={cropForm.name}
                    onChange={(e) => setCropForm({ ...cropForm, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-500">
                    Plot / Field *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Plot 6"
                    value={cropForm.field}
                    onChange={(e) => setCropForm({ ...cropForm, field: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-500">
                    Acres
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    placeholder="2"
                    value={cropForm.acres}
                    onChange={(e) => setCropForm({ ...cropForm, acres: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-500">
                    Sowing Date
                  </label>
                  <input
                    type="date"
                    title="Sowing Date"
                    value={cropForm.sowingDate}
                    onChange={(e) => setCropForm({ ...cropForm, sowingDate: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-500">
                    Harvest (+1 Yr Auto)
                  </label>
                  <input
                    type="date"
                    title="Harvest Date (leave blank for +1 year)"
                    value={cropForm.harvestDate}
                    onChange={(e) => setCropForm({ ...cropForm, harvestDate: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div className="col-span-2 flex gap-2 pt-1 sm:col-span-6">
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-gradient-to-r from-slate-900 via-indigo-950 to-teal-800 px-4 py-2 text-xs font-bold text-white shadow-xs hover:opacity-95"
                  >
                    Save Crop to Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDashAddCrop(false)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {data.crops.map((c) => {
                const isClosed = c.stage === 'Closed';
                const stageMeta = getStageMeta(c.stage);
                return (
                  <motion.div
                    key={`dash-crop-${c.id}`}
                    whileHover={{ y: -2 }}
                    className={`flex flex-col justify-between rounded-2xl border p-3.5 text-xs transition ${
                      isClosed
                        ? 'border-slate-200 bg-slate-100/70 opacity-75 dark:border-slate-800 dark:bg-slate-800/30'
                        : 'border-slate-200/90 bg-gradient-to-br from-white to-slate-50/90 shadow-2xs hover:border-teal-300 hover:shadow-sm dark:border-slate-800 dark:from-slate-900 dark:to-slate-800/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-lg dark:bg-slate-800">
                          {getCropEmoji(c.name)}
                        </span>
                        <div>
                          <p className={`text-sm font-extrabold ${isClosed ? 'line-through' : ''}`}>
                            {c.name}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {c.field} • <span className="font-bold text-slate-700 dark:text-slate-200">{c.acres} acres</span>
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => cycleCropStage(c.id)}
                        title="Tap to change crop stage"
                        className={`rounded-lg px-2.5 py-1 text-[10px] font-extrabold transition hover:scale-105 ${stageMeta.badge}`}
                      >
                        {c.stage}
                      </button>
                    </div>

                    {/* Visual Crop Lifecycle Progress Bar */}
                    <div className="mt-3">
                      <div className="mb-1 flex justify-between text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        <span>Sowed: {c.sowingDate}</span>
                        <span>Est. {c.expectedYieldKg.toLocaleString('en-IN')} kg</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700">
                        <div
                          style={{ width: `${stageMeta.progress}%` }}
                          className={`h-full rounded-full transition-all duration-300 ${stageMeta.barColor}`}
                        />
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 dark:border-slate-800">
                      <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        🌾 Harvest: {c.harvestDate}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleCloseCrop(c.id)}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                            isClosed
                              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                              : 'bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/50 dark:text-rose-300'
                          }`}
                        >
                          {isClosed ? 'Reopen' : 'Close Crop'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setData((d) => ({
                              ...d,
                              crops: d.crops.filter((x) => x.id !== c.id),
                            }))
                          }
                          aria-label={`Delete ${c.name}`}
                          className="rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Active Tasks Snapshot */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-bold">Today&apos;s Daily Farm Work</h3>
                <button
                  type="button"
                  onClick={() => setActiveModule('tasks')}
                  className="text-xs font-bold text-[#1B6B3A] hover:underline dark:text-emerald-400"
                >
                  Manage All →
                </button>
              </div>
              <div className="space-y-2">
                {data.tasks.slice(0, 4).map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/50"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold">{task.title}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {task.field} • {task.assignedTo}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => cycleTaskStatus(task.id)}
                      className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                        task.status === 'Done'
                          ? 'bg-emerald-100 text-emerald-800'
                          : task.status === 'In Progress'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {task.status}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Alerts & Irrigation Snapshot */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-bold">Irrigation &amp; Equipment Alerts</h3>
                <button
                  type="button"
                  onClick={() => setActiveModule('irrigation')}
                  className="text-xs font-bold text-[#1B6B3A] hover:underline dark:text-emerald-400"
                >
                  View Schedules →
                </button>
              </div>
              <div className="space-y-2 text-xs">
                {data.irrigations.map((ir) => (
                  <div
                    key={ir.id}
                    className="flex items-center justify-between rounded-xl border border-sky-100 bg-sky-50/60 px-3 py-2 dark:border-sky-900/50 dark:bg-sky-950/30"
                  >
                    <div>
                      <p className="font-bold text-sky-950 dark:text-sky-200">
                        💧 {ir.field} ({ir.crop})
                      </p>
                      <p className="text-[11px] text-sky-700 dark:text-sky-400">
                        {ir.method} • Next: {ir.nextTime}
                      </p>
                    </div>
                    <span className="rounded-lg bg-white px-2 py-1 text-[11px] font-bold text-sky-800 dark:bg-slate-900 dark:text-sky-300">
                      {ir.reminderOn ? '🔔 On' : 'Muted'}
                    </span>
                  </div>
                ))}
                {data.equipment
                  .filter((eq) => eq.status !== 'Active')
                  .map((eq) => (
                    <div
                      key={eq.id}
                      className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
                    >
                      <span>
                        🚜 <strong>{eq.name}</strong> — {eq.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveModule('equipment')}
                        className="text-[11px] font-bold underline"
                      >
                        Check
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* MODULE 2: CROP MANAGEMENT */}
      {activeModule === 'crops' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-extrabold">Crop Management (Sowing &amp; Harvest Tracker)</h3>
          <form onSubmit={addCrop} className="grid grid-cols-2 gap-2.5 sm:grid-cols-6">
            <input
              type="text"
              required
              placeholder="Crop Name *"
              value={cropForm.name}
              onChange={(e) => setCropForm({ ...cropForm, name: e.target.value })}
              className="col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="text"
              required
              placeholder="Field / Plot *"
              value={cropForm.field}
              onChange={(e) => setCropForm({ ...cropForm, field: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="number"
              step="0.5"
              placeholder="Acres"
              value={cropForm.acres}
              onChange={(e) => setCropForm({ ...cropForm, acres: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="date"
              title="Sowing Date"
              value={cropForm.sowingDate}
              onChange={(e) => setCropForm({ ...cropForm, sowingDate: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="date"
              title="Expected Harvest Date"
              value={cropForm.harvestDate}
              onChange={(e) => setCropForm({ ...cropForm, harvestDate: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="submit"
              className="col-span-2 flex items-center justify-center gap-1 rounded-xl bg-[#1B6B3A] px-4 py-2 text-xs font-bold text-white hover:bg-[#14522C] sm:col-span-6"
            >
              <Plus className="h-3.5 w-3.5" /> Add Crop
            </button>
          </form>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.crops.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-extrabold">{c.name}</p>
                    <p className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                      <MapPin className="h-3 w-3" /> {c.field} • {c.acres} acres
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => cycleCropStage(c.id)}
                    className="rounded-lg bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-900"
                  >
                    {c.stage}
                  </button>
                </div>
                <div className="mt-3 flex justify-between text-[11px] text-slate-600 dark:text-slate-300">
                  <span>Sowed: {c.sowingDate}</span>
                  <span>Harvest: {c.harvestDate}</span>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 dark:border-slate-700">
                  <span className="font-semibold">Est. Yield: {c.expectedYieldKg} kg</span>
                  <button
                    type="button"
                    onClick={() =>
                      setData((d) => ({ ...d, crops: d.crops.filter((x) => x.id !== c.id) }))
                    }
                    className="text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 3: DAILY FARM WORK */}
      {activeModule === 'tasks' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-extrabold">Daily Farm Work &amp; Schedules</h3>
          <form onSubmit={addTask} className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
            <input
              type="text"
              required
              placeholder="Task description *"
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="text"
              placeholder="Field / Plot"
              value={taskForm.field}
              onChange={(e) => setTaskForm({ ...taskForm, field: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="text"
              placeholder="Assigned Worker"
              value={taskForm.assignedTo}
              onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="submit"
              className="flex items-center justify-center gap-1 rounded-xl bg-[#1B6B3A] px-4 py-2 text-xs font-bold text-white sm:col-span-4"
            >
              <Plus className="h-3.5 w-3.5" /> Add Daily Task
            </button>
          </form>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.tasks.map((task) => (
              <div key={task.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{task.title}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {task.field} • {task.assignedTo} • Due: {task.dueDate}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => cycleTaskStatus(task.id)}
                    className={`rounded-xl px-3 py-1 font-bold ${
                      task.status === 'Done'
                        ? 'bg-emerald-100 text-emerald-800'
                        : task.status === 'In Progress'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {task.status}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setData((d) => ({ ...d, tasks: d.tasks.filter((x) => x.id !== task.id) }))
                    }
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 4: LABOUR MANAGEMENT */}
      {activeModule === 'labour' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-extrabold">Labour Management, Attendance &amp; Wages</h3>
            <span className="rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-[#1B6B3A] dark:bg-emerald-950/60 dark:text-emerald-300">
              Today&apos;s Payable Wages: {currency}
              {todayWagePayable.toLocaleString('en-IN')}
            </span>
          </div>

          <form onSubmit={addWorker} className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <input
              type="text"
              required
              placeholder="Worker Name *"
              value={workerForm.name}
              onChange={(e) => setWorkerForm({ ...workerForm, name: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="text"
              placeholder="Role (e.g., Harvesting)"
              value={workerForm.role}
              onChange={(e) => setWorkerForm({ ...workerForm, role: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="tel"
              placeholder="Mobile No."
              value={workerForm.phone}
              onChange={(e) => setWorkerForm({ ...workerForm, phone: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="number"
              placeholder="Daily Wage"
              value={workerForm.dailyWage}
              onChange={(e) => setWorkerForm({ ...workerForm, dailyWage: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="submit"
              className="col-span-2 flex items-center justify-center gap-1 rounded-xl bg-[#1B6B3A] px-4 py-2 text-xs font-bold text-white sm:col-span-4"
            >
              <Plus className="h-3.5 w-3.5" /> Add Farm Worker
            </button>
          </form>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.workers.map((w) => (
              <div key={w.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{w.name} — <span className="font-medium text-slate-500">{w.role}</span></p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Wage: {currency}{w.dailyWage}/day {w.phone ? `• 📞 ${w.phone}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => cycleAttendance(w.id)}
                    className={`rounded-xl px-3 py-1 font-bold ${
                      w.attendance === 'Present'
                        ? 'bg-emerald-100 text-emerald-800'
                        : w.attendance === 'Half-Day'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {w.attendance}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setData((d) => ({ ...d, workers: d.workers.filter((x) => x.id !== w.id) }))
                    }
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 5: EQUIPMENT MANAGEMENT */}
      {activeModule === 'equipment' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-extrabold">Equipment &amp; Maintenance Tracker</h3>
          <form onSubmit={addEquipment} className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <input
              type="text"
              required
              placeholder="Equipment Name *"
              value={equipForm.name}
              onChange={(e) => setEquipForm({ ...equipForm, name: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <select
              value={equipForm.type}
              onChange={(e) => setEquipForm({ ...equipForm, type: e.target.value as EquipmentItem['type'] })}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="Tractor">Tractor</option>
              <option value="Pump">Pump</option>
              <option value="Sprayer">Sprayer</option>
              <option value="Tools">Tools</option>
            </select>
            <input
              type="date"
              title="Last Service"
              value={equipForm.lastService}
              onChange={(e) => setEquipForm({ ...equipForm, lastService: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="date"
              title="Next Maintenance"
              value={equipForm.nextService}
              onChange={(e) => setEquipForm({ ...equipForm, nextService: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="submit"
              className="col-span-2 flex items-center justify-center gap-1 rounded-xl bg-[#1B6B3A] px-4 py-2 text-xs font-bold text-white sm:col-span-4"
            >
              <Plus className="h-3.5 w-3.5" /> Add Equipment
            </button>
          </form>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {data.equipment.map((eq) => (
              <div
                key={eq.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-extrabold">{eq.name}</p>
                    <p className="text-[11px] text-slate-500">{eq.type}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => cycleEquipStatus(eq.id)}
                    className={`rounded-lg px-2 py-1 text-[11px] font-bold ${
                      eq.status === 'Active'
                        ? 'bg-emerald-100 text-emerald-800'
                        : eq.status === 'Service Due'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {eq.status}
                  </button>
                </div>
                <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                  Last Service: {eq.lastService} • Next: {eq.nextService}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 6: EXPENSE TRACKING */}
      {activeModule === 'expenses' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-extrabold">Farm Expense Tracking (Seeds, Fertilizer, Labour, Fuel)</h3>
            <span className="rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-extrabold text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
              Total: {currency}{totalExpenses.toLocaleString('en-IN')}
            </span>
          </div>

          <form onSubmit={addExpense} className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <select
              value={expForm.category}
              onChange={(e) => setExpForm({ ...expForm, category: e.target.value as FarmExpense['category'] })}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            >
              {expenseCategories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Expense description *"
              value={expForm.title}
              onChange={(e) => setExpForm({ ...expForm, title: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="number"
              required
              placeholder={`Amount (${currency}) *`}
              value={expForm.amount}
              onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="date"
              value={expForm.date}
              onChange={(e) => setExpForm({ ...expForm, date: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="submit"
              className="col-span-2 flex items-center justify-center gap-1 rounded-xl bg-[#1B6B3A] px-4 py-2 text-xs font-bold text-white sm:col-span-4"
            >
              <Plus className="h-3.5 w-3.5" /> Record Farm Expense
            </button>
          </form>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.expenses.map((ex) => (
              <div key={ex.id} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                <div>
                  <span className="mr-2 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {ex.category}
                  </span>
                  <span className="font-bold">{ex.title}</span>
                  <span className="ml-2 text-[11px] text-slate-400">{ex.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-rose-600 tabular-nums">
                    {currency}{ex.amount.toLocaleString('en-IN')}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setData((d) => ({ ...d, expenses: d.expenses.filter((x) => x.id !== ex.id) }))
                    }
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 7: IRRIGATION MANAGEMENT */}
      {activeModule === 'irrigation' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-extrabold">Irrigation Watering Schedules &amp; Reminders</h3>
          <form onSubmit={addIrrigation} className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            <input
              type="text"
              required
              placeholder="Field / Plot *"
              value={irrForm.field}
              onChange={(e) => setIrrForm({ ...irrForm, field: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="text"
              required
              placeholder="Crop *"
              value={irrForm.crop}
              onChange={(e) => setIrrForm({ ...irrForm, crop: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <select
              value={irrForm.method}
              onChange={(e) => setIrrForm({ ...irrForm, method: e.target.value as IrrigationSchedule['method'] })}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="Drip">Drip</option>
              <option value="Sprinkler">Sprinkler</option>
              <option value="Flood">Flood</option>
            </select>
            <input
              type="text"
              placeholder="Frequency"
              value={irrForm.frequency}
              onChange={(e) => setIrrForm({ ...irrForm, frequency: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="text"
              placeholder="Next Time"
              value={irrForm.nextTime}
              onChange={(e) => setIrrForm({ ...irrForm, nextTime: e.target.value })}
              className="col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-xs sm:col-span-1 dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="submit"
              className="col-span-2 flex items-center justify-center gap-1 rounded-xl bg-[#1B6B3A] px-4 py-2 text-xs font-bold text-white sm:col-span-5"
            >
              <Plus className="h-3.5 w-3.5" /> Add Watering Schedule
            </button>
          </form>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {data.irrigations.map((ir) => (
              <div
                key={ir.id}
                className="rounded-2xl border border-sky-200 bg-sky-50/50 p-3.5 text-xs dark:border-sky-900/60 dark:bg-sky-950/30"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-extrabold">💧 {ir.field} — {ir.crop}</p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">
                      {ir.method} • {ir.frequency}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setData((d) => ({
                        ...d,
                        irrigations: d.irrigations.map((x) =>
                          x.id === ir.id ? { ...x, reminderOn: !x.reminderOn } : x,
                        ),
                      }))
                    }
                    className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold shadow-2xs dark:bg-slate-900"
                  >
                    {ir.reminderOn ? '🔔 Reminder On' : 'Muted'}
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-sky-200/70 pt-2 dark:border-sky-900">
                  <span className="text-[11px]">Next: <strong>{ir.nextTime}</strong> (Last: {ir.lastWatered})</span>
                  <button
                    type="button"
                    onClick={() =>
                      setData((d) => ({
                        ...d,
                        irrigations: d.irrigations.map((x) =>
                          x.id === ir.id
                            ? { ...x, lastWatered: new Date().toISOString().slice(0, 10) }
                            : x,
                        ),
                      }))
                    }
                    className="rounded-lg bg-sky-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-sky-700"
                  >
                    Mark Watered
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 8: FERTILIZER MANAGEMENT */}
      {activeModule === 'fertilizer' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-extrabold">Fertilizer &amp; Bio-Input Application Records</h3>
          <form onSubmit={addFertilizer} className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <input
              type="text"
              required
              placeholder="Crop *"
              value={fertForm.crop}
              onChange={(e) => setFertForm({ ...fertForm, crop: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="text"
              placeholder="Field / Plot"
              value={fertForm.field}
              onChange={(e) => setFertForm({ ...fertForm, field: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="text"
              required
              placeholder="Fertilizer / Compost *"
              value={fertForm.fertilizerName}
              onChange={(e) => setFertForm({ ...fertForm, fertilizerName: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="text"
              placeholder="Dosage (e.g., 50 kg/acre)"
              value={fertForm.dosage}
              onChange={(e) => setFertForm({ ...fertForm, dosage: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="date"
              value={fertForm.appliedDate}
              onChange={(e) => setFertForm({ ...fertForm, appliedDate: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="text"
              placeholder="Application notes"
              value={fertForm.notes}
              onChange={(e) => setFertForm({ ...fertForm, notes: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="submit"
              className="col-span-2 flex items-center justify-center gap-1 rounded-xl bg-[#1B6B3A] px-4 py-2 text-xs font-bold text-white sm:col-span-3"
            >
              <Plus className="h-3.5 w-3.5" /> Save Fertilizer Record
            </button>
          </form>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.fertilizers.map((f) => (
              <div key={f.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
                <div className="min-w-0 flex-1">
                  <p className="font-bold">
                    {f.fertilizerName} — <span className="text-[#1B6B3A] dark:text-emerald-400">{f.crop}</span> ({f.field})
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Dosage: {f.dosage} • Applied: {f.appliedDate} {f.notes ? `• ${f.notes}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setData((d) => ({ ...d, fertilizers: d.fertilizers.filter((x) => x.id !== f.id) }))
                  }
                  className="p-1 text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 9: MARKET PRICES */}
      {activeModule === 'market' && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-extrabold">Crop Market &amp; APMC Mandi Prices</h3>
            <button
              type="button"
              onClick={shareMandiOnWhatsApp}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-[#1ebe5d]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Share Prices on WhatsApp
            </button>
          </div>

          <form onSubmit={addMarketPrice} className="grid grid-cols-2 gap-2.5 sm:grid-cols-6">
            <input
              type="text"
              required
              placeholder="Crop *"
              value={mktForm.crop}
              onChange={(e) => setMktForm({ ...mktForm, crop: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="text"
              placeholder="Mandi / Market"
              value={mktForm.market}
              onChange={(e) => setMktForm({ ...mktForm, market: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="number"
              placeholder="Min /kg"
              value={mktForm.minPerKg}
              onChange={(e) => setMktForm({ ...mktForm, minPerKg: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="number"
              placeholder="Max /kg"
              value={mktForm.maxPerKg}
              onChange={(e) => setMktForm({ ...mktForm, maxPerKg: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="number"
              required
              placeholder="Modal /kg *"
              value={mktForm.modalPerKg}
              onChange={(e) => setMktForm({ ...mktForm, modalPerKg: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#1B6B3A] px-4 py-2 text-xs font-bold text-white"
            >
              + Add Rate
            </button>
          </form>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {data.marketPrices.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-extrabold">{m.crop}</p>
                    <p className="text-[11px] text-slate-500">{m.market}</p>
                  </div>
                  {m.trend === 'up' ? (
                    <TrendingUp className="h-4 w-4 text-emerald-600" />
                  ) : m.trend === 'down' ? (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  ) : null}
                </div>
                <p className="mt-2 text-lg font-extrabold text-[#1B6B3A] tabular-nums dark:text-emerald-400">
                  {currency}{m.modalPerKg}/kg
                </p>
                <p className="text-[11px] text-slate-500">
                  Range: {currency}{m.minPerKg} – {currency}{m.maxPerKg}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 10: REPORTS (INCOME, EXPENSES & PRODUCTIVITY) */}
      {activeModule === 'reports' && (
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold">
                {summaryPeriod === 'yearly'
                  ? `Yearly Harvest, Expenses & Profit (${selectedYear})`
                  : `Monthly Harvest, Expenses & Profit (${selectedMonth})`}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch between Yearly (annual once-a-year crop cycle) and Monthly farm totals, then export to Gmail or CSV
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={emailAgriReport}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B6B3A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#14522C]"
              >
                <Mail className="h-3.5 w-3.5" />
                Email Report (Gmail)
              </button>
              <button
                type="button"
                onClick={downloadAgriCsv}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold dark:border-slate-700"
              >
                <Download className="h-3.5 w-3.5" />
                CSV
              </button>
            </div>
          </div>

          {renderPeriodSwitcher()}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-emerald-50 p-4 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
              <p className="text-xs font-semibold">
                {summaryPeriod === 'yearly' ? `${selectedYear} Harvest Income` : 'Monthly Harvest Income'}
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums">
                {currency}{totalIncome.toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-[11px] opacity-80">
                Harvested Weight: {totalHarvestedKg.toLocaleString('en-IN')} kg
              </p>
            </div>
            <div className="rounded-2xl bg-rose-50 p-4 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
              <p className="text-xs font-semibold">
                {summaryPeriod === 'yearly' ? `${selectedYear} Farm Expenses` : 'Monthly Farm Expenses'}
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums">
                {currency}{totalExpenses.toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-[11px] opacity-80">
                {periodExpensesList.length} expense entries in period
              </p>
            </div>
            <div className="rounded-2xl bg-slate-900 p-4 text-white dark:bg-emerald-700">
              <p className="text-xs font-semibold opacity-80">
                {summaryPeriod === 'yearly' ? `${selectedYear} Net Profit` : 'Monthly Net Balance'}
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums">
                {currency}{netBalance.toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-[11px] opacity-80">
                {periodCrops.length} crops active/harvesting in {summaryPeriod === 'yearly' ? selectedYear : selectedMonth}
              </p>
            </div>
          </div>

          {/* Add Harvest Income */}
          <form onSubmit={addIncome} className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            <input
              type="text"
              required
              placeholder="Crop Sold *"
              value={incomeForm.crop}
              onChange={(e) => setIncomeForm({ ...incomeForm, crop: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="text"
              placeholder="Buyer / Mandi"
              value={incomeForm.buyer}
              onChange={(e) => setIncomeForm({ ...incomeForm, buyer: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="number"
              placeholder="Weight (kg)"
              value={incomeForm.weightKg}
              onChange={(e) => setIncomeForm({ ...incomeForm, weightKg: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="number"
              required
              placeholder={`Income (${currency}) *`}
              value={incomeForm.amount}
              onChange={(e) => setIncomeForm({ ...incomeForm, amount: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="submit"
              className="col-span-2 rounded-xl bg-[#1B6B3A] px-4 py-2 text-xs font-bold text-white sm:col-span-1"
            >
              + Add Income
            </button>
          </form>

          {/* Harvested & Yearly Crop Productivity Summary */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Yearly Once Crop &amp; Harvest Schedule ({periodCrops.length} in period)
              </h4>
              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                Harvested/Closed: {harvestedCrops.length}
              </span>
            </div>
            {periodCrops.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 px-3 py-3 text-xs text-slate-500 dark:border-slate-800">
                No crop sowing or harvest dates match {summaryPeriod === 'yearly' ? selectedYear : selectedMonth}. Switch period or view all plots on Farmer Dashboard.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {periodCrops.map((c) => (
                  <div
                    key={`rep-crop-${c.id}`}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold">{c.name}</span>
                      <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                        {c.stage}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      {c.field} • {c.acres} ac • Est. {c.expectedYieldKg.toLocaleString('en-IN')} kg
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      Sowed {c.sowingDate} → Harvest {c.harvestDate}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Expense Breakdown Bars */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              {summaryPeriod === 'yearly' ? `${selectedYear} Yearly` : `${selectedMonth} Monthly`} Expense Breakdown by Category
            </h4>
            {expenseCategories.map((cat) => {
              const catSum = periodExpensesList
                .filter((e) => e.category === cat)
                .reduce((s, e) => s + e.amount, 0);
              const pct = totalExpenses > 0 ? Math.round((catSum / totalExpenses) * 100) : 0;
              return (
                <div key={cat} className="space-y-1 text-xs">
                  <div className="flex justify-between font-semibold">
                    <span>{cat}</span>
                    <span className="tabular-nums">
                      {currency}{catSum.toLocaleString('en-IN')} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-[#1B6B3A] dark:bg-emerald-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
