'use client';

import { useEffect, useState, use } from 'react';
import {
  Sparkles, Users, CheckCircle2, ListTodo, FileText,
  ChevronDown, ChevronUp, Search, Tag, Clock, TrendingUp,
  Brain, Calendar, ArrowLeft
} from 'lucide-react';
import { cn, getInitials, getPriorityColor, speakerColors, formatDate } from '@/lib/utils';
import Link from 'next/link';

interface MeetingData {
  id: string;
  title: string;
  type: string;
  createdAt: string;
  efficiencyScore: number;
  summary: { tldr: string; executiveBullets: string; fullSummary: string; meetingType: string; tags: string };
  speakers: { id: string; name: string; inferredRole: string; topicsOwned: string; speakingTimePct: number }[];
  decisions: { id: string; decision: string; madeBy: string; rationale: string; timestamp: string }[];
  actionItems: { id: string; task: string; assignedTo: string; dueDate: string; priority: string; status: string }[];
  rawTranscript: string;
}

export default function SharedMeetingPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const [meeting, setMeeting] = useState<MeetingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('summary');
  const [expandedSummary, setExpandedSummary] = useState(false);

  useEffect(() => {
    fetch(`/api/shared/${token}`)
      .then(res => res.json())
      .then(data => { setMeeting(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!meeting) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <Brain className="w-12 h-12 text-muted-foreground mb-4" />
        <h1 className="text-xl font-bold text-foreground mb-2">Meeting not found</h1>
        <p className="text-muted-foreground">This shared link may have expired or been removed.</p>
      </div>
    );
  }

  const bullets = (() => { try { return JSON.parse(meeting.summary.executiveBullets); } catch { return []; } })();
  const tags = (() => { try { return JSON.parse(meeting.summary.tags); } catch { return []; } })();

  const tabs = [
    { key: 'summary', label: 'Summary', icon: Sparkles },
    { key: 'speakers', label: 'Speakers', icon: Users },
    { key: 'decisions', label: 'Decisions', icon: CheckCircle2 },
    { key: 'actions', label: 'Actions', icon: ListTodo },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <Brain className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-foreground">MeetMind AI</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">Shared Meeting</span>
        </div>
        <Link href="/login" className="text-sm text-indigo-400 hover:text-indigo-300">Sign in</Link>
      </header>

      <main className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-bold text-foreground mb-2">{meeting.title}</h1>
        <div className="flex items-center gap-3 mb-6 text-sm text-muted-foreground">
          <span>{formatDate(meeting.createdAt)}</span>
          {meeting.summary.meetingType && (
            <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs">
              {meeting.summary.meetingType}
            </span>
          )}
          {meeting.efficiencyScore && (
            <span className="flex items-center gap-1 text-emerald-400">
              <TrendingUp className="w-3 h-3" /> {meeting.efficiencyScore}/100
            </span>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-muted/50 rounded-xl mb-6">
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all',
                activeTab === tab.key ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <tab.icon className="w-4 h-4" /> {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'summary' && (
          <div className="space-y-6 animate-fade-in">
            <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">TL;DR</span>
              </div>
              <p className="text-lg text-foreground font-medium leading-relaxed">{meeting.summary.tldr}</p>
            </div>
            <div className="bg-card rounded-2xl border border-border p-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Executive Summary</h3>
              <ul className="space-y-3">
                {(bullets as string[]).map((b: string, i: number) => (
                  <li key={i} className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs text-indigo-400 font-bold">{i + 1}</span>
                    </div>
                    <p className="text-foreground">{b}</p>
                  </li>
                ))}
              </ul>
            </div>
            {tags.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                <Tag className="w-4 h-4 text-muted-foreground" />
                {(tags as string[]).map((tag: string, i: number) => (
                  <span key={i} className="text-xs px-3 py-1 rounded-full bg-muted text-muted-foreground">{tag}</span>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'speakers' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
            {meeting.speakers.map((s, i) => {
              const topics = (() => { try { return JSON.parse(s.topicsOwned); } catch { return []; } })();
              const color = speakerColors[i % speakerColors.length];
              return (
                <div key={s.id} className="bg-card rounded-2xl border border-border p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold" style={{ backgroundColor: color + '30', color }}>
                      {getInitials(s.name)}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground">{s.name}</h3>
                      <span className="text-sm text-muted-foreground">{s.inferredRole}</span>
                      <div className="mt-3">
                        <div className="flex justify-between text-xs text-muted-foreground mb-1">
                          <span>Speaking time</span><span>{s.speakingTimePct}%</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${s.speakingTimePct}%`, backgroundColor: color }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'decisions' && (
          <div className="space-y-4 animate-fade-in">
            {meeting.decisions.map(d => (
              <div key={d.id} className="bg-card rounded-2xl border border-border p-5">
                <p className="font-medium text-foreground">{d.decision}</p>
                <div className="flex items-center gap-3 mt-3">
                  <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400">Made by: {d.madeBy}</span>
                  {d.timestamp && <span className="text-xs text-muted-foreground"><Clock className="w-3 h-3 inline mr-1" />{d.timestamp}</span>}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'actions' && (
          <div className="space-y-3 animate-fade-in">
            {meeting.actionItems.map(item => (
              <div key={item.id} className="bg-card rounded-2xl border border-border p-5">
                <p className="font-medium text-foreground mb-3">{item.task}</p>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-xs text-muted-foreground">👤 {item.assignedTo}</span>
                  {item.dueDate && <span className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3" />{item.dueDate}</span>}
                  <span className={cn('text-[10px] px-2 py-0.5 rounded-full border font-medium', getPriorityColor(item.priority))}>{item.priority}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
