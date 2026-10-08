"use client";

import { Bot, DoorOpen, FolderPlus, Upload } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AddSourceDialog } from "@/components/sources/add-source-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { WorkspaceFormDialog } from "@/components/workspace/workspace-form-dialog";
import { useWorkspaces } from "@/features/workspace/queries";
import { cn } from "@/lib/utils/cn";

const tileClass =
  "flex items-center gap-3 rounded-lg border border-border bg-surface p-3.5 text-left text-sm font-medium text-fg transition-colors hover:border-primary-300 hover:bg-primary-soft/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function TileIcon({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary [&_svg]:size-4.5">
      {children}
    </span>
  );
}

/** Choose a workspace first, then open the Add Source dialog for it. */
function UploadSourceFlow({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { data: workspaces } = useWorkspaces();
  const [workspaceId, setWorkspaceId] = useState("");
  const [addOpen, setAddOpen] = useState(false);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent size="sm">
          <DialogHeader title="Upload a source" description="Pick the workspace this material belongs to." />
          <DialogBody>
            <Field label="Workspace">
              <Select value={workspaceId} onValueChange={setWorkspaceId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a workspace" />
                </SelectTrigger>
                <SelectContent>
                  {workspaces?.map((w) => (
                    <SelectItem key={w.id} value={w.id}>
                      {w.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              disabled={!workspaceId}
              onClick={() => {
                onOpenChange(false);
                setAddOpen(true);
              }}
            >
              Continue
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {workspaceId && <AddSourceDialog workspaceId={workspaceId} open={addOpen} onOpenChange={setAddOpen} />}
    </>
  );
}

export function QuickActions({ className }: { className?: string }) {
  const [createOpen, setCreateOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);

  return (
    <section aria-labelledby="quick-actions" className={className}>
      <h2 id="quick-actions" className="sr-only">
        Quick actions
      </h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <button type="button" className={tileClass} onClick={() => setCreateOpen(true)}>
          <TileIcon>
            <FolderPlus aria-hidden />
          </TileIcon>
          Create workspace
        </button>
        <Link href="/classroom/join" className={tileClass}>
          <TileIcon>
            <DoorOpen aria-hidden />
          </TileIcon>
          Join classroom
        </Link>
        <button type="button" className={tileClass} onClick={() => setUploadOpen(true)}>
          <TileIcon>
            <Upload aria-hidden />
          </TileIcon>
          Upload source
        </button>
        <Link href="/tutor" className={cn(tileClass, "border-primary-200 bg-primary-soft/50 dark:border-primary-800")}>
          <TileIcon>
            <Bot aria-hidden />
          </TileIcon>
          Ask AI
        </Link>
      </div>
      <WorkspaceFormDialog open={createOpen} onOpenChange={setCreateOpen} />
      <UploadSourceFlow open={uploadOpen} onOpenChange={setUploadOpen} />
    </section>
  );
}
