'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/header';
import Link from 'next/link';
import {
  Mic, CheckCircle2, Clock, Zap, ArrowRight, Upload,
  Eye, Share2, Trash2, MoreHorizontal, FileText, TrendingUp
} from 'lucide-react';
import { cn, formatDate, getStatusColor, formatDuration } from '@/lib/utils';

interface Meeting {
  id: string;
  title: string;
  type: string | null;
  status: string;
  duration: number | null;
  createdAt: string;
  efficiencyScore: number | null;
  speakers: { name: string }[];
  actionItems: { status: string }[];
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login');
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/meetings')
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) setMeetings(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [status]);

  const totalMeetings = meetings.length;
  const actionItems = meetings.flatMap(m => m.actionItems || []);
  const completedActions = actionItems.filter(a => a.status === 'done').length;
  const pendingActions = actionItems.length - completedActions;
  const avgDuration = meetings.length > 0
    ? Math.round(meetings.reduce((sum, m) => sum + (m.duration || 0), 0) / meetings.length)
    : 0;
  const timeSaved = totalMeetings * 12; // Estimate 12 min saved per meeting

  const metricCards = [
    { label: 'Total Meetings', value: totalMeetings, icon: Mic, color: 'from-indigo-500 to-blue-500', change: '+3 this week' },
    { label: 'Action Items', value: `${completedActions}/${actionItems.length}`, icon: CheckCircle2, color: 'from-emerald-500 to-teal-500', change: `${pendingActions} pending` },
    { label: 'Avg Duration', value: avgDuration > 0 ? formatDuration(avgDuration) : '—', icon: Clock, color: 'from-amber-500 to-orange-500', change: 'Per meeting' },
    { label: 'Time Saved', value: timeSaved > 0 ? `${timeSaved}m` : '—', icon: Zap, color: 'from-purple-500 to-pink-500', change: 'This month' },
  ];

  if (status === 'loading' || loading) {
    return (
      <>
        <Header title="Dashboard" />
        <main className="flex-1 p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 rounded-2xl skeleton" />
            ))}
          </div>
          <div className="h-96 rounded-2xl skeleton" />
        </main>
      </>
    );
  }

  return (
    <>
      <Header title="Dashboard" />
      <main className="flex-1 p-6">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">
            Welcome back, {session?.user?.name?.split(' ')[0] || 'there'} 👋
          </h1>
          <p className="text-muted-foreground mt-1">Here&apos;s what&apos;s happening with your meetings</p>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {metricCards.map((card, i) => (
            <div
              key={i}
              className="relative overflow-hidden rounded-2xl bg-card border border-border p-5 card-hover"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">{card.label}</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{card.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{card.change}</p>
                </div>
                <div className={cn('w-11 h-11 rounded-xl bg-gradient-to-br flex items-center justify-center', card.color)}>
                  <card.icon className="w-5 h-5 text-white" />
                </div>
              </div>
              <div className={cn('absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r', card.color)} />
            </div>
          ))}
        </div>

        {/* Recent Meetings */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <h3 className="text-lg font-semibold text-foreground">Recent Meetings</h3>
            <Link
              href="/dashboard/upload"
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-medium hover:from-indigo-600 hover:to-purple-700 transition-all shadow-lg shadow-indigo-500/20"
            >
              <Upload className="w-4 h-4" /> New Meeting
            </Link>
          </div>

          {meetings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-6">
              <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">No meetings yet</h3>
              <p className="text-muted-foreground text-center max-w-sm mb-6">
                Upload your first meeting transcript or paste it directly to get AI-powered analysis.
              </p>
              <Link
                href="/dashboard/upload"
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium hover:from-indigo-600 hover:to-purple-700 transition-all shadow-lg shadow-indigo-500/20"
              >
                <Upload className="w-4 h-4" /> Upload Your First Meeting
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    <th className="px-6 py-3">Title</th>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Duration</th>
                    <th className="px-6 py-3">Participants</th>
                    <th className="px-6 py-3">Score</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {meetings.map((meeting) => (
                    <tr key={meeting.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <Link href={`/dashboard/meetings/${meeting.id}`} className="font-medium text-foreground hover:text-indigo-400 transition-colors">
                          {meeting.title}
                        </Link>
                        {meeting.type && (
                          <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                            {meeting.type}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{formatDate(meeting.createdAt)}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{meeting.duration ? formatDuration(meeting.duration) : '—'}</td>
                      <td className="px-6 py-4">
                        <div className="flex -space-x-2">
                          {meeting.speakers?.slice(0, 3).map((s, i) => (
                            <div key={i} className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-[10px] font-bold border-2 border-card">
                              {s.name.substring(0, 2).toUpperCase()}
                            </div>
                          ))}
                          {meeting.speakers?.length > 3 && (
                            <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold text-muted-foreground border-2 border-card">
                              +{meeting.speakers.length - 3}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {meeting.efficiencyScore && (
                          <div className="flex items-center gap-1.5">
                            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-sm font-medium text-foreground">{meeting.efficiencyScore}</span>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn('text-xs px-2.5 py-1 rounded-full border font-medium', getStatusColor(meeting.status))}>
                          {meeting.status.charAt(0).toUpperCase() + meeting.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <Link href={`/dashboard/meetings/${meeting.id}`} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" title="View">
                            <Eye className="w-4 h-4" />
                          </Link>
                          <button className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" title="Share">
                            <Share2 className="w-4 h-4" />
                          </button>
                          <button
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors"
                            title="Delete"
                            onClick={async () => {
                              if (confirm('Delete this meeting?')) {
                                await fetch(`/api/meetings/${meeting.id}`, { method: 'DELETE' });
                                setMeetings(prev => prev.filter(m => m.id !== meeting.id));
                              }
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
