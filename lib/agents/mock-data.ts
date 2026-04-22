import { PipelineResult, SpeakerProfile } from './types';

// Realistic mock data that simulates what the AI agents would produce
export function generateMockResults(rawTranscript: string): PipelineResult {
  // Parse basic speaker info from transcript
  const lines = rawTranscript.split('\n').filter(l => l.trim());
  const speakerSet = new Set<string>();

  lines.forEach(line => {
    const match = line.match(/^\[?([A-Za-z\s]+?)\]?\s*:/);
    if (match) speakerSet.add(match[1].trim());
  });

  const speakers = speakerSet.size > 0
    ? Array.from(speakerSet)
    : ['Sarah Chen', 'Mike Johnson', 'Alex Rivera', 'Priya Patel'];

  const roles = ['Decision Maker', 'Technical Lead', 'Product Manager', 'Engineering Lead', 'Facilitator'];
  const topics = [
    ['Architecture', 'System Design', 'Infrastructure'],
    ['Frontend', 'User Experience', 'Performance'],
    ['Product Roadmap', 'User Stories', 'Prioritization'],
    ['Backend', 'Database', 'API Design'],
    ['Team Process', 'Sprint Planning', 'Retrospective'],
  ];

  const transcript = lines.length > 2 ? lines.map((line, i) => {
    const match = line.match(/^\[?([A-Za-z\s]+?)\]?\s*:\s*(.+)/);
    if (match) {
      return { speaker: match[1].trim(), text: match[2].trim(), timestamp: `00:${String(Math.floor(i * 2)).padStart(2, '0')}:00` };
    }
    return { speaker: speakers[i % speakers.length], text: line.trim(), timestamp: `00:${String(Math.floor(i * 2)).padStart(2, '0')}:00` };
  }) : [
    { speaker: 'Sarah Chen', text: "Good morning everyone. Let's start with the Q2 product roadmap review. We have a lot to cover today.", timestamp: '00:00:00' },
    { speaker: 'Mike Johnson', text: "Thanks Sarah. I've prepared the technical feasibility analysis for the three main initiatives we discussed last week.", timestamp: '00:01:15' },
    { speaker: 'Sarah Chen', text: "Great. Let's start with the real-time collaboration feature. Mike, what's the technical assessment?", timestamp: '00:02:30' },
    { speaker: 'Mike Johnson', text: "We can implement WebSocket-based real-time sync. The main challenge is conflict resolution. I'd recommend using CRDTs — they handle concurrent edits gracefully. Estimated effort is 6-8 weeks with two engineers.", timestamp: '00:03:45' },
    { speaker: 'Alex Rivera', text: "From a product perspective, our user research shows this is the #1 requested feature. 73% of enterprise users cited it in the last survey. I think we should prioritize this for Q2.", timestamp: '00:05:00' },
    { speaker: 'Priya Patel', text: "I agree with the priority. My team can start on the backend infrastructure next sprint. We'll need to set up a WebSocket server cluster and update our deployment pipeline.", timestamp: '00:06:30' },
    { speaker: 'Sarah Chen', text: "Alright, let's commit to the real-time collaboration feature for Q2. Mike and Priya, please draft a technical spec by Friday.", timestamp: '00:08:00' },
    { speaker: 'Alex Rivera', text: "Moving on to the second initiative — the AI-powered search. We've been looking at integrating vector embeddings for semantic search across all user content.", timestamp: '00:09:15' },
    { speaker: 'Mike Johnson', text: "I've prototyped this using OpenAI embeddings with Pinecone. Query latency is under 200ms. The accuracy improvement over keyword search is significant — about 40% better recall in our tests.", timestamp: '00:10:30' },
    { speaker: 'Sarah Chen', text: "What's the cost implication?", timestamp: '00:11:45' },
    { speaker: 'Mike Johnson', text: "Roughly $2,000/month at current scale for the embedding API calls and vector DB hosting. It scales linearly with content volume.", timestamp: '00:12:15' },
    { speaker: 'Sarah Chen', text: "That's reasonable. Let's greenlight the AI search feature. Alex, can you define the user-facing requirements by next Wednesday?", timestamp: '00:13:00' },
    { speaker: 'Alex Rivera', text: "Absolutely, I'll have the PRD ready by Wednesday. I'll also include the UX mockups from our design team.", timestamp: '00:13:45' },
    { speaker: 'Priya Patel', text: "For the third initiative — the mobile app redesign — I think we should push this to Q3. My team is already stretched with the real-time feature work.", timestamp: '00:15:00' },
    { speaker: 'Sarah Chen', text: "I think that's wise. Let's officially defer the mobile redesign to Q3. We'll focus Q2 entirely on real-time collaboration and AI search.", timestamp: '00:16:00' },
    { speaker: 'Mike Johnson', text: "One more thing — we need to upgrade our database cluster before the real-time feature launch. I'll create a ticket for that. Should be done by end of next week.", timestamp: '00:17:30' },
    { speaker: 'Sarah Chen', text: "Good call. Alright everyone, great meeting. Let's execute on these decisions. I'll send out the summary and action items after this.", timestamp: '00:18:15' },
  ];

  const speakerProfiles: SpeakerProfile[] = speakers.map((name, i) => ({
    name,
    inferredRole: roles[i % roles.length],
    topicsOwned: topics[i % topics.length],
    speakingTimePct: Math.round((100 / speakers.length) + (Math.random() * 10 - 5)),
  }));

  // Normalize percentages to 100
  const totalPct = speakerProfiles.reduce((sum, s) => sum + s.speakingTimePct, 0);
  speakerProfiles.forEach(s => { s.speakingTimePct = Math.round((s.speakingTimePct / totalPct) * 100); });

  return {
    title: 'Q2 Product Roadmap Review — Real-time Collab & AI Search',
    transcript,
    speakers: speakerProfiles,
    summary: {
      tldr: 'The team approved two major Q2 initiatives: real-time collaboration using WebSocket/CRDTs (6-8 weeks) and AI-powered semantic search with vector embeddings. Mobile app redesign was deferred to Q3.',
      executiveBullets: [
        'Real-time collaboration feature greenlit for Q2 — CRDT-based approach, 6-8 week timeline, led by Mike and Priya',
        'AI-powered semantic search approved — 40% recall improvement over keyword search, ~$2K/month cost, PRD due Wednesday',
        'Mobile app redesign deferred to Q3 due to engineering capacity constraints',
      ],
      fullSummary: 'The Q2 product roadmap review meeting covered three proposed initiatives. The team unanimously prioritized real-time collaboration as the top feature, based on user research showing 73% enterprise demand. Mike Johnson presented a technical approach using WebSocket connections with CRDT-based conflict resolution, estimating 6-8 weeks of development with two engineers. Priya Patel committed her backend team to infrastructure work starting next sprint.\n\nThe second approved initiative is AI-powered semantic search using OpenAI embeddings and Pinecone vector database. Mike\'s prototype demonstrated sub-200ms query latency with 40% better recall than keyword search, at approximately $2,000/month operational cost. Alex Rivera will deliver the PRD and UX mockups by Wednesday.\n\nThe mobile app redesign was consensually deferred to Q3 to avoid overloading the engineering team. Additionally, Mike identified a prerequisite database cluster upgrade needed before the real-time feature launch, to be completed by end of next week.',
      meetingType: 'Decision Meeting',
      tags: ['Q2 Roadmap', 'Real-time Collaboration', 'AI Search', 'Product Planning', 'Technical Architecture'],
    },
    decisions: [
      {
        decision: 'Approve real-time collaboration feature for Q2 using WebSocket/CRDT approach',
        madeBy: 'Sarah Chen',
        rationale: '#1 requested feature by enterprise users (73% demand), technically feasible in 6-8 weeks',
        timestamp: '00:08:00',
      },
      {
        decision: 'Greenlight AI-powered semantic search feature for Q2',
        madeBy: 'Sarah Chen',
        rationale: '40% recall improvement, reasonable cost at $2K/month, strong user value proposition',
        timestamp: '00:13:00',
      },
      {
        decision: 'Defer mobile app redesign to Q3',
        madeBy: 'Sarah Chen (with team consensus)',
        rationale: 'Engineering capacity constraints — team stretched with real-time collaboration work',
        timestamp: '00:16:00',
      },
    ],
    actionItems: [
      {
        task: 'Draft technical specification for real-time collaboration feature',
        assignedTo: 'Mike Johnson',
        dueDate: 'Friday',
        priority: 'high',
        context: 'Cover CRDT implementation, WebSocket architecture, and conflict resolution strategy',
      },
      {
        task: 'Draft technical specification for real-time collaboration (backend infrastructure)',
        assignedTo: 'Priya Patel',
        dueDate: 'Friday',
        priority: 'high',
        context: 'WebSocket server cluster setup and deployment pipeline updates',
      },
      {
        task: 'Prepare PRD and UX mockups for AI search feature',
        assignedTo: 'Alex Rivera',
        dueDate: 'Wednesday',
        priority: 'high',
        context: 'Include user-facing requirements, search UX flows, and design team mockups',
      },
      {
        task: 'Upgrade database cluster for real-time feature support',
        assignedTo: 'Mike Johnson',
        dueDate: 'End of next week',
        priority: 'medium',
        context: 'Prerequisite infrastructure upgrade needed before real-time collaboration launch',
      },
      {
        task: 'Begin backend infrastructure prep for WebSocket server',
        assignedTo: 'Priya Patel',
        dueDate: 'Next sprint',
        priority: 'medium',
        context: 'Set up WebSocket server cluster and update deployment pipeline',
      },
      {
        task: 'Send meeting summary and action items to team',
        assignedTo: 'Sarah Chen',
        dueDate: 'Today',
        priority: 'low',
        context: 'Document all decisions and action items from Q2 roadmap review',
      },
    ],
    efficiencyScore: 87,
  };
}
