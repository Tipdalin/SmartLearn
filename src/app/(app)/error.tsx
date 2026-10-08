"use client";

import { useEffect } from "react";
import { PageContainer } from "@/components/shared/page-header";
import { ErrorState } from "@/components/shared/states";

export default function AppError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageContainer>
      <ErrorState
        title="Something went wrong."
        description="This page couldn't be displayed. Try again, or come back in a moment."
        onRetry={retry}
      />
    </PageContainer>
  );
}
