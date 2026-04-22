'use client';

import { Header } from '@/components/layout/header';
import { Share2, Link as LinkIcon, FileText } from 'lucide-react';

export default function SharedPage() {
  return (
    <>
      <Header title="Shared With Me" />
      <main className="flex-1 p-6">
        <h1 className="text-2xl font-bold text-foreground mb-2">Shared With Me</h1>
        <p className="text-muted-foreground mb-8">Meetings shared by your teammates</p>

        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <Share2 className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">No shared meetings</h3>
          <p className="text-muted-foreground text-center max-w-sm">
            When teammates share meetings with you, they&apos;ll appear here. Share a meeting using the share button on any results page.
          </p>
        </div>
      </main>
    </>
  );
}
