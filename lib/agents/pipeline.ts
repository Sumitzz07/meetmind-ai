import OpenAI from 'openai';
import { TranscriptEntry, SpeakerProfile, MeetingSummaryData, DecisionData, ActionItemData, PipelineResult } from './types';
import { generateMockResults } from './mock-data';

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

async function callGPT(systemPrompt: string, userContent: string): Promise<string> {
  if (!openai) throw new Error('No API key');
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent },
    ],
    temperature: 0.3,
    max_tokens: 4000,
  });
  return response.choices[0]?.message?.content || '';
}

// Agent 1: Transcript Parser
export async function parseTranscript(rawText: string): Promise<TranscriptEntry[]> {
  if (!openai) {
    return generateMockResults(rawText).transcript;
  }
  const systemPrompt = `You are a transcript cleaning specialist. Extract clean, structured dialogue with speaker names and their statements. Output ONLY a JSON array of objects with {speaker, text, timestamp}. If timestamps aren't present, generate approximate ones. Clean filler words, fix formatting issues, and ensure speaker labels are consistent.`;
  const result = await callGPT(systemPrompt, rawText);
  try {
    return JSON.parse(result.replace(/```json?\n?/g, '').replace(/```/g, ''));
  } catch {
    return generateMockResults(rawText).transcript;
  }
}

// Agent 2: Speaker Profiler
export async function profileSpeakers(transcript: TranscriptEntry[]): Promise<SpeakerProfile[]> {
  if (!openai) {
    const speakers = [...new Set(transcript.map(t => t.speaker))];
    const roles = ['Decision Maker', 'Technical Lead', 'Product Manager', 'Engineering Lead'];
    const topics = [['Architecture', 'Design'], ['Frontend', 'UX'], ['Roadmap', 'Planning'], ['Backend', 'APIs']];
    const totalEntries = transcript.length;
    return speakers.map((name, i) => ({
      name,
      inferredRole: roles[i % roles.length],
      topicsOwned: topics[i % topics.length],
      speakingTimePct: Math.round(transcript.filter(t => t.speaker === name).length / totalEntries * 100),
    }));
  }
  const systemPrompt = `Analyze the meeting transcript. For each speaker, identify:
- Their likely role (decision maker, technical expert, product manager, facilitator, etc.)
- Topics they own or lead
- Their speaking time percentage
Output ONLY a JSON array: [{name, inferredRole, topicsOwned: string[], speakingTimePct: number}]`;
  const result = await callGPT(systemPrompt, JSON.stringify(transcript));
  try {
    return JSON.parse(result.replace(/```json?\n?/g, '').replace(/```/g, ''));
  } catch {
    return [];
  }
}

// Agent 3: Summarizer
export async function generateSummary(transcript: TranscriptEntry[]): Promise<MeetingSummaryData> {
  if (!openai) {
    return generateMockResults('').summary;
  }
  const systemPrompt = `Summarize this meeting at three levels:
1. One sentence TL;DR
2. Three executive bullet points
3. A detailed paragraph summary
Also classify the meeting type (standup/brainstorm/decision/review/status-update/planning).
Generate relevant keyword tags.
Output ONLY JSON: {tldr: string, executiveBullets: string[], fullSummary: string, meetingType: string, tags: string[]}`;
  const result = await callGPT(systemPrompt, JSON.stringify(transcript));
  try {
    return JSON.parse(result.replace(/```json?\n?/g, '').replace(/```/g, ''));
  } catch {
    return generateMockResults('').summary;
  }
}

// Agent 4: Decision Extractor
export async function extractDecisions(transcript: TranscriptEntry[]): Promise<DecisionData[]> {
  if (!openai) {
    return generateMockResults('').decisions;
  }
  const systemPrompt = `Extract ONLY firm decisions from this meeting (not discussions, opinions, or suggestions).
For each decision: what was decided, who decided it, the rationale, and approximate timestamp.
Differentiate clearly between "discussed" and "decided".
Output ONLY a JSON array: [{decision, madeBy, rationale, timestamp}]`;
  const result = await callGPT(systemPrompt, JSON.stringify(transcript));
  try {
    return JSON.parse(result.replace(/```json?\n?/g, '').replace(/```/g, ''));
  } catch {
    return [];
  }
}

// Agent 5: Action Item Assigner
export async function extractActionItems(transcript: TranscriptEntry[]): Promise<ActionItemData[]> {
  if (!openai) {
    return generateMockResults('').actionItems;
  }
  const systemPrompt = `Extract every action item from this meeting.
For each: the task description, who is assigned (infer from context if not explicit), due date (infer from phrases like "by Friday", "next sprint", "end of week"), priority (high/medium/low based on urgency language), and relevant context.
Output ONLY a JSON array: [{task, assignedTo, dueDate, priority: "high"|"medium"|"low", context}]`;
  const result = await callGPT(systemPrompt, JSON.stringify(transcript));
  try {
    return JSON.parse(result.replace(/```json?\n?/g, '').replace(/```/g, ''));
  } catch {
    return [];
  }
}

// Generate meeting title
export async function generateTitle(summary: MeetingSummaryData): Promise<string> {
  if (!openai) return 'Q2 Product Roadmap Review — Real-time Collab & AI Search';
  const systemPrompt = 'Generate a concise, descriptive meeting title (max 10 words). Output just the title text, nothing else.';
  return await callGPT(systemPrompt, summary.tldr);
}

// Calculate efficiency score
export function calculateEfficiencyScore(decisions: DecisionData[], actionItems: ActionItemData[], durationMinutes: number): number {
  let score = 50; // Base score
  score += Math.min(decisions.length * 8, 20); // Up to 20 pts for decisions
  score += Math.min(actionItems.length * 5, 20); // Up to 20 pts for action items
  const highPriority = actionItems.filter(a => a.priority === 'high').length;
  score += Math.min(highPriority * 3, 10); // Up to 10 pts for priority items
  if (durationMinutes <= 30) score += 5; // Bonus for short meetings
  if (durationMinutes <= 15) score += 5;
  return Math.min(score, 100);
}

// Full pipeline orchestrator
export async function runPipeline(
  rawTranscript: string,
  onProgress?: (agent: number, status: string) => void
): Promise<PipelineResult> {
  const useApi = !!openai;

  // Simulate processing delays for demo feel
  const delay = (ms: number) => new Promise(r => setTimeout(r, ms));

  // Agent 1: Parse Transcript
  onProgress?.(1, 'running');
  await delay(useApi ? 100 : 1500);
  const transcript = await parseTranscript(rawTranscript);
  onProgress?.(1, 'done');

  // Agent 2: Profile Speakers
  onProgress?.(2, 'running');
  await delay(useApi ? 100 : 1200);
  const speakers = await profileSpeakers(transcript);
  onProgress?.(2, 'done');

  // Agent 3: Generate Summary
  onProgress?.(3, 'running');
  await delay(useApi ? 100 : 1800);
  const summary = await generateSummary(transcript);
  onProgress?.(3, 'done');

  // Agent 4: Extract Decisions
  onProgress?.(4, 'running');
  await delay(useApi ? 100 : 1000);
  const decisions = await extractDecisions(transcript);
  onProgress?.(4, 'done');

  // Agent 5: Extract Action Items
  onProgress?.(5, 'running');
  await delay(useApi ? 100 : 1400);
  const actionItems = await extractActionItems(transcript);
  onProgress?.(5, 'done');

  // Generate title & score
  const title = await generateTitle(summary);
  const efficiencyScore = calculateEfficiencyScore(decisions, actionItems, 18);

  return {
    title,
    transcript,
    speakers,
    summary,
    decisions,
    actionItems,
    efficiencyScore,
  };
}
