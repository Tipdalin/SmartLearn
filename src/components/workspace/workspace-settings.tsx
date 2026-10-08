"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Trash2 } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ErrorState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeleteWorkspace, useUpdateWorkspace, useWorkspace } from "@/features/workspace/queries";
import { cn } from "@/lib/utils/cn";
import { WORKSPACE_COLORS, workspaceSchema, type WorkspaceValues } from "@/lib/validations/workspace";
import type { Workspace } from "@/types";
import { workspaceColorClasses } from "./workspace-color";

export function WorkspaceSettings({ workspaceId }: { workspaceId: string }) {
  const workspace = useWorkspace(workspaceId);
  if (workspace.isPending) return <Skeleton className="h-96" />;
  if (workspace.isError) return <ErrorState onRetry={() => workspace.refetch()} />;
  return <SettingsForm workspace={workspace.data} />;
}

function SettingsForm({ workspace }: { workspace: Workspace }) {
  const update = useUpdateWorkspace(workspace.id);
  const remove = useDeleteWorkspace();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { register, handleSubmit, control, formState, reset } = useForm<WorkspaceValues>({
    resolver: zodResolver(workspaceSchema),
    defaultValues: { name: workspace.name, description: workspace.description, color: workspace.color },
  });

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <Card>
        <CardHeader title="Workspace details" description="Visible only to you." />
        <CardContent>
          <form
            noValidate
            className="flex flex-col gap-4"
            onSubmit={handleSubmit((values) =>
              update.mutate(values, {
                onSuccess: (saved) => {
                  reset({ name: saved.name, description: saved.description, color: saved.color });
                  toast.success("Workspace updated");
                },
              }),
            )}
          >
            <Field label="Name" required error={formState.errors.name?.message}>
              <Input {...register("name")} />
            </Field>
            <Field label="Description" error={formState.errors.description?.message}>
              <Textarea rows={3} {...register("description")} />
            </Field>
            <Controller
              control={control}
              name="color"
              render={({ field }) => (
                <fieldset>
                  <legend className="mb-2 text-sm font-medium text-fg">Color</legend>
                  <div role="radiogroup" className="flex flex-wrap gap-2">
                    {WORKSPACE_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        role="radio"
                        aria-checked={field.value === color}
                        aria-label={workspaceColorClasses[color].label}
                        onClick={() => field.onChange(color)}
                        className={cn(
                          "flex size-8 items-center justify-center rounded-full ring-offset-2 ring-offset-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          workspaceColorClasses[color].dot,
                          field.value === color && "ring-2 ring-fg",
                        )}
                      >
                        {field.value === color && <Check className="size-4 text-white" aria-hidden />}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}
            />
            <div className="flex justify-end">
              <Button type="submit" disabled={!formState.isDirty} loading={update.isPending}>
                Save changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-danger/30">
        <CardHeader title="Danger zone" description="Deleting a workspace removes all of its sources, notes, chats, quizzes and flashcards." />
        <CardContent>
          <Button variant="destructive" onClick={() => setConfirmDelete(true)}>
            <Trash2 aria-hidden /> Delete workspace
          </Button>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Delete “${workspace.name}”?`}
        description="This permanently deletes everything in the workspace and can't be undone."
        confirmLabel="Delete workspace"
        destructive
        loading={remove.isPending}
        onConfirm={() => remove.mutate(workspace.id)}
      />
    </div>
  );
}
