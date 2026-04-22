import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { actionItemId, status } = await req.json();

    await prisma.actionItem.update({
      where: { id: actionItemId },
      data: { status },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Action item update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
