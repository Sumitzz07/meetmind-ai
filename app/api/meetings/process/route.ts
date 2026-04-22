import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { runPipeline } from '@/lib/agents/pipeline';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const { transcript, templateId } = await req.json();

    if (!transcript || transcript.trim().length === 0) {
      return NextResponse.json({ error: 'Transcript is required' }, { status: 400 });
    }

    // Create meeting record with "processing" status
    const meeting = await prisma.meeting.create({
      data: {
        title: 'Processing...',
        rawTranscript: transcript,
        status: 'processing',
        templateId,
        userId: user.id,
      },
    });

    // Run the multi-agent pipeline
    try {
      const result = await runPipeline(transcript);

      // Update meeting with results
      await prisma.meeting.update({
        where: { id: meeting.id },
        data: {
          title: result.title,
          type: result.summary.meetingType,
          status: 'done',
          duration: 18,
          efficiencyScore: result.efficiencyScore,
        },
      });

      // Save summary
      await prisma.meetingSummary.create({
        data: {
          meetingId: meeting.id,
          tldr: result.summary.tldr,
          executiveBullets: JSON.stringify(result.summary.executiveBullets),
          fullSummary: result.summary.fullSummary,
          meetingType: result.summary.meetingType,
          tags: JSON.stringify(result.summary.tags),
        },
      });

      // Save speakers
      for (const speaker of result.speakers) {
        await prisma.speaker.create({
          data: {
            meetingId: meeting.id,
            name: speaker.name,
            inferredRole: speaker.inferredRole,
            topicsOwned: JSON.stringify(speaker.topicsOwned),
            speakingTimePct: speaker.speakingTimePct,
          },
        });
      }

      // Save decisions
      for (const decision of result.decisions) {
        await prisma.decision.create({
          data: {
            meetingId: meeting.id,
            decision: decision.decision,
            madeBy: decision.madeBy,
            rationale: decision.rationale,
            timestamp: decision.timestamp,
          },
        });
      }

      // Save action items
      for (const item of result.actionItems) {
        await prisma.actionItem.create({
          data: {
            meetingId: meeting.id,
            task: item.task,
            assignedTo: item.assignedTo,
            dueDate: item.dueDate,
            priority: item.priority,
            context: item.context,
            status: 'todo',
          },
        });
      }

      return NextResponse.json({ meetingId: meeting.id, status: 'done' });
    } catch (pipelineError) {
      await prisma.meeting.update({
        where: { id: meeting.id },
        data: { status: 'failed' },
      });
      console.error('Pipeline error:', pipelineError);
      return NextResponse.json({ error: 'Processing failed' }, { status: 500 });
    }
  } catch (error) {
    console.error('Process error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
