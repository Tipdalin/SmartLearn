"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { useCreateWorkspace, useUpdateWorkspace } from "@/features/workspace/queries";
import { cn } from "@/lib/utils/cn";
import { WORKSPACE_COLORS, workspaceSchema, type WorkspaceValues } from "@/lib/validations/workspace";
import type { Workspace } from "@/types";
import { workspaceColorClasses } from "./workspace-color";

interface WorkspaceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** When provided, the dialog edits this workspace instead of creating one. */
  workspace?: Workspace;
}

const defaults: WorkspaceValues = { name: "", description: "", color: "indigo" };

export function WorkspaceFormDialog({ open, onOpenChange, workspace }: WorkspaceFormDialogProps) {
  const create = useCreateWorkspace();
  const update = useUpdateWorkspace(workspace?.id ?? "");
  const mutation = workspace ? update : create;

  const form = useForm<WorkspaceValues>({ resolver: zodResolver(workspaceSchema), defaultValues: defaults });
  const { register, handleSubmit, control, reset, formState } = form;

  useEffect(() => {
    if (open) {
      reset(workspace ? { name: workspace.name, description: workspace.description, color: workspace.color } : defaults);
    }
  }, [open, workspace, reset]);

  const onSubmit = handleSubmit((values) =>
    mutation.mutate(values, { onSuccess: () => onOpenChange(false) }),
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-col">
          <DialogHeader
            title={workspace ? "Edit workspace" : "Create workspace"}
            description={workspace ? undefined : "A workspace collects sources, notes and AI study material for one topic or course."}
          />
          <DialogBody className="flex flex-col gap-4">
            <Field label="Name" required error={formState.errors.name?.message}>
              <Input placeholder="e.g. Machine Learning" autoFocus {...register("name")} />
            </Field>
            <Field label="Description" hint="Optional — what are you studying here?" error={formState.errors.description?.message}>
              <Textarea rows={3} placeholder="Course, exam or project this workspace is for" {...register("description")} />
            </Field>
            <Controller
              control={control}
              name="color"
              render={({ field }) => (
                <fieldset>
                  <legend className="mb-2 text-sm font-medium text-fg">Color</legend>
                  <div role="radiogroup" className="flex flex-wrap gap-2">
                    {WORKSPACE_COLORS.map((color) => {
                      const selected = field.value === color;
                      return (
                        <button
                          key={color}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          aria-label={workspaceColorClasses[color].label}
                          onClick={() => field.onChange(color)}
                          className={cn(
                            "flex size-8 items-center justify-center rounded-full ring-offset-2 ring-offset-surface transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            workspaceColorClasses[color].dot,
                            selected && "ring-2 ring-fg",
                          )}
                        >
                          {selected && <Check className="size-4 text-white" aria-hidden />}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              )}
            />
          </DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={mutation.isPending}>
              {workspace ? "Save changes" : "Create workspace"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
