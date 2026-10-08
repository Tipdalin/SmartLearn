"use client";

import { Download, Pencil, Save, StickyNote } from "lucide-react";
import { useState } from "react";
import { Markdown } from "@/components/shared/markdown";
import { CopyButton } from "@/components/shared/misc";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { useUpdateGenerated } from "@/features/learning/queries";
import { useCreateNote } from "@/features/notes/queries";
import { GENERATION_TYPE_LABELS } from "@/lib/constants/generation";
import { downloadTextFile, slugify } from "@/lib/utils/download";
import { formatDate } from "@/lib/utils/format";
import type { GeneratedContent } from "@/types";

/** Displays a text generation with Save-to-notes, Edit, Export and Copy actions. */
export function GeneratedContentView({ item: initial, sourceTitles }: { item: GeneratedContent; sourceTitles?: string[] }) {
  const update = useUpdateGenerated(initial.workspaceId);
  // Show the latest saved edit immediately, even if the parent still holds the old object.
  const item = update.data?.id === initial.id ? update.data : initial;
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(item.title);
  const [content, setContent] = useState(item.content);
  const [savedNote, setSavedNote] = useState(false);
  const createNote = useCreateNote();

  const startEditing = () => {
    setTitle(item.title);
    setContent(item.content);
    setEditing(true);
  };

  return (
    <article className="flex flex-col gap-4">
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="primary">{GENERATION_TYPE_LABELS[item.type]}</Badge>
          <span className="text-xs text-fg-muted">Generated {formatDate(item.createdAt)}</span>
        </div>
        {!editing && <h2 className="text-lg font-semibold text-fg">{item.title}</h2>}
        {sourceTitles && sourceTitles.length > 0 && (
          <p className="text-xs text-fg-muted">From: {sourceTitles.join(" · ")}</p>
        )}
        {!editing && (
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={savedNote}
              loading={createNote.isPending}
              onClick={() =>
                createNote.mutate(
                  {
                    workspaceId: item.workspaceId,
                    title: item.title,
                    content: item.content,
                    sourceIds: item.sourceIds,
                    tags: [GENERATION_TYPE_LABELS[item.type].toLowerCase()],
                    generatedBy: "AI",
                  },
                  { onSuccess: () => setSavedNote(true) },
                )
              }
            >
              <StickyNote aria-hidden /> {savedNote ? "Saved to notes" : "Save to notes"}
            </Button>
            <Button variant="outline" size="sm" onClick={startEditing}>
              <Pencil aria-hidden /> Edit
            </Button>
            <Button variant="outline" size="sm" onClick={() => downloadTextFile(`${slugify(item.title)}.md`, item.content)}>
              <Download aria-hidden /> Export .md
            </Button>
            <CopyButton value={item.content} variant="outline" />
          </div>
        )}
      </header>

      {editing ? (
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            update.mutate({ id: item.id, data: { title: title.trim() || item.title, content } }, { onSuccess: () => setEditing(false) });
          }}
        >
          <Field label="Title">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field label="Content" hint="Markdown is supported">
            <Textarea value={content} onChange={(e) => setContent(e.target.value)} rows={18} className="font-mono text-[13px]" />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={update.isPending}>
              <Save aria-hidden /> Save changes
            </Button>
          </div>
        </form>
      ) : (
        <div className="rounded-lg border border-border bg-surface p-5">
          <Markdown content={item.content} />
        </div>
      )}
    </article>
  );
}
