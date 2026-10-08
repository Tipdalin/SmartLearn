"use client";

import {
  BookMarked,
  BookOpen,
  Check,
  FileText,
  Layers,
  Lightbulb,
  ListChecks,
  ScrollText,
  Sparkles,
  StickyNote,
  Target,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ListSkeleton } from "@/components/shared/page-skeleton";
import { useGenerate } from "@/features/learning/queries";
import { useSources } from "@/features/sources/queries";
import {
  GENERATION_TYPE_DESCRIPTIONS,
  GENERATION_TYPE_LABELS,
  GENERATION_TYPES,
} from "@/lib/constants/generation";
import { cn } from "@/lib/utils/cn";
import type { GeneratedContent, GenerationType } from "@/types";
import { GeneratedContentView } from "./generated-content-view";
import { SourcePicker } from "./source-picker";

const typeIcons: Record<GenerationType, LucideIcon> = {
  SUMMARY: FileText,
  DETAILED_SUMMARY: ScrollText,
  KEY_CONCEPTS: Lightbulb,
  DEFINITIONS: BookOpen,
  LEARNING_OBJECTIVES: Target,
  NOTES: StickyNote,
  QUIZ: ListChecks,
  FLASHCARDS: Layers,
  STUDY_GUIDE: BookMarked,
};

const STEPS = ["Sources", "Type", "Instructions"] as const;

interface GenerateDialogProps {
  workspaceId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Restrict the selectable output types (e.g. only QUIZ on the Quizzes page). */
  types?: GenerationType[];
  defaultType?: GenerationType;
  defaultSourceIds?: string[];
}

export function GenerateDialog(props: GenerateDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent size="lg">
        {props.open && <GenerateFlow {...props} />}
      </DialogContent>
    </Dialog>
  );
}

function Stepper({ step }: { step: number }) {
  return (
    <ol className="flex items-center gap-2 text-xs font-medium" aria-label="Progress">
      {STEPS.map((label, i) => {
        const done = i < step;
        const current = i === step;
        return (
          <li key={label} className="flex items-center gap-2" aria-current={current ? "step" : undefined}>
            <span
              className={cn(
                "flex size-5 items-center justify-center rounded-full border text-[11px]",
                done && "border-primary bg-primary text-primary-foreground",
                current && "border-primary text-primary",
                !done && !current && "border-border text-fg-muted",
              )}
            >
              {done ? <Check className="size-3" aria-hidden /> : i + 1}
            </span>
            <span className={cn(current ? "text-fg" : "text-fg-muted", "hidden sm:inline")}>{label}</span>
            {i < STEPS.length - 1 && <span className="h-px w-6 bg-border" aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}

function GenerateFlow({ workspaceId, onOpenChange, types = GENERATION_TYPES, defaultType, defaultSourceIds }: GenerateDialogProps) {
  const sources = useSources(workspaceId);
  const ready = useMemo(() => (sources.data ?? []).filter((s) => s.status === "READY"), [sources.data]);
  const generate = useGenerate();

  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<string[] | null>(defaultSourceIds ?? null);
  const [type, setType] = useState<GenerationType>(defaultType ?? types[0]!);
  const [instructions, setInstructions] = useState("");
  const [itemCount, setItemCount] = useState("8");
  const [result, setResult] = useState<GeneratedContent | null>(null);

  // Default to all ready sources once they load.
  const selectedIds = selected ?? ready.map((s) => s.id);
  const countable = type === "QUIZ" || type === "FLASHCARDS";

  const submit = () =>
    generate.mutate(
      {
        workspaceId,
        sourceIds: selectedIds,
        type,
        instructions: instructions.trim() || undefined,
        itemCount: countable ? Number(itemCount) : undefined,
      },
      { onSuccess: setResult },
    );

  if (result) {
    const sourceTitles = ready.filter((s) => result.sourceIds.includes(s.id)).map((s) => s.title);
    return (
      <>
        <DialogHeader title="Your study material is ready" />
        <DialogBody>
          {result.quizId || result.deckId ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-success-soft text-success">
                <Check className="size-6" aria-hidden />
              </span>
              <h3 className="text-base font-semibold">{result.title}</h3>
              <p className="max-w-sm text-sm text-fg-muted">
                {result.quizId ? "Your quiz has been saved to this workspace." : "Your flashcard deck has been saved to this workspace."}
              </p>
              <Button asChild>
                <Link
                  href={
                    result.quizId
                      ? `/workspace/${workspaceId}/quizzes/${result.quizId}`
                      : `/workspace/${workspaceId}/flashcards/${result.deckId}`
                  }
                  onClick={() => onOpenChange(false)}
                >
                  {result.quizId ? "Start quiz" : "Study flashcards"}
                </Link>
              </Button>
            </div>
          ) : (
            <GeneratedContentView item={result} sourceTitles={sourceTitles} />
          )}
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" onClick={() => setResult(null)}>
            Generate another
          </Button>
          <Button onClick={() => onOpenChange(false)}>Done</Button>
        </DialogFooter>
      </>
    );
  }

  if (generate.isPending) {
    return (
      <>
        <DialogHeader title={`Generating ${GENERATION_TYPE_LABELS[type].toLowerCase()}…`} />
        <DialogBody>
          <div role="status" className="flex flex-col gap-4 py-4">
            <p className="flex items-center gap-2 text-sm text-fg-muted">
              <Sparkles className="size-4 animate-pulse text-primary" aria-hidden />
              Reading {selectedIds.length} {selectedIds.length === 1 ? "source" : "sources"} and drafting your material
            </p>
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-full" />
          </div>
        </DialogBody>
      </>
    );
  }

  return (
    <>
      <DialogHeader title="Generate study material" description="Turn your sources into summaries, notes, quizzes and more." />
      <div className="border-b border-border px-5 py-3">
        <Stepper step={step} />
      </div>
      <DialogBody className="min-h-72">
        {step === 0 &&
          (sources.isPending ? (
            <ListSkeleton rows={4} className="h-11" />
          ) : (
            <SourcePicker sources={ready} selected={selectedIds} onChange={setSelected} />
          ))}

        {step === 1 && (
          <div role="radiogroup" aria-label="Output type" className="grid gap-2 sm:grid-cols-2">
            {types.map((t) => {
              const Icon = typeIcons[t];
              const checked = t === type;
              return (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  onClick={() => setType(t)}
                  className={cn(
                    "flex items-start gap-3 rounded-lg border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    checked ? "border-primary bg-primary-soft/60" : "border-border hover:bg-surface-hover",
                  )}
                >
                  <Icon className={cn("mt-0.5 size-5 shrink-0", checked ? "text-primary" : "text-fg-muted")} aria-hidden />
                  <span>
                    <span className="block text-sm font-medium text-fg">{GENERATION_TYPE_LABELS[t]}</span>
                    <span className="block text-xs text-fg-muted">{GENERATION_TYPE_DESCRIPTIONS[t]}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-4">
            <div className="rounded-md bg-surface-secondary px-3 py-2.5 text-sm text-fg-secondary">
              <strong className="font-medium text-fg">{GENERATION_TYPE_LABELS[type]}</strong> from {selectedIds.length}{" "}
              {selectedIds.length === 1 ? "source" : "sources"}
            </div>
            {countable && (
              <Field label={type === "QUIZ" ? "Number of questions" : "Number of cards"}>
                <Select value={itemCount} onValueChange={setItemCount}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["5", "8", "10", "15", "20"].map((n) => (
                      <SelectItem key={n} value={n}>
                        {n}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
            <Field label="Instructions" hint="Optional — e.g. “Focus on exam-style questions” or “Explain like I'm new to the topic”">
              <Textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} rows={4} maxLength={500} />
            </Field>
          </div>
        )}
      </DialogBody>
      <DialogFooter>
        {step > 0 ? (
          <Button variant="outline" onClick={() => setStep(step - 1)}>
            Back
          </Button>
        ) : (
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
        )}
        {step < 2 ? (
          <Button onClick={() => setStep(step + 1)} disabled={step === 0 && selectedIds.length === 0}>
            Continue
          </Button>
        ) : (
          <Button onClick={submit}>
            <Sparkles aria-hidden /> Generate
          </Button>
        )}
      </DialogFooter>
    </>
  );
}
