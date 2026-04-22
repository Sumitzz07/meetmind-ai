// Mock AI Agent Pipeline - Works without API key using realistic demo data
// When OPENAI_API_KEY is set, uses real GPT-4 calls

export interface TranscriptEntry {
  speaker: string;
  text: string;
  timestamp?: string;
}

export interface SpeakerProfile {
  name: string;
  inferredRole: string;
  topicsOwned: string[];
  speakingTimePct: number;
}

export interface MeetingSummaryData {
  tldr: string;
  executiveBullets: string[];
  fullSummary: string;
  meetingType: string;
  tags: string[];
}

export interface DecisionData {
  decision: string;
  madeBy: string;
  rationale: string;
  timestamp?: string;
}

export interface ActionItemData {
  task: string;
  assignedTo: string;
  dueDate: string;
  priority: 'high' | 'medium' | 'low';
  context: string;
}

export interface PipelineResult {
  transcript: TranscriptEntry[];
  speakers: SpeakerProfile[];
  summary: MeetingSummaryData;
  decisions: DecisionData[];
  actionItems: ActionItemData[];
  efficiencyScore: number;
  title: string;
}

export type AgentStatus = 'pending' | 'running' | 'done' | 'error';

export interface PipelineProgress {
  agent1: AgentStatus;
  agent2: AgentStatus;
  agent3: AgentStatus;
  agent4: AgentStatus;
  agent5: AgentStatus;
  currentAgent: number;
}
