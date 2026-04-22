import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { v4 as uuidv4 } from 'uuid';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { isPublic } = await req.json();
    const shareToken = uuidv4().replace(/-/g, '').substring(0, 16);

    await prisma.meeting.update({
      where: { id },
      data: { shareToken, isPublic: isPublic ?? false },
    });

    const shareUrl = `${process.env.NEXTAUTH_URL}/shared/${shareToken}`;
    return NextResponse.json({ shareUrl, shareToken });
  } catch (error) {
    console.error('Share error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
