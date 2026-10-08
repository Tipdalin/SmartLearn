import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const STEPS = ["Enter code", "Preview", "Join"] as const;

/** 1 Enter code · 2 Preview · 3 Join — state is conveyed by number/check icon and text, not color alone. */
export function JoinSteps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <nav aria-label="Join progress">
      <ol className="flex items-center gap-2 text-sm">
        {STEPS.map((label, index) => {
          const step = index + 1;
          const done = step < current;
          const active = step === current;
          return (
            <li key={label} className="flex min-w-0 flex-1 items-center gap-2" aria-current={active ? "step" : undefined}>
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums",
                  done && "border-primary bg-primary text-primary-foreground",
                  active && "border-primary bg-primary-soft text-primary-soft-foreground",
                  !done && !active && "border-border bg-surface text-fg-muted",
                )}
              >
                {done ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : step}
              </span>
              <span className={cn("truncate", active ? "font-medium text-fg" : "text-fg-muted")}>
                {label}
                {done && <span className="sr-only"> (completed)</span>}
              </span>
              {step < STEPS.length && <span aria-hidden className="h-px min-w-4 flex-1 bg-border" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
