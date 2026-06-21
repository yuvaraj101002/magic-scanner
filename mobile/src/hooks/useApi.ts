import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getHealth,
  listCodes,
  getCode,
  createCode,
  patchCode,
  deleteCode,
  getOwnerRelay,
  postOwnerRelay,
  postFinderRelay,
  type CodeStatus,
} from '@/lib/api';
import type { CodeTypeKey } from '@/constants/codeTypes';

/** API reachability probe (health endpoint works even when the DB is down). */
export function useHealth() {
  return useQuery({
    queryKey: ['health'],
    queryFn: getHealth,
    retry: 0,
    staleTime: 10_000,
    refetchInterval: 20_000,
  });
}

/** The signed-in (placeholder) owner's codes. */
export function useMyCodes() {
  return useQuery({ queryKey: ['codes'], queryFn: listCodes });
}

/** One code + analytics (owner view). */
export function useCode(id: string) {
  return useQuery({ queryKey: ['code', id], queryFn: () => getCode(id), enabled: !!id });
}

export function useCreateCode() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { type: CodeTypeKey; title: string; payload: Record<string, unknown> }) =>
      createCode(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['codes'] });
    },
  });
}

export function usePatchCode(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: { title?: string; status?: CodeStatus; payload?: Record<string, unknown> }) =>
      patchCode(id, patch),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['code', id] });
      qc.invalidateQueries({ queryKey: ['codes'] });
    },
  });
}

export function useDeleteCode() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteCode(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['codes'] });
    },
  });
}

/** Owner reads the finder<->owner relay thread for a code. */
export function useOwnerRelay(id: string) {
  return useQuery({ queryKey: ['relay', id], queryFn: () => getOwnerRelay(id), enabled: !!id });
}

export function usePostOwnerRelay(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => postOwnerRelay(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['relay', id] });
    },
  });
}

/** Finder (public viewer) sends a message to the owner. No owner cache to touch. */
export function usePostFinderRelay(slug: string, sig: string) {
  return useMutation({ mutationFn: (body: string) => postFinderRelay(slug, sig, body) });
}
