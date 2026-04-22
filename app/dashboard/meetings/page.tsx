'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Header } from '@/components/layout/header';
import Link from 'next/link';
import { Upload, Eye, Trash2, Clock, TrendingUp, Mic } from 'lucide-react';
import { cn, formatDate, formatDuration, getStatusColor } from '@/lib/utils';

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

export default function MeetingsPage() {
  const { status } = useSession();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/meetings')
        .then(res => res.json())
        .then(data => { if (Array.isArray(data)) setMeetings(data); setLoading(false); })
        .catch(() => setLoading(false));
    }
  }, [status]);

  const handleDelete = async (id: string) => {
    if (confirm('Delete this meeting?')) {
      await fetch(`/api/meetings/${id}`, { method: 'DELETE' });
      setMeetings(prev => prev.filter(m => m.id !== id));
    }
  };

  return (
    <>
      <Header title="My Meetings" />
      <main className="flex-1 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">My Meetings</h1>
            <p className="text-muted-foreground mt-1">{meetings.length} meetings processed</p>
          </div>
          <Link
            href="/dashboard/upload"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-medium hover:from-indigo-600 hover:to-purple-700 shadow-lg shadow-indigo-500/20"
          >
            <Upload className="w-4 h-4" /> New Meeting
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => <div key={i} className="h-48 skeleton rounded-2xl" />)}
          </div>
        ) : meetings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Mic className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No meetings yet</h3>
            <p className="text-muted-foreground mb-6">Upload your first meeting to get started</p>
            <Link href="/dashboard/upload" className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium">
              Upload Meeting
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {meetings.map(meeting => (
              <Link
                key={meeting.id}
                href={`/dashboard/meetings/${meeting.id}`}
                className="bg-card rounded-2xl border border-border p-5 card-hover block"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-foreground text-sm line-clamp-2 flex-1">{meeting.title}</h3>
                  <span className={cn('text-[10px] px-2 py-0.5 rounded-full border font-medium ml-2 flex-shrink-0', getStatusColor(meeting.status))}>
                    {meeting.status}
                  </span>
                </div>
                {meeting.type && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    {meeting.type}
                  </span>
                )}
                <div className="flex items-center gap-4 mt-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {formatDate(meeting.createdAt)}</span>
                  {meeting.duration && <span>{formatDuration(meeting.duration)}</span>}
                  {meeting.efficiencyScore && (
                    <span className="flex items-center gap-1 text-emerald-400"><TrendingUp className="w-3 h-3" /> {meeting.efficiencyScore}</span>
                  )}
                </div>
                <div className="flex items-center justify-between mt-4">
                  <div className="flex -space-x-1.5">
                    {meeting.speakers?.slice(0, 4).map((s, i) => (
                      <div key={i} className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-[8px] font-bold border border-card">
                        {s.name.substring(0, 2).toUpperCase()}
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={(e) => { e.preventDefault(); handleDelete(meeting.id); }}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
