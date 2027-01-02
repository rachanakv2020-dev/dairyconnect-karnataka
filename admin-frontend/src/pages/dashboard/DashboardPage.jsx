import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BookOpen,
  ClipboardList,
  Clock,
  HeartPulse,
  Landmark,
  Leaf,
  Plus,
  Sparkles,
  Users,
  Video,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { dashboardService } from '../../services/crudService';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge, statusTone } from '../../components/common/Badge';
import { ErrorBanner, LoadingSpinner } from '../../components/common/EmptyState';
import { formatDate } from '../../utils/formatters';

export function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setData(await dashboardService.getSummary());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <LoadingSpinner label="Loading HasuMitra overview…" />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;
  if (!data) return null;

  const { stats } = data;
  const kpis = [
    { label: 'Registered Users', val: stats.totalUsers, icon: Users, to: '/users', tone: 'bg-[#155B35]/10 text-[#155B35]' },
    { label: 'Published Articles', val: stats.publishedArticles, icon: BookOpen, to: '/guides', tone: 'bg-[#68A832]/15 text-[#376314]' },
    { label: 'Cattle Breeds', val: stats.totalBreeds, icon: Sparkles, to: '/breeds', tone: 'bg-[#F2C45B]/30 text-[#705008]' },
    { label: 'Feeding Guides', val: stats.totalFeedingGuides, icon: Leaf, to: '/feeding', tone: 'bg-[#68A832]/15 text-[#376314]' },
    { label: 'Healthcare Articles', val: stats.totalHealthcareArticles, icon: HeartPulse, to: '/healthcare', tone: 'bg-rose-50 text-rose-700' },
    { label: 'Farmer Videos', val: stats.totalVideos, icon: Video, to: '/farmer-stories', tone: 'bg-[#155B35]/10 text-[#155B35]' },
    { label: 'Pending Approvals', val: stats.pendingApprovals, icon: Clock, to: '/farmer-stories', tone: 'bg-[#F2C45B]/45 text-[#6e5008]' },
    { label: 'Farmer Submissions', val: stats.totalSurveySubmissions, icon: ClipboardList, to: '/surveys', tone: 'bg-sky-50 text-sky-700' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Overview"
        subtitle="Monitor HasuMitra users, bilingual dairy content, pending reviews, and platform activity."
        breadcrumb={['Dashboard']}
        extra={
          <div className="flex flex-wrap gap-2">
            <Link to="/guides" className="inline-flex items-center gap-1.5 rounded-xl bg-[#155B35] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0F4427]">
              <Plus className="h-3.5 w-3.5 text-[#F2C45B]" /> Add Guide
            </Link>
            <Link to="/breeds" className="inline-flex items-center gap-1.5 rounded-xl border border-[#ddd4be] bg-white px-3.5 py-2 text-xs font-semibold text-[#155B35] hover:bg-[#FFF8E8]">
              <Sparkles className="h-3.5 w-3.5 text-[#68A832]" /> Manage Breeds
            </Link>
            <Link to="/schemes" className="inline-flex items-center gap-1.5 rounded-xl border border-[#ddd4be] bg-white px-3.5 py-2 text-xs font-semibold text-[#155B35] hover:bg-[#FFF8E8]">
              <Landmark className="h-3.5 w-3.5 text-[#d9a83c]" /> Update Schemes
            </Link>
          </div>
        }
      />

      {/* 8 Summary KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              to={kpi.to}
              className="hm-card p-5 transition hover:border-[#68A832] hover:shadow-md flex items-start justify-between gap-3"
            >
              <div>
                <div className="text-xs font-medium text-[#5c6b60]">{kpi.label}</div>
                <div className="mt-2 text-3xl font-extrabold tabular-nums text-[#26332A]">{kpi.val}</div>
              </div>
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${kpi.tone}`}>
                <Icon className="h-5 w-5" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="hm-card p-5 space-y-3">
          <div>
            <h2 className="text-sm font-bold text-[#155B35]">User Registrations</h2>
            <p className="text-xs text-[#5c6b60]">Monthly farmer account growth (preview trend)</p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.userRegistrations}>
                <CartesianGrid strokeDasharray="3 3" stroke="#efe9d9" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#5c6b60' }} />
                <YAxis tick={{ fontSize: 11, fill: '#5c6b60' }} />
                <Tooltip />
                <Area type="monotone" dataKey="users" stroke="#155B35" strokeWidth={2.5} fill="#68A832" fillOpacity={0.22} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="hm-card p-5 space-y-3">
          <div>
            <h2 className="text-sm font-bold text-[#155B35]">Content Publishing Activity</h2>
            <p className="text-xs text-[#5c6b60]">Published bilingual articles & guides per month</p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.publishingActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#efe9d9" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#5c6b60' }} />
                <YAxis tick={{ fontSize: 11, fill: '#5c6b60' }} />
                <Tooltip />
                <Bar dataKey="published" fill="#155B35" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Pending Approvals + Recent Articles + Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Pending Approvals */}
        <div className="hm-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#155B35]">Pending Approvals</h2>
            <Badge tone="gold">{data.pendingItems.length}</Badge>
          </div>
          {data.pendingItems.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#5c6b60]">No items waiting for review.</p>
          ) : (
            <div className="space-y-2.5">
              {data.pendingItems.map((item) => (
                <Link
                  key={item.id}
                  to={item.route}
                  className="block rounded-xl border border-[#efe9d9] bg-[#FFFCF4] p-3 hover:border-[#68A832]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wide text-[#68A832]">{item.type}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#5c6b60]" />
                  </div>
                  <div className="mt-1 line-clamp-1 text-xs font-semibold text-[#26332A]">{item.title}</div>
                  <div className="text-[11px] text-[#5c6b60]">{item.meta}</div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recently Added Articles */}
        <div className="hm-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#155B35]">Recently Added Articles</h2>
            <Link to="/guides" className="text-xs font-semibold text-[#68A832] hover:underline">View all</Link>
          </div>
          <div className="space-y-2.5">
            {data.recentArticles.map((art) => (
              <div key={art.id} className="flex items-start justify-between gap-2 border-b border-[#efe9d9] pb-2.5 last:border-0 last:pb-0">
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-[#26332A]">{art.titleEn}</div>
                  <div className="truncate text-[11px] text-[#5c6b60]">{art.category} • {formatDate(art.updatedAt)}</div>
                </div>
                <Badge tone={statusTone(art.status)}>{art.status}</Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Admin Activity */}
        <div className="hm-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#155B35]">Recent Admin Activity</h2>
            <Activity className="h-4 w-4 text-[#68A832]" />
          </div>
          <div className="space-y-2.5">
            {data.recentActivities.map((act) => (
              <div key={act.id} className="border-b border-[#efe9d9] pb-2.5 last:border-0 last:pb-0 text-xs">
                <div className="font-semibold text-[#26332A]">{act.action}: {act.target}</div>
                <div className="text-[11px] text-[#5c6b60]">{act.actor} ({act.role}) • {act.time}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
