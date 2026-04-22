'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Header } from '@/components/layout/header';
import {
  Upload, FileText, Type, Wifi, Brain, Sparkles, CheckCircle2,
  AlertCircle, Loader2, Mic, Video, Users, ChevronDown, LayoutTemplate
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Template sample transcripts mapping
const templateTranscripts: Record<string, string> = {
  'daily-standup': `Team Lead: Good morning everyone. Let's do our standup. Sarah, you first.

Sarah: Yesterday I finished the user authentication module and wrote unit tests for it. Today I'm starting on the password reset flow. No blockers.

Team Lead: Great. Mike?

Mike: I was working on the database migration scripts yesterday. I ran into an issue with the foreign key constraints on the orders table. I spent about 2 hours debugging it. Today I'll continue with the migration — I think I found the root cause. My blocker is I need access to the staging database to test the migration.

Team Lead: I'll get you staging access right after this meeting. Alex?

Alex: Yesterday I reviewed the PR for the new API endpoints and left some comments. I also started the caching layer implementation. Today I'll continue with Redis integration. No blockers but I have a question about the cache invalidation strategy — can we sync after standup?

Team Lead: Absolutely, let's chat right after. Priya?

Priya: I completed the responsive design updates for the dashboard. Today I'm picking up the notification system. One blocker — the design team hasn't shared the final mockups for the notification panel yet.

Team Lead: I'll ping the design team. Alright, good updates everyone. Let's have a productive day!`,

  'sprint-review': `Scrum Master: Welcome everyone to Sprint 14 review. We had 8 stories planned and completed 7. Let's go through the demos.

Dev Lead: First up, we completed the real-time notifications system. Let me share my screen and show you. As you can see, when a new order comes in, the merchant gets an instant push notification with the order details.

Product Owner: This looks great. Can merchants customize which notifications they receive?

Dev Lead: Yes, there's a preferences panel where they can toggle each notification type on or off.

QA Lead: We tested this across Chrome, Firefox, and Safari. One issue we found — on Safari, there's a 2-second delay. We've logged it as a known issue.

Scrum Master: The one story we didn't complete was the bulk import feature. What happened there?

Dev Lead: We underestimated the complexity of CSV parsing with different encoding formats. We've carried it over to Sprint 15 with a revised estimate.

Scrum Master: Sprint velocity was 34 points. Our average is 36, so we're within range. Any feedback from stakeholders?

Stakeholder: Overall very happy with the progress. The notification system was our top priority and it looks polished.`,

  'sales-call': `Sales Rep: Hi Jennifer, thanks for taking the time today. I understand you're looking to streamline your team's project management workflow.

Prospect: We're currently using a combination of spreadsheets and email to track our projects. We have about 50 people across 3 departments. The main pain point is visibility.

Sales Rep: How much time do you think your team spends each week just on status updates and coordination?

Prospect: Probably 5-6 hours per person per week. Our Monday morning sync alone takes 2 hours.

Sales Rep: With 50 people, that's about 250-300 hours per week on coordination alone. Our platform typically reduces that by 60-70%.

Prospect: What about pricing? We had a bad experience with another tool that charged per user.

Sales Rep: We offer per-team pricing. For a team of 50, you'd be looking at our Growth plan at $499/month.

Prospect: I need to discuss this with our CTO and CFO. Can you send me a proposal?

Sales Rep: Absolutely. Would next Thursday at 2 PM work for a follow-up call with your CTO?

Prospect: Thursday works. Let's do it.`,

  '1-on-1': `Manager: Hey Alex, thanks for making time. How are things going this week?

Alex: Pretty good overall. I finished the API integration ahead of schedule. But I'm stressed about the upcoming migration project deadline.

Manager: What's causing the stress?

Alex: The scope keeps expanding. Last week we added 3 more data sources, and the timeline wasn't adjusted. I've been working late.

Manager: I'll talk to the product team about either extending the deadline or reducing scope. You shouldn't be working late regularly.

Alex: Thanks. On the growth side, I've been trying to mentor the junior devs more and I led the architecture review last week.

Manager: I noticed your architecture review — it was well-structured. I'd like to pair you with Sarah on the next infrastructure project for system design experience.

Alex: That would be amazing. Also, I'd appreciate more regular feedback, not just during reviews.

Manager: Fair feedback. Let's make our 1-on-1s bi-weekly instead of monthly. Deal?

Alex: Deal. Thanks, this was really helpful.`,

  'board-meeting': `CEO: Let's call this board meeting to order. Three items today: Q1 financials, Series B funding, and international expansion.

CFO: Revenue came in at $4.2M, 15% above target. MRR grew from $1.1M to $1.4M. Our burn rate decreased to $800K per month, giving us 18 months of runway.

Board Member 1: Those are strong numbers. What's driving the revenue beat?

CFO: Enterprise deal closures were faster than expected, and churn was lower at 2.1% monthly vs our model of 3%.

CEO: On Series B — we've had conversations with 6 firms. Three have expressed strong interest. We're looking to raise $30-40M at $200M pre-money valuation.

Board Member 2: That valuation seems aggressive.

CEO: Based on ARR of $16.8M and 120% year-over-year growth, we're at roughly 12x ARR — in line with comparable SaaS companies.

VP Operations: For international expansion, we propose opening a London office in Q3. The EU market represents 30% of our inbound leads. Projected $2M additional ARR in year one. Setup cost is $1.5M.

Board Member 2: In favor of expansion, with the condition that Series B closes first.

CEO: Resolution passes with the Series B condition. Meeting adjourned.`,

  'brainstorming': `Facilitator: Today we're brainstorming ways to improve user onboarding. Current activation rate is 23%, target is 40%. No bad ideas. Go!

Lisa: Interactive tutorial that walks users through their first project — a guided sandbox.

Tom: Building on that — personalize the tutorial based on their role using AI. A marketer sees different steps than an engineer.

Dev: We could ask 3 quick questions during signup and tailor the entire experience.

Lisa: What about a "time to value" approach? Focus on getting them to their first "aha moment" in under 5 minutes.

Tom: For our product, the "aha moment" is when they see their first automated report.

Dev: What if we pre-populated their account with sample data? So they see what a fully set-up workspace looks like immediately.

Lisa: Like Notion does with templates. "Start from a template" vs "Start from scratch."

Tom: A progress bar — "You're 60% set up" — gamification of onboarding.

Dev: Personalized email sequence. Day 1: welcome. Day 3: "Did you try X?" Day 7: "Here's what power users do."

Lisa: Optional live onboarding call — 15 minutes of human help for setup.

Facilitator: Top ideas: 1) Interactive personalized tutorial, 2) Pre-populated templates, 3) Progress bar gamification, 4) Smart email sequence, 5) Live onboarding call. Let's vote on top 3.`,
};

const agentSteps = [
  { name: 'Transcript Parser', desc: 'Cleaning & structuring raw transcript', icon: FileText },
  { name: 'Speaker Profiler', desc: 'Identifying roles & contributions', icon: Users },
  { name: 'Summarizer', desc: 'Generating layered summaries', icon: Sparkles },
  { name: 'Decision Extractor', desc: 'Pulling out key decisions', icon: CheckCircle2 },
  { name: 'Action Item Assigner', desc: 'Creating assigned tasks', icon: Brain },
];

type AgentStatus = 'pending' | 'running' | 'done' | 'error';

export default function UploadPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const templateId = searchParams.get('template');
  const templateName = searchParams.get('name');

  const [transcript, setTranscript] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState('');
  const [processing, setProcessing] = useState(false);
  const [agentStatuses, setAgentStatuses] = useState<AgentStatus[]>(['pending', 'pending', 'pending', 'pending', 'pending']);
  const [currentAgent, setCurrentAgent] = useState(-1);
  const [error, setError] = useState('');

  // Auto-load template transcript when coming from templates page
  useEffect(() => {
    if (templateId && templateTranscripts[templateId]) {
      setTranscript(templateTranscripts[templateId]);
    }
  }, [templateId]);

  const handleFile = useCallback((file: File) => {
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      setTranscript(e.target?.result as string);
    };
    reader.readAsText(file);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const processTranscript = async () => {
    if (!transcript.trim()) {
      setError('Please provide a transcript to analyze');
      return;
    }

    setProcessing(true);
    setError('');

    // Animate through agents
    for (let i = 0; i < 5; i++) {
      setCurrentAgent(i);
      setAgentStatuses(prev => {
        const newStatuses = [...prev];
        newStatuses[i] = 'running';
        return newStatuses;
      });

      await new Promise(resolve => setTimeout(resolve, 1200 + Math.random() * 800));

      setAgentStatuses(prev => {
        const newStatuses = [...prev];
        newStatuses[i] = 'done';
        return newStatuses;
      });
    }

    // Make API call
    try {
      const res = await fetch('/api/meetings/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript }),
      });

      const data = await res.json();

      if (res.ok) {
        router.push(`/dashboard/meetings/${data.meetingId}`);
      } else {
        setError(data.error || 'Processing failed');
        setProcessing(false);
        setAgentStatuses(['pending', 'pending', 'pending', 'pending', 'pending']);
        setCurrentAgent(-1);
      }
    } catch {
      setError('Network error. Please try again.');
      setProcessing(false);
      setAgentStatuses(['pending', 'pending', 'pending', 'pending', 'pending']);
      setCurrentAgent(-1);
    }
  };

  const sampleTranscript = `Sarah Chen: Good morning everyone. Let's start with the Q2 product roadmap review. We have a lot to cover today.

Mike Johnson: Thanks Sarah. I've prepared the technical feasibility analysis for the three main initiatives we discussed last week.

Sarah Chen: Great. Let's start with the real-time collaboration feature. Mike, what's the technical assessment?

Mike Johnson: We can implement WebSocket-based real-time sync. The main challenge is conflict resolution. I'd recommend using CRDTs — they handle concurrent edits gracefully. Estimated effort is 6-8 weeks with two engineers.

Alex Rivera: From a product perspective, our user research shows this is the #1 requested feature. 73% of enterprise users cited it in the last survey. I think we should prioritize this for Q2.

Priya Patel: I agree with the priority. My team can start on the backend infrastructure next sprint. We'll need to set up a WebSocket server cluster and update our deployment pipeline.

Sarah Chen: Alright, let's commit to the real-time collaboration feature for Q2. Mike and Priya, please draft a technical spec by Friday.

Alex Rivera: Moving on to the second initiative — the AI-powered search. We've been looking at integrating vector embeddings for semantic search across all user content.

Mike Johnson: I've prototyped this using OpenAI embeddings with Pinecone. Query latency is under 200ms. The accuracy improvement over keyword search is significant — about 40% better recall in our tests.

Sarah Chen: What's the cost implication?

Mike Johnson: Roughly $2,000/month at current scale for the embedding API calls and vector DB hosting. It scales linearly with content volume.

Sarah Chen: That's reasonable. Let's greenlight the AI search feature. Alex, can you define the user-facing requirements by next Wednesday?

Alex Rivera: Absolutely, I'll have the PRD ready by Wednesday. I'll also include the UX mockups from our design team.

Priya Patel: For the third initiative — the mobile app redesign — I think we should push this to Q3. My team is already stretched with the real-time feature work.

Sarah Chen: I think that's wise. Let's officially defer the mobile redesign to Q3. We'll focus Q2 entirely on real-time collaboration and AI search.

Mike Johnson: One more thing — we need to upgrade our database cluster before the real-time feature launch. I'll create a ticket for that. Should be done by end of next week.

Sarah Chen: Good call. Alright everyone, great meeting. Let's execute on these decisions. I'll send out the summary and action items after this.`;

  return (
    <>
      <Header title="Upload Meeting" />
      <main className="flex-1 p-6 max-w-4xl mx-auto w-full">
        {!processing ? (
          <div className="animate-fade-in">
            {/* Template Banner */}
            {templateName && (
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 mb-6 animate-fade-in">
                <LayoutTemplate className="w-5 h-5 text-indigo-400 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">Template: <span className="text-indigo-400">{templateName}</span></p>
                  <p className="text-xs text-muted-foreground">Sample transcript loaded — click &quot;Process Meeting with AI&quot; to analyze, or replace with your own text</p>
                </div>
                <button
                  onClick={() => router.push('/dashboard/upload')}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  Clear
                </button>
              </div>
            )}

            <div className="mb-8">
              <h1 className="text-2xl font-bold text-foreground">Process a Meeting</h1>
              <p className="text-muted-foreground mt-1">Upload a transcript or paste text to analyze with our 5-agent AI pipeline</p>
            </div>

            {/* Upload Zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                'border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all',
                dragOver
                  ? 'border-indigo-500 bg-indigo-500/5'
                  : 'border-border hover:border-indigo-500/50 hover:bg-muted/30'
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.pdf,.docx,.vtt"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
              />
              <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center mx-auto mb-4">
                <Upload className="w-7 h-7 text-indigo-400" />
              </div>
              <p className="text-foreground font-medium mb-1">
                {fileName || 'Drop your file here or click to browse'}
              </p>
              <p className="text-sm text-muted-foreground">Supports .txt, .pdf, .docx, .vtt files</p>
            </div>

            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-muted-foreground uppercase tracking-wider">or paste transcript</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            {/* Text area */}
            <textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Paste your meeting transcript here...&#10;&#10;Format: Speaker Name: What they said...&#10;&#10;Or any raw text — our AI will figure out the rest."
              className="w-full h-64 px-5 py-4 rounded-2xl bg-card border border-border text-foreground placeholder:text-muted-foreground font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
            />

            <button
              onClick={() => setTranscript(sampleTranscript)}
              className="mt-2 text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              📋 Load sample transcript for demo
            </button>

            {/* Integration Mocks */}
            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-muted-foreground uppercase tracking-wider">or connect</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            <div className="grid grid-cols-3 gap-3 mb-8">
              {[
                { name: 'Zoom', icon: Video, color: 'text-blue-400' },
                { name: 'Google Meet', icon: Mic, color: 'text-emerald-400' },
                { name: 'MS Teams', icon: Users, color: 'text-purple-400' },
              ].map((integration) => (
                <button
                  key={integration.name}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground hover:border-indigo-500/50 transition-all"
                  onClick={() => setError(`${integration.name} integration coming soon!`)}
                >
                  <integration.icon className={cn('w-4 h-4', integration.color)} />
                  <span className="text-sm font-medium">{integration.name}</span>
                </button>
              ))}
            </div>

            {error && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-4">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            {/* Process button */}
            <button
              onClick={processTranscript}
              disabled={!transcript.trim()}
              className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold text-lg hover:from-indigo-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-indigo-500/25"
            >
              <Brain className="w-5 h-5" />
              Process Meeting with AI
            </button>
          </div>
        ) : (
          /* Processing Pipeline Animation */
          <div className="animate-fade-in">
            <div className="text-center mb-10">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-4 pulse-glow">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-foreground">AI Agents at Work</h2>
              <p className="text-muted-foreground mt-1">5 specialized agents are analyzing your meeting</p>
            </div>

            {/* Overall progress bar */}
            <div className="w-full h-2 rounded-full bg-muted mb-10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-700"
                style={{ width: `${(agentStatuses.filter(s => s === 'done').length / 5) * 100}%` }}
              />
            </div>

            {/* Agent Steps */}
            <div className="space-y-4 max-w-2xl mx-auto">
              {agentSteps.map((agent, i) => {
                const status = agentStatuses[i];
                return (
                  <div
                    key={i}
                    className={cn(
                      'flex items-center gap-4 p-5 rounded-2xl border transition-all duration-500',
                      status === 'running' ? 'border-indigo-500/50 bg-indigo-500/5 shadow-lg shadow-indigo-500/10' :
                      status === 'done' ? 'border-emerald-500/30 bg-emerald-500/5' :
                      'border-border bg-card'
                    )}
                  >
                    <div className={cn(
                      'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all',
                      status === 'running' ? 'bg-indigo-500/20 pulse-glow' :
                      status === 'done' ? 'bg-emerald-500/20' :
                      'bg-muted'
                    )}>
                      {status === 'running' ? (
                        <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
                      ) : status === 'done' ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <agent.icon className="w-5 h-5 text-muted-foreground" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-muted-foreground">Agent {i + 1}</span>
                        {status === 'running' && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 animate-pulse">
                            Processing
                          </span>
                        )}
                      </div>
                      <p className={cn(
                        'font-medium transition-colors',
                        status === 'done' ? 'text-emerald-400' :
                        status === 'running' ? 'text-foreground' :
                        'text-muted-foreground'
                      )}>
                        {agent.name}
                      </p>
                      <p className="text-xs text-muted-foreground">{agent.desc}</p>
                    </div>

                    {status === 'done' && (
                      <span className="text-xs text-emerald-400 font-medium">Complete</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </>
  );
}
