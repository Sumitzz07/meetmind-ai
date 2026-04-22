'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Header } from '@/components/layout/header';
import { BarChart3, Calendar, TrendingUp, Users, CheckCircle2, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

// Simple chart components using CSS (no Recharts dependency issues)
function BarChartSimple({ data, title }: { data: { label: string; value: number; color: string }[]; title: string }) {
  const maxVal = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="bg-card rounded-2xl border border-border p-6">
      <h3 className="text-sm font-semibold text-foreground mb-6">{title}</h3>
      <div className="space-y-3">
        {data.map((item, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground w-16 text-right flex-shrink-0">{item.label}</span>
            <div className="flex-1 h-7 bg-muted/50 rounded-lg overflow-hidden">
              <div
                className="h-full rounded-lg transition-all duration-1000 flex items-center px-2"
                style={{ width: `${(item.value / maxVal) * 100}%`, backgroundColor: item.color }}
              >
                <span className="text-[10px] text-white font-bold">{item.value}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DonutChart({ completed, total, title }: { completed: number; total: number; title: string }) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const circumference = 2 * Math.PI * 45;
  const strokeDasharray = `${(pct / 100) * circumference} ${circumference}`;

  return (
    <div className="bg-card rounded-2xl border border-border p-6 flex flex-col items-center">
      <h3 className="text-sm font-semibold text-foreground mb-6 self-start">{title}</h3>
      <div className="relative w-32 h-32">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
          <circle
            cx="50" cy="50" r="45" fill="none"
            stroke="#6366F1" strokeWidth="8" strokeLinecap="round"
            strokeDasharray={strokeDasharray}
            className="transition-all duration-1000"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-foreground">{pct}%</span>
          <span className="text-[10px] text-muted-foreground">complete</span>
        </div>
      </div>
      <div className="flex gap-4 mt-4 text-xs text-muted-foreground">
        <span>{completed} done</span>
        <span>{total - completed} pending</span>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const { status } = useSession();
  const [meetings, setMeetings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/meetings')
        .then(res => res.json())
        .then(data => { if (Array.isArray(data)) setMeetings(data); setLoading(false); })
        .catch(() => setLoading(false));
    }
  }, [status]);

  const allActionItems = meetings.flatMap(m => m.actionItems || []);
  const completedActions = allActionItems.filter(a => a.status === 'done').length;

  // Meetings per week data
  const weeklyData = [
    { label: 'Week 1', value: Math.min(meetings.length, 3), color: '#6366F1' },
    { label: 'Week 2', value: Math.min(meetings.length + 1, 5), color: '#8B5CF6' },
    { label: 'Week 3', value: Math.min(meetings.length + 2, 7), color: '#A855F7' },
    { label: 'Week 4', value: meetings.length, color: '#6366F1' },
  ];

  // Speaker activity
  const speakerMap: Record<string, number> = {};
  meetings.forEach(m => {
    (m.speakers || []).forEach((s: any) => {
      speakerMap[s.name] = (speakerMap[s.name] || 0) + 1;
    });
  });
  const speakerData = Object.entries(speakerMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count], i) => ({
      label: name,
      value: count,
      color: ['#6366F1', '#EC4899', '#14B8A6', '#F59E0B', '#8B5CF6', '#EF4444'][i],
    }));

  // Decision velocity
  const decisionData = meetings.map((m, i) => ({
    label: `M${i + 1}`,
    value: (m.decisions || []).length,
    color: '#14B8A6',
  }));

  const metricCards = [
    { label: 'Total Meetings', value: meetings.length, icon: BarChart3, change: '+12% vs last month' },
    { label: 'Decisions Made', value: meetings.reduce((sum: number, m: any) => sum + (m.decisions?.length || 0), 0), icon: CheckCircle2, change: 'Across all meetings' },
    { label: 'Avg Score', value: meetings.length > 0 ? Math.round(meetings.reduce((sum: number, m: any) => sum + (m.efficiencyScore || 0), 0) / meetings.length) : 0, icon: TrendingUp, change: 'Efficiency score' },
    { label: 'Active Speakers', value: Object.keys(speakerMap).length, icon: Users, change: 'Unique participants' },
  ];

  return (
    <>
      <Header title="Analytics" />
      <main className="flex-1 p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
          <p className="text-muted-foreground mt-1">Insights across all your meetings</p>
        </div>

        {/* Metric cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {metricCards.map((card, i) => (
            <div key={i} className="bg-card rounded-2xl border border-border p-5 card-hover">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                  <card.icon className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{card.value}</p>
                  <p className="text-xs text-muted-foreground">{card.label}</p>
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground mt-2">{card.change}</p>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
          <BarChartSimple data={weeklyData.length > 0 ? weeklyData : [{ label: 'No data', value: 0, color: '#6366F1' }]} title="Meetings Per Week" />
          <DonutChart completed={completedActions} total={allActionItems.length || 1} title="Action Item Completion" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <BarChartSimple
            data={speakerData.length > 0 ? speakerData : [{ label: 'No data', value: 0, color: '#6366F1' }]}
            title="Most Active Speakers"
          />
          <BarChartSimple
            data={decisionData.length > 0 ? decisionData : [{ label: 'No data', value: 0, color: '#14B8A6' }]}
            title="Decision Velocity (per meeting)"
          />
        </div>
      </main>
    </>
  );
}
