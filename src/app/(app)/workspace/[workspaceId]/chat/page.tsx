import type { Metadata } from "next";
import { Suspense } from "react";
import { ChatView } from "@/components/ai/chat-view";
import { ChatSkeleton } from "@/components/ai/chat-skeleton";

export const metadata: Metadata = { title: "AI Chat" };

export default function WorkspaceChatPage({ params }: PageProps<"/workspace/[workspaceId]/chat">) {
  return (
    <Suspense fallback={<ChatSkeleton />}>
      {params.then(({ workspaceId }) => (
        <ChatView workspaceId={workspaceId} />
      ))}
    </Suspense>
  );
}
