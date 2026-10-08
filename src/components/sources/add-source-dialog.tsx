"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FileUp, Globe, Mic, MonitorPlay, Video } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FileUploader } from "@/components/shared/file-uploader";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAddLinkSource, useUploadSourceFile } from "@/features/sources/queries";
import { AUDIO_ACCEPT, DOCUMENT_ACCEPT, MAX_UPLOAD_BYTES, VIDEO_ACCEPT } from "@/lib/constants/sources";
import { formatBytes } from "@/lib/utils/format";
import {
  linkSourceSchema,
  parseTags,
  youtubeSourceSchema,
  type LinkSourceValues,
  type YoutubeSourceValues,
} from "@/lib/validations/workspace";
import { AudioRecorder } from "./audio-recorder";

type Mode = "file" | "url" | "youtube" | "audio" | "video";

interface AddSourceDialogProps {
  workspaceId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultMode?: Mode;
}

export function AddSourceDialog({ workspaceId, open, onOpenChange, defaultMode = "file" }: AddSourceDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader
          title="Add sources"
          description="Upload course materials or link to content. We'll extract the text so you can chat with it and generate study material."
        />
        {open && <AddSourceTabs workspaceId={workspaceId} defaultMode={defaultMode} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function AddSourceTabs({ workspaceId, defaultMode, onDone }: { workspaceId: string; defaultMode: Mode; onDone: () => void }) {
  const [mode, setMode] = useState<Mode>(defaultMode);
  return (
    <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)} className="flex min-h-0 flex-col">
      <div className="px-5">
        <TabsList aria-label="Source type">
          <TabsTrigger value="file">
            <FileUp aria-hidden /> Upload file
          </TabsTrigger>
          <TabsTrigger value="url">
            <Globe aria-hidden /> Web URL
          </TabsTrigger>
          <TabsTrigger value="youtube">
            <MonitorPlay aria-hidden /> YouTube
          </TabsTrigger>
          <TabsTrigger value="audio">
            <Mic aria-hidden /> Audio
          </TabsTrigger>
          <TabsTrigger value="video">
            <Video aria-hidden /> Video
          </TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="file" className="pt-0">
        <FileUploadForm
          workspaceId={workspaceId}
          accept={DOCUMENT_ACCEPT}
          multiple
          hint={`PDF, Word, PowerPoint, Excel, CSV, TXT, Markdown or images · up to ${formatBytes(MAX_UPLOAD_BYTES)} each`}
          onDone={onDone}
        />
      </TabsContent>
      <TabsContent value="url" className="pt-0">
        <UrlForm workspaceId={workspaceId} onDone={onDone} />
      </TabsContent>
      <TabsContent value="youtube" className="pt-0">
        <YoutubeForm workspaceId={workspaceId} onDone={onDone} />
      </TabsContent>
      <TabsContent value="audio" className="pt-0">
        <AudioForm workspaceId={workspaceId} onDone={onDone} />
      </TabsContent>
      <TabsContent value="video" className="pt-0">
        <FileUploadForm
          workspaceId={workspaceId}
          accept={VIDEO_ACCEPT}
          hint={`MP4, MOV or MKV · up to ${formatBytes(MAX_UPLOAD_BYTES)}. We'll transcribe the audio track.`}
          onDone={onDone}
        />
      </TabsContent>
    </Tabs>
  );
}

function TagsField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <Field label="Tags" hint="Optional — separate with commas">
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder="lecture, week-3" />
    </Field>
  );
}

function FileUploadForm({
  workspaceId,
  accept,
  multiple,
  hint,
  onDone,
}: {
  workspaceId: string;
  accept: string;
  multiple?: boolean;
  hint: string;
  onDone: () => void;
}) {
  const upload = useUploadSourceFile();
  const [files, setFiles] = useState<File[]>([]);
  const [tags, setTags] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const submit = async () => {
    setSubmitted(true);
    if (files.length === 0) return;
    const results = await Promise.allSettled(
      files.map((file) => upload.mutateAsync({ workspaceId, file, tags: parseTags(tags) })),
    );
    const ok = results.filter((r) => r.status === "fulfilled").length;
    if (ok > 0) {
      toast.success(`${ok} ${ok === 1 ? "source" : "sources"} uploading. You can keep working while we process them.`);
      onDone();
    }
  };

  return (
    <>
      <DialogBody className="flex flex-col gap-4">
        <FileUploader
          accept={accept}
          multiple={multiple}
          maxBytes={MAX_UPLOAD_BYTES}
          files={files}
          onFilesChange={setFiles}
          hint={hint}
          invalid={submitted && files.length === 0}
        />
        {submitted && files.length === 0 && (
          <p role="alert" className="-mt-2 text-xs font-medium text-danger">
            Choose at least one file
          </p>
        )}
        <TagsField value={tags} onChange={setTags} />
      </DialogBody>
      <DialogFooter>
        <Button variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button onClick={submit} loading={upload.isPending}>
          Upload {files.length > 1 ? `${files.length} files` : ""}
        </Button>
      </DialogFooter>
    </>
  );
}

function AudioForm({ workspaceId, onDone }: { workspaceId: string; onDone: () => void }) {
  const [source, setSource] = useState<"record" | "upload">("record");
  const [recording, setRecording] = useState<File | null>(null);
  const upload = useUploadSourceFile();

  if (source === "upload") {
    return (
      <>
        <div className="px-5 pt-1">
          <Button variant="link" size="sm" onClick={() => setSource("record")}>
            Record instead
          </Button>
        </div>
        <FileUploadForm
          workspaceId={workspaceId}
          accept={AUDIO_ACCEPT}
          hint="MP3, WAV, M4A or OGG — lecture recordings, podcasts, voice notes"
          onDone={onDone}
        />
      </>
    );
  }

  return (
    <>
      <DialogBody className="flex flex-col gap-3">
        <p className="text-sm text-fg-muted">
          Record a lecture or your own explanation. We&apos;ll transcribe it into a searchable source.{" "}
          <Button variant="link" size="sm" onClick={() => setSource("upload")}>
            Upload an audio file instead
          </Button>
        </p>
        <AudioRecorder onRecorded={setRecording} />
      </DialogBody>
      <DialogFooter>
        <Button variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button
          disabled={!recording}
          loading={upload.isPending}
          onClick={() =>
            recording &&
            upload.mutate(
              { workspaceId, file: recording, tags: ["recording"] },
              {
                onSuccess: () => {
                  toast.success("Recording uploaded. Transcription has started.");
                  onDone();
                },
              },
            )
          }
        >
          Add recording
        </Button>
      </DialogFooter>
    </>
  );
}

function UrlForm({ workspaceId, onDone }: { workspaceId: string; onDone: () => void }) {
  const add = useAddLinkSource();
  const [tags, setTags] = useState("");
  const { register, handleSubmit, formState } = useForm<LinkSourceValues>({
    resolver: zodResolver(linkSourceSchema),
    defaultValues: { url: "", title: "" },
  });
  return (
    <form
      noValidate
      onSubmit={handleSubmit((v) =>
        add.mutate({ workspaceId, type: "URL", url: v.url, title: v.title, tags: parseTags(tags) }, { onSuccess: onDone }),
      )}
    >
      <DialogBody className="flex flex-col gap-4">
        <Field label="Web page URL" required error={formState.errors.url?.message} hint="Articles, documentation and blog posts work best">
          <Input type="url" inputMode="url" placeholder="https://" autoFocus {...register("url")} />
        </Field>
        <Field label="Title" hint="Optional — we'll use the page title if empty">
          <Input {...register("title")} />
        </Field>
        <TagsField value={tags} onChange={setTags} />
      </DialogBody>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={add.isPending}>
          Add URL
        </Button>
      </DialogFooter>
    </form>
  );
}

function YoutubeForm({ workspaceId, onDone }: { workspaceId: string; onDone: () => void }) {
  const add = useAddLinkSource();
  const [tags, setTags] = useState("");
  const { register, handleSubmit, formState } = useForm<YoutubeSourceValues>({
    resolver: zodResolver(youtubeSourceSchema),
    defaultValues: { url: "", title: "" },
  });
  return (
    <form
      noValidate
      onSubmit={handleSubmit((v) =>
        add.mutate(
          { workspaceId, type: "YOUTUBE", url: v.url, title: v.title, tags: parseTags(tags) },
          { onSuccess: onDone },
        ),
      )}
    >
      <DialogBody className="flex flex-col gap-4">
        <Field label="YouTube link" required error={formState.errors.url?.message} hint="We'll use the video's captions or transcribe the audio">
          <Input inputMode="url" placeholder="https://www.youtube.com/watch?v=…" autoFocus {...register("url")} />
        </Field>
        <Field label="Title" hint="Optional">
          <Input {...register("title")} />
        </Field>
        <TagsField value={tags} onChange={setTags} />
      </DialogBody>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={add.isPending}>
          Add video
        </Button>
      </DialogFooter>
    </form>
  );
}
