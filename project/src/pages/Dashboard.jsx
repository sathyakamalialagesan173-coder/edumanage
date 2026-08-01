import { useMemo, useState } from 'react';
import {
  GraduationCap, Users, CalendarCheck, CalendarX, Wallet, Clock,
  TrendingUp, Building2, ArrowUpRight, ArrowDownRight,
} from 'lucide-react';
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { useFetch } from '@/hooks/useFetch';
import * as mockApi from '@/services/mockApi';
import { formatINR, formatINRCompact, formatPercent } from '@/utils/formatDate';
import { DEFAULT_DEPARTMENTS } from '@/utils/constants';
import Loader from '@/components/common/Loader';
import ErrorState from '@/components/common/ErrorState';

const CHART_COLORS = ['#2563eb', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#84cc16', '#f97316'];

function StatCard({ icon: Icon, label, value, sub, tone = 'primary', trend }) {
  const tones = {
    primary: 'bg-primary-50 text-primary-600',
    success: 'bg-success-50 text-success-600',
    warning: 'bg-warning-50 text-warning-600',
    danger: 'bg-danger-50 text-danger-600',
    secondary: 'bg-secondary-100 text-secondary-600',
  };
  return (
    <div className="card group p-5 transition hover:shadow-card-hover">
      <div className="flex items-start justify-between">
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${tones[tone]}`}>
          <Icon className="h-5 w-5" />
        </div>
        {trend != null && (
          <span className={`inline-flex items-center gap-0.5 text-xs font-medium ${trend >= 0 ? 'text-success-600' : 'text-danger-600'}`}>
            {trend >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="mt-4 text-2xl font-bold text-secondary-800">{value}</p>
      <p className="mt-0.5 text-sm font-medium text-secondary-500">{label}</p>
      {sub && <p className="mt-1 text-xs text-secondary-400">{sub}</p>}
    </div>
  );
}

function ChartCard({ title, subtitle, children, action }) {
  return (
    <div className="card p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-secondary-800">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-secondary-500">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading, error: statsError, refetch: refetchStats } = useFetch(['stats'], mockApi.getDashboardStats);
  const { data: monthly } = useFetch(['monthlyAttendance'], mockApi.getMonthlyAttendance);
  const { data: deptAttendance } = useFetch(['deptAttendance'], mockApi.getDepartmentWiseAttendance);
  const { data: deptFee } = useFetch(['deptFee'], mockApi.getDepartmentFeeSummary);

  const [selectedDepts, setSelectedDepts] = useState(['CSE', 'IT', 'ECE']);

  const comparisonData = useMemo(() => {
    if (!deptAttendance) return [];
    const months = (monthly || []).map((m) => m.month);
    return months.map((m, i) => {
      const row = { month: m };
      selectedDepts.forEach((d) => {
        const series = deptAttendance.find((x) => x.department === d);
        row[d] = series?.data?.[i]?.percentage ?? 0;
      });
      return row;
    });
  }, [deptAttendance, monthly, selectedDepts]);

  const deptFeeChart = (deptFee || []).map((d) => ({ ...d }));

  if (statsLoading) return <Loader fullPage label="Loading dashboard…" />;
  if (statsError) return <ErrorState message={statsError.message} onRetry={refetchStats} />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-secondary-800">Dashboard</h1>
        <p className="text-sm text-secondary-500">Overview of your institution's key metrics.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={GraduationCap} label="Total Students" value={stats.totalStudents} sub="Across all departments" tone="primary" trend={4} />
        <StatCard icon={Users} label="Total Teachers" value={stats.totalTeachers} sub="Faculty members" tone="secondary" trend={2} />
        <StatCard icon={CalendarCheck} label="Present Today" value={stats.presentToday} sub="Students above 75% attendance" tone="success" trend={3} />
        <StatCard icon={CalendarX} label="Absent Today" value={stats.absentToday} sub="Students below 75% attendance" tone="danger" trend={-1} />
        <StatCard icon={Wallet} label="Total Fee Collection" value={formatINR(stats.totalFeeCollection)} sub="Collected so far" tone="success" trend={6} />
        <StatCard icon={Clock} label="Pending Fees" value={formatINR(stats.pendingFees)} sub="Outstanding dues" tone="warning" trend={-2} />
      </div>

      {/* Overall monthly attendance */}
      <ChartCard
        title="Overall Monthly Attendance"
        subtitle="Attendance percentage across all students"
        action={
          <span className="inline-flex items-center gap-1 rounded-lg bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700">
            <TrendingUp className="h-3.5 w-3.5" /> Avg {monthly ? formatPercent(monthly.reduce((s, m) => s + m.percentage, 0) / monthly.length) : '—'}
          </span>
        }
      >
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthly || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="attGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis domain={[60, 100]} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13 }}
                formatter={(v) => [`${v}%`, 'Attendance']}
              />
              <Area type="monotone" dataKey="percentage" stroke="#2563eb" strokeWidth={2.5} fill="url(#attGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      {/* Department-wise attendance comparison */}
      <ChartCard
        title="Department-wise Monthly Attendance"
        subtitle="Compare attendance trends across departments"
        action={
          <div className="flex flex-wrap items-center gap-1.5">
            {DEFAULT_DEPARTMENTS.map((d) => {
              const active = selectedDepts.includes(d);
              return (
                <button
                  key={d}
                  onClick={() =>
                    setSelectedDepts((prev) =>
                      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
                    )
                  }
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                    active ? 'bg-primary-600 text-white' : 'bg-secondary-100 text-secondary-600 hover:bg-secondary-200'
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>
        }
      >
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={comparisonData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis domain={[60, 100]} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13 }} formatter={(v) => `${v}%`} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              {selectedDepts.map((d, i) => (
                <Line key={d} type="monotone" dataKey={d} stroke={CHART_COLORS[i % CHART_COLORS.length]} strokeWidth={2} dot={{ r: 3 }} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      {/* Department fee summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ChartCard title="Department-wise Fee Collection" subtitle="Collected vs pending by department">
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptFeeChart} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="department" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => formatINRCompact(v)} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13 }} formatter={(v) => formatINR(v)} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="collected" name="Collected" fill="#22c55e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pending" name="Pending" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        <div className="card p-5">
          <div className="mb-4 flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary-600" />
            <h3 className="text-base font-semibold text-secondary-800">Fee Summary</h3>
          </div>
          <div className="space-y-3">
            {(deptFee || []).map((d) => (
              <div key={d.department} className="flex items-center justify-between rounded-lg border border-secondary-100 px-3 py-2.5">
                <span className="text-sm font-medium text-secondary-700">{d.department}</span>
                <div className="text-right">
                  <p className="text-sm font-semibold text-success-600">{formatINRCompact(d.collected)}</p>
                  <p className="text-xs text-warning-600">{formatINRCompact(d.pending)} pending</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
