import { apiClient } from "@/lib/client";

export type PosShift = {
  id: string;
  code: string;
  status: "open" | "closed" | "reconciled";
  openingCash: number;
  expectedCash?: number;
  actualCash?: number;
  variance?: number;
};

export const getOpenPosShift = () =>
  apiClient.get<{ shift: PosShift | null }>("/pos-shifts/open");

export const openPosShift = (payload: { code: string; openingCash: number }) =>
  apiClient.post<{ shift: PosShift }>("/pos-shifts", payload);

export const closePosShift = (id: string, payload: { actualCash: number; closingNote?: string }) =>
  apiClient.patch<{ shift: PosShift }>(`/pos-shifts/${id}/close`, payload);

export const reconcilePosShift = (id: string, note?: string) =>
  apiClient.patch<{ shift: PosShift }>(`/pos-shifts/${id}/reconcile`, { note });

