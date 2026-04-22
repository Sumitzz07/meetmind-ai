import { Template } from '@prisma/client';

export interface DefaultTemplate {
  name: string;
  description: string;
  category: string;
  systemPromptOverrides: Record<string, string>;
}

export const defaultTemplates: DefaultTemplate[] = [
  {
    name: 'Daily Standup',
    description: 'Quick daily sync — focuses on blockers, progress, and plans',
    category: 'Engineering',
    systemPromptOverrides: {
      summarizer: 'Focus on: what was done yesterday, what is planned today, and any blockers mentioned.',
      actionItems: 'Extract blockers as high-priority action items. Focus on unblocking tasks.',
      decisions: 'Identify any prioritization shifts or escalation decisions.',
    },
  },
  {
    name: 'Sprint Review',
    description: 'End-of-sprint demo and review meeting',
    category: 'Engineering',
    systemPromptOverrides: {
      summarizer: 'Focus on completed work, demos given, stakeholder feedback, and sprint metrics.',
      actionItems: 'Extract follow-up items from stakeholder feedback and incomplete stories.',
      decisions: 'Identify acceptance/rejection of sprint deliverables.',
    },
  },
  {
    name: 'Sales Call',
    description: 'Customer or prospect sales conversation analysis',
    category: 'Sales',
    systemPromptOverrides: {
      summarizer: 'Focus on customer pain points, product fit, objections raised, and next steps.',
      speakerProfiler: 'Identify the prospect vs sales rep. Note decision-maker signals.',
      actionItems: 'Extract follow-up commitments, proposal deadlines, and demo requests.',
      decisions: 'Identify buying signals and commitment statements.',
    },
  },
  {
    name: '1-on-1 Meeting',
    description: 'Manager-report one-on-one conversation',
    category: 'HR',
    systemPromptOverrides: {
      summarizer: 'Focus on career development, feedback given/received, personal goals, and concerns.',
      actionItems: 'Extract development goals, feedback follow-ups, and coaching commitments.',
      decisions: 'Identify promotion discussions, role changes, or performance agreements.',
    },
  },
  {
    name: 'Board Meeting',
    description: 'Executive board or leadership meeting',
    category: 'General',
    systemPromptOverrides: {
      summarizer: 'Focus on strategic decisions, financial metrics, risk assessment, and long-term planning.',
      decisions: 'Prioritize board resolutions and strategic pivots. Note voting outcomes.',
      actionItems: 'Extract executive action items with clear ownership and deadlines.',
    },
  },
  {
    name: 'Brainstorming Session',
    description: 'Creative ideation and brainstorming meeting',
    category: 'General',
    systemPromptOverrides: {
      summarizer: 'Capture all ideas proposed, groupings/themes, and which ideas gained traction.',
      decisions: 'Identify which ideas were selected for further exploration vs parked.',
      actionItems: 'Extract research tasks, prototype requests, and follow-up explorations.',
    },
  },
];
