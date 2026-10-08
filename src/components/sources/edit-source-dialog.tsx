"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useUpdateSource } from "@/features/sources/queries";
import { parseTags } from "@/lib/validations/workspace";
import type { Source } from "@/types";

interface EditSourceDialogProps {
  source: Source;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditSourceDialog({ source, open, onOpenChange }: EditSourceDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="sm">
        {/* Keyed form resets local state each time the dialog opens. */}
        {open && <EditSourceForm key={source.id} source={source} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function EditSourceForm({ source, onDone }: { source: Source; onDone: () => void }) {
  const update = useUpdateSource();
  const [title, setTitle] = useState(source.title);
  const [tags, setTags] = useState(source.tags.join(", "));
  const error = title.trim().length < 1 ? "Title is required" : undefined;

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (error) return;
        update.mutate({ id: source.id, data: { title: title.trim(), tags: parseTags(tags) } }, { onSuccess: onDone });
      }}
      className="flex min-h-0 flex-col"
    >
      <DialogHeader title="Edit source" />
      <DialogBody className="flex flex-col gap-4">
        <Field label="Title" required error={error}>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
        </Field>
        <Field label="Tags" hint="Separate tags with commas">
          <Input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="lecture, exam" />
        </Field>
      </DialogBody>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={update.isPending} disabled={Boolean(error)}>
          Save
        </Button>
      </DialogFooter>
    </form>
  );
}
