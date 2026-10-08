import type { Metadata } from "next";
import { Suspense } from "react";
import { ChatSkeleton } from "@/components/ai/chat-skeleton";
import { ChatView } from "@/components/ai/chat-view";

export const metadata: Metadata = { title: "AI Tutor" };

export default function TutorPage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <h1 className="sr-only">AI Tutor</h1>
      <Suspense fallback={<ChatSkeleton />}>
        <ChatView workspaceId={null} />
      </Suspense>
    </div>
  );
}
