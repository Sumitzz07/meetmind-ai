import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;

    const meeting = await prisma.meeting.findFirst({
      where: { shareToken: token, isPublic: true },
      include: {
        summary: true,
        speakers: true,
        decisions: true,
        actionItems: true,
      },
    });

    if (!meeting) {
      return NextResponse.json({ error: 'Not found or not public' }, { status: 404 });
    }

    return NextResponse.json(meeting);
  } catch (error) {
    console.error('Shared GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
