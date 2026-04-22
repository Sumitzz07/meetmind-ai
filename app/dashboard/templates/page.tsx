'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { Plus, Briefcase, Code, UserCheck, Layers, Sparkles, Users, CheckCircle2, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const templates = [
  {
    id: 'daily-standup',
    name: 'Daily Standup',
    description: 'Quick daily sync — focuses on blockers, progress, and plans for the day.',
    category: 'Engineering',
    icon: Code,
    color: 'from-blue-500 to-cyan-500',
    usageCount: 128,
    sampleTranscript: `Team Lead: Good morning everyone. Let's do our standup. Sarah, you first.

Sarah: Yesterday I finished the user authentication module and wrote unit tests for it. Today I'm starting on the password reset flow. No blockers.

Team Lead: Great. Mike?

Mike: I was working on the database migration scripts yesterday. I ran into an issue with the foreign key constraints on the orders table. I spent about 2 hours debugging it. Today I'll continue with the migration — I think I found the root cause. My blocker is I need access to the staging database to test the migration.

Team Lead: I'll get you staging access right after this meeting. Alex?

Alex: Yesterday I reviewed the PR for the new API endpoints and left some comments. I also started the caching layer implementation. Today I'll continue with Redis integration. No blockers but I have a question about the cache invalidation strategy — can we sync after standup?

Team Lead: Absolutely, let's chat right after. Priya?

Priya: I completed the responsive design updates for the dashboard. Today I'm picking up the notification system. One blocker — the design team hasn't shared the final mockups for the notification panel yet.

Team Lead: I'll ping the design team. Alright, good updates everyone. Let's have a productive day!`,
  },
  {
    id: 'sprint-review',
    name: 'Sprint Review',
    description: 'End-of-sprint demo and review meeting with stakeholder feedback analysis.',
    category: 'Engineering',
    icon: Sparkles,
    color: 'from-indigo-500 to-purple-500',
    usageCount: 84,
    sampleTranscript: `Scrum Master: Welcome everyone to Sprint 14 review. We had 8 stories planned and completed 7. Let's go through the demos.

Dev Lead: First up, we completed the real-time notifications system. Let me share my screen and show you. As you can see, when a new order comes in, the merchant gets an instant push notification with the order details. We also added sound alerts and a notification center.

Product Owner: This looks great. Can merchants customize which notifications they receive?

Dev Lead: Yes, there's a preferences panel where they can toggle each notification type on or off.

Stakeholder: What about email notifications?

Dev Lead: Email notifications are part of Sprint 15. We wanted to get the in-app notifications solid first.

QA Lead: We tested this across Chrome, Firefox, and Safari. One issue we found — on Safari, there's a 2-second delay. We've logged it as a known issue.

Scrum Master: Moving on to the second demo — the analytics dashboard redesign.

Frontend Dev: We rebuilt the analytics page with new chart components. The page load time improved from 4.2 seconds to 1.1 seconds. We also added export to PDF functionality.

Product Owner: The performance improvement is impressive. The stakeholders have been asking about this.

Scrum Master: The one story we didn't complete was the bulk import feature. What happened there?

Dev Lead: We underestimated the complexity of CSV parsing with different encoding formats. We've carried it over to Sprint 15 with a revised estimate.

Scrum Master: Alright. Sprint velocity was 34 points. Our average is 36, so we're within range. Any feedback from stakeholders?

Stakeholder: Overall very happy with the progress. The notification system was our top priority and it looks polished. Let's make sure the bulk import gets done next sprint.`,
  },
  {
    id: 'sales-call',
    name: 'Sales Call',
    description: 'Customer or prospect sales conversation — extracts objections and next steps.',
    category: 'Sales',
    icon: Briefcase,
    color: 'from-emerald-500 to-teal-500',
    usageCount: 256,
    sampleTranscript: `Sales Rep: Hi Jennifer, thanks for taking the time today. I understand you're looking to streamline your team's project management workflow. Can you tell me a bit about your current setup?

Prospect: Sure. We're currently using a combination of spreadsheets and email to track our projects. We have about 50 people across 3 departments — marketing, product, and engineering. The main pain point is visibility. Nobody knows what anyone else is working on.

Sales Rep: That's a common challenge we hear. How much time do you think your team spends each week just on status updates and coordination?

Prospect: Honestly, probably 5-6 hours per person per week. Our Monday morning sync alone takes 2 hours because everyone has to give verbal updates.

Sales Rep: That's significant. With 50 people, you're looking at about 250-300 hours per week on coordination alone. Our platform typically reduces that by 60-70%. Let me show you how.

Prospect: That sounds promising. What about pricing? We had a bad experience with another tool that charged per user and it got expensive fast.

Sales Rep: Great question. We offer per-team pricing, not per-user, specifically because we've heard that concern from many companies your size. For a team of 50, you'd be looking at our Growth plan at $499/month.

Prospect: That's more reasonable than what I expected. What about data migration? We have years of project history in our spreadsheets.

Sales Rep: We have a dedicated migration team that handles that for you at no extra cost. Typical migration takes 2-3 days.

Prospect: I need to discuss this with our CTO and CFO. Can you send me a proposal I can share with them?

Sales Rep: Absolutely. I'll send over a customized proposal today with the pricing breakdown, ROI calculation based on your team size, and case studies from similar companies. Would next Thursday work for a follow-up call with your CTO?

Prospect: Thursday works. Let's do 2 PM.

Sales Rep: Perfect, I'll send the calendar invite. Thanks Jennifer!`,
  },
  {
    id: '1-on-1',
    name: '1-on-1 Meeting',
    description: 'Manager-report conversation — focuses on career development and feedback.',
    category: 'HR',
    icon: UserCheck,
    color: 'from-pink-500 to-rose-500',
    usageCount: 96,
    sampleTranscript: `Manager: Hey Alex, thanks for making time. How are things going this week?

Alex: Pretty good overall. I finished the API integration ahead of schedule which felt great. But I'm a bit stressed about the upcoming deadline for the migration project.

Manager: That's great about the API work — the client specifically mentioned how smooth the integration was. On the migration project, what's causing the stress?

Alex: The scope keeps expanding. Last week we added 3 more data sources, and I don't think the timeline was adjusted. I've been working late to keep up.

Manager: I appreciate you telling me that. Let's address it. I'll talk to the product team about either extending the deadline or reducing scope. You shouldn't be working late regularly. How's the work-life balance been otherwise?

Alex: It's been okay except for this project. The flexible schedule helps a lot with picking up my daughter from school.

Manager: Good. Now, let's talk about your growth. Last quarter you mentioned wanting to move toward a tech lead role. How do you feel about your progress?

Alex: I've been trying to mentor the junior devs more and I led the architecture review last week. But I feel like I need more experience with system design.

Manager: I noticed your architecture review — it was well-structured. For system design, I'd like to pair you with Sarah on the next infrastructure project. She's excellent at large-scale design and I think you'd learn a lot. How does that sound?

Alex: That would be amazing. I really respect Sarah's technical skills.

Manager: Great. I'll set that up. Also, there's a system design workshop next month — I'll get you registered. Any other topics?

Alex: One thing — I'd appreciate more regular feedback, not just during reviews. Sometimes I'm not sure if I'm on the right track.

Manager: That's fair feedback. Let's make our 1-on-1s bi-weekly instead of monthly, and I'll make a point to give real-time feedback on PRs and projects. Deal?

Alex: Deal. Thanks, this was really helpful.`,
  },
  {
    id: 'board-meeting',
    name: 'Board Meeting',
    description: 'Executive board or leadership meeting — strategic decisions and resolutions.',
    category: 'General',
    icon: Users,
    color: 'from-amber-500 to-orange-500',
    usageCount: 42,
    sampleTranscript: `CEO: Let's call this board meeting to order. We have three items on the agenda today: Q1 financial review, Series B funding update, and the international expansion proposal.

CFO: Starting with Q1 financials. Revenue came in at $4.2M, which is 15% above our target. MRR grew from $1.1M to $1.4M. Our burn rate decreased to $800K per month, giving us 18 months of runway.

Board Member 1: Those are strong numbers. What's driving the revenue beat?

CFO: Two factors — enterprise deal closures were faster than expected, and we had lower churn than projected at 2.1% monthly vs our model of 3%.

CEO: Moving to the Series B update. We've had conversations with 6 firms. Three have expressed strong interest — Sequoia, a16z, and Lightspeed. We're looking to raise $30-40M at a $200M pre-money valuation.

Board Member 2: That valuation seems aggressive. What's the justification?

CEO: Based on our ARR of $16.8M and growth rate of 120% year-over-year, we're at roughly 12x ARR which is in line with comparable SaaS companies at our stage.

Board Member 1: I'd recommend moving forward with term sheet negotiations with all three. Having multiple offers gives us leverage.

CEO: Agreed. Now, the international expansion. VP of Operations, please present.

VP Operations: We're proposing to open our first European office in London in Q3. The EU market represents 30% of our inbound leads but we're only converting 5% due to data residency requirements. With a local presence and EU-hosted infrastructure, we project $2M additional ARR in the first year.

Board Member 2: What's the cost to establish the office?

VP Operations: Initial setup is $1.5M including hiring 8 people, office space, and infrastructure. Break-even in 9 months based on conservative projections.

CEO: I'd like to put this to a vote. All in favor of approving the London expansion?

Board Member 1: In favor.
Board Member 2: In favor, with the condition that we have the Series B closed first.

CEO: Noted. The resolution passes with the condition tied to Series B closure. Meeting adjourned.`,
  },
  {
    id: 'brainstorming',
    name: 'Brainstorming',
    description: 'Creative ideation session — captures all ideas and identifies top picks.',
    category: 'General',
    icon: Layers,
    color: 'from-violet-500 to-purple-500',
    usageCount: 67,
    sampleTranscript: `Facilitator: Alright team, today we're brainstorming ways to improve user onboarding. Our current activation rate is 23% — we want to get it to 40%. No idea is a bad idea. Let's go around the table. Lisa, start us off.

Lisa: What if we create an interactive tutorial that walks users through their first project? Like a guided sandbox where they can't go wrong.

Tom: Building on that — we could use AI to personalize the tutorial based on their role. A marketer would see different steps than an engineer.

Dev: I like the personalization angle. We could ask 3 quick questions during signup and tailor the entire experience.

Lisa: What about a "time to value" approach? Instead of showing all features, we focus on getting them to their first "aha moment" in under 5 minutes.

Facilitator: Love that framing. What would the "aha moment" be?

Tom: For our product, it's probably when they see their first automated report. That's when people go "wow, this saves me time."

Dev: What if we pre-populated their account with sample data? So they can see what a fully set-up workspace looks like immediately.

Lisa: Oh, that's good. Notion does something similar with their templates. We could do "Start from a template" vs "Start from scratch."

Facilitator: Great ideas coming in. Let's think about social proof and engagement hooks too.

Tom: What about a progress bar? Like "You're 60% set up" — gamification of the onboarding.

Dev: We could send a personalized email sequence. Day 1: welcome. Day 3: "Did you try this feature?" Day 7: "Here's what power users do."

Lisa: One more — what about a live onboarding call option? Some users prefer human help. We could offer a 15-minute setup call.

Facilitator: Excellent session. Let me group the top ideas: 1) Interactive personalized tutorial, 2) Pre-populated templates, 3) Progress bar gamification, 4) Smart email sequence, 5) Optional live onboarding call. Let's vote on our top 3 to prototype.`,
  },
];

export default function TemplatesPage() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const categories = ['all', ...new Set(templates.map(t => t.category))];
  const filtered = selectedCategory === 'all' ? templates : templates.filter(t => t.category === selectedCategory);

  const handleUseTemplate = (template: typeof templates[0]) => {
    setSelectedTemplate(template.id);
    // Navigate to upload page with template data encoded in URL
    const params = new URLSearchParams({
      template: template.id,
      name: template.name,
    });
    setTimeout(() => {
      router.push(`/dashboard/upload?${params.toString()}`);
    }, 400);
  };

  return (
    <>
      <Header title="Templates" />
      <main className="flex-1 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Meeting Templates</h1>
            <p className="text-muted-foreground mt-1">Pre-built templates to optimize AI analysis for your meeting type</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-sm">
            <Plus className="w-4 h-4" /> Custom Template
          </button>
        </div>

        {/* Category filter */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all',
                selectedCategory === cat
                  ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                  : 'text-muted-foreground hover:text-foreground border border-transparent hover:border-border'
              )}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>

        {/* Template Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((template, i) => (
            <div
              key={i}
              className={cn(
                'bg-card rounded-2xl border p-6 card-hover transition-all cursor-pointer',
                selectedTemplate === template.id
                  ? 'border-indigo-500 shadow-lg shadow-indigo-500/10'
                  : 'border-border'
              )}
              onClick={() => handleUseTemplate(template)}
            >
              <div className="flex items-start gap-4 mb-4">
                <div className={cn('w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center flex-shrink-0', template.color)}>
                  <template.icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">{template.name}</h3>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{template.category}</span>
                </div>
                {selectedTemplate === template.id && (
                  <CheckCircle2 className="w-5 h-5 text-indigo-400 flex-shrink-0" />
                )}
              </div>
              <p className="text-sm text-muted-foreground mb-4">{template.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{template.usageCount} uses</span>
                <button
                  onClick={(e) => { e.stopPropagation(); handleUseTemplate(template); }}
                  className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 border border-indigo-500/20 transition-colors font-medium"
                >
                  Use Template <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
