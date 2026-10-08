"use client";

import { ExternalLink, FolderOpen, Trash2, Upload } from "lucide-react";
import { useId, useState } from "react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { RelativeTime } from "@/components/shared/misc";
import { EmptyState } from "@/components/shared/states";
import { SourceTypeIcon } from "@/components/sources/source-type-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDeleteMaterial } from "@/features/classroom/queries";
import type { Material, MaterialType } from "@/types";

const GROUPS: { label: string; types: MaterialType[] }[] = [
  { label: "Documents", types: ["PDF", "PPTX", "DOCX"] },
  { label: "Videos", types: ["VIDEO", "YOUTUBE"] },
  { label: "Audio", types: ["AUDIO"] },
];

interface MaterialListProps {
  materials: Material[];
  classroomId: string;
  isInstructor: boolean;
  onUpload: () => void;
}

export function MaterialList({ materials, classroomId, isInstructor, onUpload }: MaterialListProps) {
  const [deleting, setDeleting] = useState<Material | null>(null);
  const remove = useDeleteMaterial(classroomId);
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <h3 id={headingId} className="text-sm font-semibold text-fg">
        Materials
      </h3>
      {materials.length === 0 ? (
        <EmptyState
          compact
          icon={FolderOpen}
          title="No materials yet"
          description={isInstructor ? "Upload slides, readings, recordings or a YouTube link." : "Materials will appear here once your instructor uploads them."}
          action={
            isInstructor ? (
              <Button size="sm" variant="outline" onClick={onUpload}>
                <Upload aria-hidden /> Upload material
              </Button>
            ) : undefined
          }
        />
      ) : (
        GROUPS.map((group) => {
          const items = materials.filter((m) => group.types.includes(m.type));
          if (items.length === 0) return null;
          return (
            <div key={group.label} className="flex flex-col gap-2">
              <h4 className="text-xs font-medium tracking-wide text-fg-muted uppercase">
                {group.label} <span className="tabular-nums">({items.length})</span>
              </h4>
              <ul className="flex flex-col gap-2">
                {items.map((material) => (
                  <MaterialItem
                    key={material.id}
                    material={material}
                    canDelete={isInstructor}
                    onDelete={() => setDeleting(material)}
                  />
                ))}
              </ul>
            </div>
          );
        })
      )}

      {isInstructor && (
        <ConfirmDialog
          open={deleting !== null}
          onOpenChange={(open) => !open && setDeleting(null)}
          title="Delete material?"
          description={
            <>
              <strong className="font-semibold text-fg">{deleting?.title}</strong> will be removed from this lesson for all
              students, including every previous version.
            </>
          }
          confirmLabel="Delete"
          destructive
          loading={remove.isPending}
          onConfirm={() => deleting && remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
        />
      )}
    </section>
  );
}

function MaterialItem({ material, canDelete, onDelete }: { material: Material; canDelete: boolean; onDelete: () => void }) {
  return (
    <li className="flex gap-3 rounded-md border border-border bg-surface p-3">
      <SourceTypeIcon type={material.type} size="sm" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="text-sm font-medium text-fg">{material.title}</p>
          <Badge tone="outline" title={`Version ${material.version}`}>
            v{material.version}
          </Badge>
        </div>
        {material.description && <p className="mt-0.5 text-sm text-fg-secondary">{material.description}</p>}
        <p className="mt-1 text-xs text-fg-muted">
          {material.fileName && <span className="break-all">{material.fileName} · </span>}
          Updated <RelativeTime date={material.updatedAt} />
        </p>
        {(material.topics.length > 0 || material.tags.length > 0) && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {material.topics.map((topic) => (
              <Badge key={`topic-${topic}`} tone="primary">
                <span className="sr-only">Topic: </span>
                {topic}
              </Badge>
            ))}
            {material.tags.map((tag) => (
              <Badge key={`tag-${tag}`} tone="neutral">
                <span className="sr-only">Tag: </span>#{tag}
              </Badge>
            ))}
          </div>
        )}
      </div>
      <div className="flex shrink-0 items-start gap-1">
        {material.url && (
          <Button asChild variant="ghost" size="icon-sm">
            <a href={material.url} target="_blank" rel="noreferrer" aria-label={`Open ${material.title} in a new tab`}>
              <ExternalLink aria-hidden />
            </a>
          </Button>
        )}
        {canDelete && (
          <Button variant="ghost" size="icon-sm" onClick={onDelete} aria-label={`Delete ${material.title}`}>
            <Trash2 aria-hidden />
          </Button>
        )}
      </div>
    </li>
  );
}
