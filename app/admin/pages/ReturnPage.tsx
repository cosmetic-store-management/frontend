import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, PackageCheck, RefreshCw, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/admin/components/common/PageHeader";
import {
  approveReturn,
  getAdminReturns,
  receiveReturn,
  refundReturn,
  rejectReturn,
  type ReturnRequest,
  type ReturnStatus,
} from "@/admin/services/return.service";
import { toast } from "@/lib/toast";

const STATUS_BADGE: Record<ReturnStatus, { label: string; className: string }> = {
  pending: { label: "Chờ duyệt", className: "bg-warning/10 text-warning" },
  approved: { label: "Đã duyệt", className: "bg-info/10 text-info" },
  received: { label: "Đã nhận hàng", className: "bg-indigo-100 text-indigo-700" },
  refunded: { label: "Đã hoàn tiền", className: "bg-success/10 text-success" },
  rejected: { label: "Từ chối", className: "bg-danger/10 text-danger" },
};

export function ReturnPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [orderCode, setOrderCode] = useState<string>("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "returns", page, statusFilter, orderCode],
    queryFn: () =>
      getAdminReturns({
        page,
        limit: 20,
        status: statusFilter || undefined,
        orderCode: orderCode.trim() || undefined,
      }),
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["admin", "returns"] });

  const approveMut = useMutation({
    mutationFn: (id: string) => approveReturn(id),
    onSuccess: () => {
      toast.success("Đã duyệt yêu cầu đổi trả");
      void invalidate();
    },
    onError: () => toast.error("Không thể duyệt yêu cầu đổi trả"),
  });

  const rejectMut = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      rejectReturn(id, reason),
    onSuccess: () => {
      toast.success("Đã từ chối yêu cầu đổi trả");
      void invalidate();
    },
    onError: () => toast.error("Không thể từ chối yêu cầu đổi trả"),
  });

  const receiveMut = useMutation({
    mutationFn: (id: string) => receiveReturn(id),
    onSuccess: () => {
      toast.success("Đã nhận hàng trả về & cập nhật tồn kho theo lô");
      void invalidate();
    },
    onError: () => toast.error("Không thể cập nhật nhận hàng"),
  });

  const refundMut = useMutation({
    mutationFn: (id: string) => refundReturn(id),
    onSuccess: () => {
      toast.success("Đã hoàn tiền thành công");
      void invalidate();
    },
    onError: () => toast.error("Không thể hoàn tiền"),
  });

  const handleReject = (req: ReturnRequest) => {
    const reason = window.prompt(`Nhập lý do từ chối yêu cầu ${req.code}:`);
    if (reason && reason.trim().length >= 3) {
      rejectMut.mutate({ id: req.id, reason: reason.trim() });
    }
  };

  const items = data?.items ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Đổi trả & Hoàn tiền (RMA)"
        description="Quản lý yêu cầu đổi trả từng phần, hoàn kho đúng lô FEFO và hoàn tiền giao dịch."
      />

      <div className="flex flex-wrap items-center gap-3 bg-surface border border-border rounded-sm p-4">
        <Input
          placeholder="Tìm theo mã đơn hàng..."
          value={orderCode}
          onChange={(e) => {
            setOrderCode(e.target.value);
            setPage(1);
          }}
          className="max-w-xs"
        />
        <Select
          value={statusFilter || "all"}
          onValueChange={(val) => {
            setStatusFilter(val === "all" ? "" : val);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-[180px] bg-surface">
            <SelectValue placeholder="Tất cả trạng thái" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả trạng thái</SelectItem>
            <SelectItem value="pending">Chờ duyệt</SelectItem>
            <SelectItem value="approved">Đã duyệt</SelectItem>
            <SelectItem value="received">Đã nhận hàng</SelectItem>
            <SelectItem value="refunded">Đã hoàn tiền</SelectItem>
            <SelectItem value="rejected">Từ chối</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-surface border border-border rounded-sm overflow-x-auto">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-ink-muted">
            Đang tải danh sách yêu cầu đổi trả...
          </div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-sm text-ink-muted flex flex-col items-center gap-2">
            <RotateCcw className="w-8 h-8 opacity-30" />
            Chưa có yêu cầu đổi trả nào.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-ink-muted bg-surface-soft/40">
                <th className="p-3">Mã RMA</th>
                <th className="p-3">Kênh / Lý do</th>
                <th className="p-3">Sản phẩm</th>
                <th className="p-3 text-right">Hoàn tiền</th>
                <th className="p-3">Trạng thái</th>
                <th className="p-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {items.map((req) => {
                const badge = STATUS_BADGE[req.status];
                return (
                  <tr key={req.id} className="border-b border-border/50">
                    <td className="p-3 font-mono text-xs font-semibold text-ink">
                      {req.code}
                    </td>
                    <td className="p-3">
                      <span className="uppercase text-[10px] font-bold px-1.5 py-0.5 rounded-sm bg-surface-soft text-ink-muted mr-2">
                        {req.channel}
                      </span>
                      <span className="text-ink">{req.reason}</span>
                    </td>
                    <td className="p-3 text-xs text-ink-muted">
                      {req.items.map((i) => (
                        <div key={i.id}>
                          {i.productName} ({i.variantName}) × {i.quantity} [{i.condition}]
                        </div>
                      ))}
                    </td>
                    <td className="p-3 text-right font-semibold text-ink">
                      {Number(req.totalRefundAmount).toLocaleString("vi-VN")}₫
                    </td>
                    <td className="p-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-sm text-xs font-medium ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-2">
                      {req.status === "pending" && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => approveMut.mutate(req.id)}
                          >
                            <Check className="w-3.5 h-3.5 mr-1" /> Duyệt
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleReject(req)}
                          >
                            <X className="w-3.5 h-3.5 mr-1" /> Từ chối
                          </Button>
                        </>
                      )}
                      {req.status === "approved" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => receiveMut.mutate(req.id)}
                        >
                          <PackageCheck className="w-3.5 h-3.5 mr-1" /> Nhận & Hoàn kho
                        </Button>
                      )}
                      {req.status === "received" && (
                        <Button
                          size="sm"
                          onClick={() => refundMut.mutate(req.id)}
                        >
                          <RefreshCw className="w-3.5 h-3.5 mr-1" /> Hoàn tiền
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
