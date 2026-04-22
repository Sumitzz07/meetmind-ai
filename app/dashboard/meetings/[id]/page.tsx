'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/header';
import Link from 'next/link';
import {
  FileText, Users, CheckCircle2, ListTodo, MessageSquare,
  ChevronDown, ChevronUp, Search, Copy, Download, Share2,
  ArrowLeft, Tag, Clock, TrendingUp, Sparkles, Filter,
  LayoutGrid, Table, GripVertical, Calendar, AlertCircle
} from 'lucide-react';
import { cn, getInitials, getPriorityColor, speakerColors, formatDate } from '@/lib/utils';

interface MeetingData {
  id: string;
  title: string;
  type: string;
  status: string;
  rawTranscript: string;
  duration: number;
  efficiencyScore: number;
  createdAt: string;
  summary: {
    tldr: string;
    executiveBullets: string;
    fullSummary: string;
    meetingType: string;
    tags: string;
  };
  speakers: {
    id: string;
    name: string;
    inferredRole: string;
    topicsOwned: string;
    speakingTimePct: number;
  }[];
  decisions: {
    id: string;
    decision: string;
    madeBy: string;
    rationale: string;
    timestamp: string;
  }[];
  actionItems: {
    id: string;
    task: string;
    assignedTo: string;
    dueDate: string;
    priority: string;
    context: string;
    status: string;
  }[];
}

export default function MeetingResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [meeting, setMeeting] = useState<MeetingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('summary');
  const [expandedSummary, setExpandedSummary] = useState(false);
  const [expandedDecisions, setExpandedDecisions] = useState<Record<string, boolean>>({});
  const [transcriptSearch, setTranscriptSearch] = useState('');
  const [actionView, setActionView] = useState<'kanban' | 'table'>('kanban');
  const [decisionFilter, setDecisionFilter] = useState('all');
  const [shareUrl, setShareUrl] = useState('');

  useEffect(() => {
    fetch(`/api/meetings/${id}`)
      .then(res => res.json())
      .then(data => {
        setMeeting(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  const updateActionStatus = async (actionItemId: string, status: string) => {
    await fetch(`/api/meetings/${id}/action-items`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actionItemId, status }),
    });
    setMeeting(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        actionItems: prev.actionItems.map(item =>
          item.id === actionItemId ? { ...item, status } : item
        ),
      };
    });
  };

  const handleShare = async () => {
    const res = await fetch(`/api/meetings/${id}/share`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublic: true }),
    });
    const data = await res.json();
    setShareUrl(data.shareUrl);
    navigator.clipboard.writeText(data.shareUrl);
  };

  const exportCSV = () => {
    if (!meeting) return;
    const rows = [['Task', 'Assigned To', 'Due Date', 'Priority', 'Status']];
    meeting.actionItems.forEach(item => {
      rows.push([item.task, item.assignedTo, item.dueDate, item.priority, item.status]);
    });
    const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${meeting.title.replace(/[^a-z0-9]/gi, '_')}_actions.csv`;
    a.click();
  };

  if (loading) {
    return (
      <>
        <Header title="Meeting Results" />
        <main className="flex-1 p-6">
          <div className="h-16 skeleton rounded-xl mb-4 max-w-md" />
          <div className="h-12 skeleton rounded-xl mb-6" />
          <div className="h-96 skeleton rounded-2xl" />
        </main>
      </>
    );
  }

  if (!meeting) {
    return (
      <>
        <Header title="Meeting Not Found" />
        <main className="flex-1 p-6 flex items-center justify-center">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-bold text-foreground mb-2">Meeting not found</h2>
            <Link href="/dashboard" className="text-indigo-400 hover:text-indigo-300">Back to dashboard</Link>
          </div>
        </main>
      </>
    );
  }

  const bullets = (() => { try { return JSON.parse(meeting.summary.executiveBullets); } catch { return []; } })();
  const tags = (() => { try { return JSON.parse(meeting.summary.tags); } catch { return []; } })();
  const tabs = [
    { key: 'summary', label: 'Summary', icon: Sparkles },
    { key: 'speakers', label: 'Speakers', icon: Users },
    { key: 'decisions', label: 'Decisions', icon: CheckCircle2 },
    { key: 'actions', label: 'Action Items', icon: ListTodo },
    { key: 'transcript', label: 'Transcript', icon: FileText },
  ];

  const decisionMakers = [...new Set(meeting.decisions.map(d => d.madeBy))];
  const filteredDecisions = decisionFilter === 'all'
    ? meeting.decisions
    : meeting.decisions.filter(d => d.madeBy === decisionFilter);

  // Parse transcript for display
  const transcriptLines = meeting.rawTranscript.split('\n').filter(l => l.trim());
  const speakerNameMap: Record<string, number> = {};
  meeting.speakers.forEach((s, i) => { speakerNameMap[s.name] = i; });

  return (
    <>
      <Header title="" />
      <main className="flex-1 p-6">
        {/* Back + Title */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <button onClick={() => router.back()} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <h1 className="text-2xl font-bold text-foreground">{meeting.title}</h1>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              {meeting.summary.meetingType && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-medium">
                  {meeting.summary.meetingType}
                </span>
              )}
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" /> {formatDate(meeting.createdAt)}
              </span>
              {meeting.efficiencyScore && (
                <span className="text-xs flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <TrendingUp className="w-3 h-3" /> Score: {meeting.efficiencyScore}/100
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-sm"
            >
              <Share2 className="w-4 h-4" /> {shareUrl ? 'Copied!' : 'Share'}
            </button>
            <button
              onClick={exportCSV}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-sm"
            >
              <Download className="w-4 h-4" /> Export
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-muted/50 rounded-xl mb-6 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap',
                activeTab === tab.key
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {tab.key === 'actions' && (
                <span className="ml-1 text-xs px-1.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400">
                  {meeting.actionItems.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="animate-fade-in">
          {/* SUMMARY TAB */}
          {activeTab === 'summary' && (
            <div className="space-y-6">
              {/* TL;DR */}
              <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">TL;DR</span>
                </div>
                <p className="text-lg text-foreground font-medium leading-relaxed">{meeting.summary.tldr}</p>
              </div>

              {/* Executive Bullets */}
              <div className="bg-card rounded-2xl border border-border p-6">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Executive Summary</h3>
                <ul className="space-y-3">
                  {(bullets as string[]).map((bullet: string, i: number) => (
                    <li key={i} className="flex gap-3">
                      <div className="w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs text-indigo-400 font-bold">{i + 1}</span>
                      </div>
                      <p className="text-foreground">{bullet}</p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Full Summary */}
              <div className="bg-card rounded-2xl border border-border p-6">
                <button
                  onClick={() => setExpandedSummary(!expandedSummary)}
                  className="flex items-center justify-between w-full"
                >
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Detailed Summary</h3>
                  {expandedSummary ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                </button>
                {expandedSummary && (
                  <p className="mt-4 text-foreground leading-relaxed whitespace-pre-wrap animate-fade-in">{meeting.summary.fullSummary}</p>
                )}
              </div>

              {/* Tags */}
              {tags.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <Tag className="w-4 h-4 text-muted-foreground" />
                  {(tags as string[]).map((tag: string, i: number) => (
                    <span key={i} className="text-xs px-3 py-1 rounded-full bg-muted text-muted-foreground border border-border">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SPEAKERS TAB */}
          {activeTab === 'speakers' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {meeting.speakers.map((speaker, i) => {
                const topics = (() => { try { return JSON.parse(speaker.topicsOwned); } catch { return []; } })();
                const color = speakerColors[i % speakerColors.length];
                return (
                  <div key={speaker.id} className="bg-card rounded-2xl border border-border p-6 card-hover">
                    <div className="flex items-start gap-4">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                        style={{ backgroundColor: color + '30', color }}
                      >
                        {getInitials(speaker.name)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-foreground">{speaker.name}</h3>
                        <span className="text-sm text-muted-foreground">{speaker.inferredRole}</span>

                        {/* Speaking time bar */}
                        <div className="mt-3">
                          <div className="flex justify-between text-xs text-muted-foreground mb-1">
                            <span>Speaking time</span>
                            <span>{speaker.speakingTimePct}%</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-1000"
                              style={{ width: `${speaker.speakingTimePct}%`, backgroundColor: color }}
                            />
                          </div>
                        </div>

                        {/* Topics */}
                        {topics.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-3">
                            {(topics as string[]).map((topic: string, j: number) => (
                              <span
                                key={j}
                                className="text-xs px-2 py-0.5 rounded-full border"
                                style={{ borderColor: color + '40', color, backgroundColor: color + '10' }}
                              >
                                {topic}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* DECISIONS TAB */}
          {activeTab === 'decisions' && (
            <div>
              {/* Filter */}
              {decisionMakers.length > 1 && (
                <div className="flex items-center gap-2 mb-6">
                  <Filter className="w-4 h-4 text-muted-foreground" />
                  <select
                    value={decisionFilter}
                    onChange={(e) => setDecisionFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-card border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  >
                    <option value="all">All Decision Makers</option>
                    {decisionMakers.map(dm => (
                      <option key={dm} value={dm}>{dm}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Timeline */}
              <div className="relative">
                <div className="absolute left-6 top-0 bottom-0 w-px bg-border" />
                <div className="space-y-4">
                  {filteredDecisions.map((decision, i) => (
                    <div key={decision.id} className="relative pl-16">
                      <div className="absolute left-3.5 top-6 w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center z-10">
                        <CheckCircle2 className="w-3 h-3 text-white" />
                      </div>
                      <div className="bg-card rounded-2xl border border-border p-5 card-hover">
                        <p className="font-medium text-foreground">{decision.decision}</p>
                        <div className="flex items-center gap-3 mt-3 flex-wrap">
                          <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                            Made by: {decision.madeBy}
                          </span>
                          {decision.timestamp && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {decision.timestamp}
                            </span>
                          )}
                        </div>
                        {decision.rationale && (
                          <div className="mt-3">
                            <button
                              onClick={() => setExpandedDecisions(prev => ({ ...prev, [decision.id]: !prev[decision.id] }))}
                              className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
                            >
                              {expandedDecisions[decision.id] ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                              Rationale
                            </button>
                            {expandedDecisions[decision.id] && (
                              <p className="mt-2 text-sm text-muted-foreground animate-fade-in">{decision.rationale}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ACTION ITEMS TAB */}
          {activeTab === 'actions' && (
            <div>
              {/* View toggle + Export */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-1 p-1 bg-muted/50 rounded-lg">
                  <button
                    onClick={() => setActionView('kanban')}
                    className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-all',
                      actionView === 'kanban' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'
                    )}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" /> Kanban
                  </button>
                  <button
                    onClick={() => setActionView('table')}
                    className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-all',
                      actionView === 'table' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'
                    )}
                  >
                    <Table className="w-3.5 h-3.5" /> Table
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={exportCSV} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground text-sm transition-colors">
                    <Download className="w-3.5 h-3.5" /> CSV
                  </button>
                  <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground text-sm transition-colors">
                    Notion
                  </button>
                  <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground text-sm transition-colors">
                    Jira
                  </button>
                </div>
              </div>

              {actionView === 'kanban' ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {['todo', 'in-progress', 'done'].map(col => {
                    const columnItems = meeting.actionItems.filter(item => item.status === col);
                    const colLabel = col === 'todo' ? 'To Do' : col === 'in-progress' ? 'In Progress' : 'Done';
                    const colColor = col === 'todo' ? 'text-blue-400' : col === 'in-progress' ? 'text-amber-400' : 'text-emerald-400';
                    return (
                      <div key={col} className="bg-muted/30 rounded-2xl p-4">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className={cn('text-sm font-semibold', colColor)}>{colLabel}</h4>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{columnItems.length}</span>
                        </div>
                        <div className="space-y-3">
                          {columnItems.map(item => (
                            <div key={item.id} className="bg-card rounded-xl border border-border p-4 card-hover">
                              <p className="text-sm font-medium text-foreground mb-3">{item.task}</p>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-[8px] font-bold">
                                    {getInitials(item.assignedTo || '?')}
                                  </div>
                                  <span className="text-xs text-muted-foreground">{item.assignedTo}</span>
                                </div>
                                <span className={cn('text-[10px] px-2 py-0.5 rounded-full border font-medium', getPriorityColor(item.priority))}>
                                  {item.priority}
                                </span>
                              </div>
                              {item.dueDate && (
                                <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                                  <Calendar className="w-3 h-3" />
                                  {item.dueDate}
                                </div>
                              )}
                              {col !== 'done' && (
                                <button
                                  onClick={() => updateActionStatus(item.id, col === 'todo' ? 'in-progress' : 'done')}
                                  className="mt-3 w-full text-xs py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                                >
                                  {col === 'todo' ? 'Start' : 'Complete'}
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-card rounded-2xl border border-border overflow-hidden">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider border-b border-border">
                        <th className="px-6 py-3">Task</th>
                        <th className="px-6 py-3">Assignee</th>
                        <th className="px-6 py-3">Due</th>
                        <th className="px-6 py-3">Priority</th>
                        <th className="px-6 py-3">Status</th>
                        <th className="px-6 py-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {meeting.actionItems.map(item => (
                        <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                          <td className="px-6 py-4 text-sm text-foreground max-w-xs">{item.task}</td>
                          <td className="px-6 py-4 text-sm text-muted-foreground">{item.assignedTo}</td>
                          <td className="px-6 py-4 text-sm text-muted-foreground">{item.dueDate}</td>
                          <td className="px-6 py-4">
                            <span className={cn('text-xs px-2 py-0.5 rounded-full border font-medium', getPriorityColor(item.priority))}>
                              {item.priority}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <select
                              value={item.status}
                              onChange={(e) => updateActionStatus(item.id, e.target.value)}
                              className="text-xs px-2 py-1 rounded-lg bg-muted border border-border text-foreground"
                            >
                              <option value="todo">To Do</option>
                              <option value="in-progress">In Progress</option>
                              <option value="done">Done</option>
                            </select>
                          </td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() => updateActionStatus(item.id, 'done')}
                              className={cn('text-xs px-3 py-1 rounded-lg transition-colors',
                                item.status === 'done'
                                  ? 'bg-emerald-500/10 text-emerald-400'
                                  : 'bg-muted text-muted-foreground hover:text-foreground'
                              )}
                            >
                              {item.status === 'done' ? '✓ Done' : 'Mark Done'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TRANSCRIPT TAB */}
          {activeTab === 'transcript' && (
            <div>
              {/* Search */}
              <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  value={transcriptSearch}
                  onChange={(e) => setTranscriptSearch(e.target.value)}
                  placeholder="Search transcript..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-card border border-border text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
              </div>

              <div className="bg-card rounded-2xl border border-border p-6 space-y-3 font-mono text-sm">
                {transcriptLines.map((line, i) => {
                  const match = line.match(/^([A-Za-z\s]+?):\s*(.+)/);
                  const speaker = match ? match[1].trim() : null;
                  const text = match ? match[2].trim() : line.trim();
                  const colorIdx = speaker ? (speakerNameMap[speaker] ?? i) % speakerColors.length : 0;

                  if (transcriptSearch && !line.toLowerCase().includes(transcriptSearch.toLowerCase())) {
                    return null;
                  }

                  return (
                    <div key={i} className="flex gap-3 py-1">
                      {speaker ? (
                        <>
                          <span
                            className="font-semibold whitespace-nowrap flex-shrink-0"
                            style={{ color: speakerColors[colorIdx] }}
                          >
                            {speaker}:
                          </span>
                          <span className="text-foreground/80">{text}</span>
                        </>
                      ) : (
                        <span className="text-foreground/80">{text}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
