import React, { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { reportsService } from '../../services/crudService';
import { PageHeader } from '../../components/common/PageHeader';
import { ErrorBanner, LoadingSpinner } from '../../components/common/EmptyState';

export function ReportsPage() {
  const [data, setData] = useState(null);
  const [range, setRange] = useState('6m');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setData(await reportsService.get({ range }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [range]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Track registrations, top articles, popular cattle breeds, calculator runs, video views, and farmer submissions."
        breadcrumb={['Analytics', 'Reports']}
        extra={
          <select value={range} onChange={(e) => setRange(e.target.value)} className="hm-input w-auto py-1.5 text-xs font-semibold">
            <option value="30d">Last 30 days</option>
            <option value="3m">Last 3 months</option>
            <option value="6m">Last 6 months</option>
            <option value="1y">Last 12 months</option>
          </select>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="hm-card p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#155B35]">User Registration Statistics</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.userRegistrations}>
                <CartesianGrid strokeDasharray="3 3" stroke="#efe9d9" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="users" stroke="#155B35" fill="#68A832" fillOpacity={0.25} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="hm-card p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#155B35]">Farm Calculator Usage</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.calculatorUsage}>
                <CartesianGrid strokeDasharray="3 3" stroke="#efe9d9" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="runs" stroke="#d9a83c" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="hm-card p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#155B35]">Popular Cattle Breeds</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.popularBreeds} layout="vertical" margin={{ left: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#efe9d9" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="nameEn" type="category" width={110} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="popularity" fill="#155B35" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="hm-card p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#155B35]">Most Viewed Articles &amp; Videos</h2>
          <div className="space-y-2.5 text-xs">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#68A832]">Top Guides</div>
            {data.topArticles.slice(0, 3).map((a) => (
              <div key={a.id} className="flex justify-between border-b border-[#efe9d9] pb-1.5">
                <span className="truncate font-medium text-[#26332A]">{a.titleEn}</span>
                <span className="font-bold text-[#155B35] tabular-nums">{a.views}</span>
              </div>
            ))}
            <div className="pt-2 text-[11px] font-semibold uppercase tracking-wide text-[#d9a83c]">Top Videos</div>
            {data.topVideos.slice(0, 3).map((v) => (
              <div key={v.id} className="flex justify-between border-b border-[#efe9d9] pb-1.5">
                <span className="truncate font-medium text-[#26332A]">{v.title}</span>
                <span className="font-bold text-[#155B35] tabular-nums">{v.views}</span>
              </div>
            ))}
            <div className="pt-2 text-[11px] text-[#5c6b60]">
              Total Farmer Survey Submissions: <strong className="text-[#155B35]">{data.surveyCount}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
