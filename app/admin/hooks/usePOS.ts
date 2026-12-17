import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createPOSOrder,
  processPOSReturn,
} from "@/admin/services/order.service";
import { getAdminProducts } from "@/admin/services/product.service";
import { closePosShift, getOpenPosShift, openPosShift, reconcilePosShift } from "@/admin/services/pos-shift.service";

export function useOpenPOSShift() {
  return useQuery({ queryKey: ["pos-shift", "open"], queryFn: getOpenPosShift });
}

export function useOpenPOSShiftMutation() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: openPosShift, onSuccess: () => queryClient.invalidateQueries({ queryKey: ["pos-shift", "open"] }) });
}

export function useClosePOSShift() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: ({ id, actualCash, closingNote }: { id: string; actualCash: number; closingNote?: string }) => closePosShift(id, { actualCash, closingNote }), onSuccess: () => queryClient.invalidateQueries({ queryKey: ["pos-shift", "open"] }) });
}

export function useReconcilePOSShift() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: ({ id, note }: { id: string; note?: string }) => reconcilePosShift(id, note), onSuccess: () => queryClient.invalidateQueries({ queryKey: ["pos-shift", "open"] }) });
}

export function usePOSProducts(search?: string) {
  return useQuery({
    queryKey: ["pos-products", search],
    queryFn: () => getAdminProducts({ search, status: "active", limit: 100 }),
  });
}

export function usePOSCheckout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPOSOrder,
    onSuccess: () => {
      // Invalidate stock and transactions so inventory remains accurate
      queryClient.invalidateQueries({ queryKey: ["stock"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-data"] });
    },
  });
}

export function usePOSReturn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      orderId: string;
      returnItems?: any[];
      returnReason?: string;
    }) =>
      processPOSReturn(data.orderId, data.returnItems, data.returnReason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["stock"] });
    },
  });
}
