"use client";

import { Mic, Square, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { formatDuration } from "@/lib/utils/format";

interface AudioRecorderProps {
  onRecorded: (file: File | null) => void;
}

/** Records audio in the browser with MediaRecorder and hands back a File for upload. */
export function AudioRecorder({ onRecorded }: AudioRecorderProps) {
  const [state, setState] = useState<"idle" | "recording" | "done">("idle");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearInterval(timerRef.current);
      recorderRef.current?.stream.getTracks().forEach((t) => t.stop());
    },
    [],
  );

  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url);
  }, [url]);

  const start = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        const file = new File([blob], `recording-${new Date().toISOString().slice(0, 16).replace(":", "-")}.webm`, {
          type: blob.type,
        });
        setUrl(URL.createObjectURL(blob));
        setState("done");
        onRecorded(file);
      };
      recorderRef.current = recorder;
      recorder.start();
      setSeconds(0);
      setState("recording");
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      setError("Microphone access was blocked. Allow microphone access in your browser settings, or upload a file instead.");
    }
  };

  const stop = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    recorderRef.current?.stop();
  };

  const discard = () => {
    setUrl(null);
    setState("idle");
    setSeconds(0);
    onRecorded(null);
  };

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface-secondary/50 p-4">
      {error && <Alert tone="danger">{error}</Alert>}
      <div className="flex items-center gap-3">
        {state === "recording" ? (
          <Button type="button" variant="destructive" onClick={stop}>
            <Square aria-hidden /> Stop
          </Button>
        ) : (
          <Button type="button" variant="outline" onClick={start} disabled={state === "done"}>
            <Mic aria-hidden /> {state === "done" ? "Recorded" : "Start recording"}
          </Button>
        )}
        <span className="font-mono text-sm tabular-nums text-fg-secondary" aria-live="polite">
          {state === "recording" && (
            <span className="mr-2 inline-block size-2 animate-pulse rounded-full bg-danger" aria-hidden />
          )}
          {formatDuration(seconds)}
          {state === "recording" && <span className="sr-only"> recording</span>}
        </span>
        {state === "done" && (
          <Button type="button" variant="ghost" size="sm" onClick={discard} className="ml-auto">
            <Trash2 aria-hidden /> Discard
          </Button>
        )}
      </div>
      {url && <audio controls src={url} className="w-full" aria-label="Recording preview" />}
    </div>
  );
}
