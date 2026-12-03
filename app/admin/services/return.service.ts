import { apiClient } from "@/lib/client";
import type { PaginationMeta } from "./inventory.service";

export type ReturnStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "received"
  | "refunded";

export interface ReturnItem {
  id: string;
  productId: string;
  variantId: string;
  batchId?: string | null;
  productName: string;
  variantName: string;
  quantity: number;
  unitPrice: number;
  refundAmount: number;
  condition: "resellable" | "damaged";
}

export interface ReturnRequest {
  id: string;
  code: string;
  orderId: string;
  orderCode: string;
  channel: "online" | "pos";
  status: ReturnStatus;
  reason: string;
  totalRefundAmount: number;
  refundMethod: string;
  rejectReason?: string | null;
  items: ReturnItem[];
  createdAt: string;
}

export function getAdminReturns(params: {
  page?: number;
  limit?: number;
  status?: string;
  orderCode?: string;
}): Promise<{ items: ReturnRequest[]; pagination: PaginationMeta }> {
  return apiClient.get("/returns/admin/list", params);
}

export function approveReturn(id: string): Promise<{ returnRequest: ReturnRequest }> {
  return apiClient.patch(`/returns/admin/${id}/approve`, {});
}

export function rejectReturn(
  id: string,
  rejectReason: string,
): Promise<{ returnRequest: ReturnRequest }> {
  return apiClient.patch(`/returns/admin/${id}/reject`, { rejectReason });
}

export function receiveReturn(
  id: string,
  items?: { variantId: string; condition: "resellable" | "damaged"; batchId?: string }[],
): Promise<{ returnRequest: ReturnRequest }> {
  return apiClient.patch(`/returns/admin/${id}/receive`, { items });
}

export function refundReturn(id: string): Promise<{ returnRequest: ReturnRequest }> {
  return apiClient.patch(`/returns/admin/${id}/refund`, {});
}
