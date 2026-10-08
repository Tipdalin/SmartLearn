"use client";

import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { useQuery } from "../use-query";
import { toast } from "sonner";
import { noteApi } from "@/lib/api/note";
import type { CreateNoteRequest, Note, UpdateNoteRequest } from "@/types";
import { queryKeys } from "../query-keys";
import { toastError } from "../shared";

export const notesQuery = (workspaceId: string) =>
  queryOptions({
    queryKey: queryKeys.notes.list(workspaceId),
    queryFn: () => noteApi.getNotes(workspaceId),
  });

export function useNotes(workspaceId: string) {
  return useQuery(notesQuery(workspaceId));
}

function useInvalidateNotes() {
  const queryClient = useQueryClient();
  return (workspaceId: string) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.notes.list(workspaceId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.workspaces.stats(workspaceId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.workspaces.list() });
  };
}

export function useCreateNote() {
  const invalidate = useInvalidateNotes();
  return useMutation({
    mutationFn: (data: CreateNoteRequest) => noteApi.createNote(data),
    onSuccess: (note) => {
      invalidate(note.workspaceId);
      toast.success(note.generatedBy === "AI" ? "Saved to your notes" : "Note created");
    },
    onError: (error) => toastError(error),
  });
}

export function useUpdateNote(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateNoteRequest }) => noteApi.updateNote(id, data),
    onMutate: async ({ id, data }) => {
      const key = queryKeys.notes.list(workspaceId);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Note[]>(key);
      queryClient.setQueryData<Note[]>(key, (notes) => notes?.map((n) => (n.id === id ? { ...n, ...data } : n)));
      return { previous };
    },
    onError: (error, _vars, context) => {
      queryClient.setQueryData(queryKeys.notes.list(workspaceId), context?.previous);
      toastError(error);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.notes.list(workspaceId) }),
  });
}

export function useDeleteNote() {
  const invalidate = useInvalidateNotes();
  return useMutation({
    mutationFn: (note: Note) => noteApi.deleteNote(note.id),
    onSuccess: (_data, note) => {
      invalidate(note.workspaceId);
      toast.success("Note deleted");
    },
    onError: (error) => toastError(error),
  });
}
