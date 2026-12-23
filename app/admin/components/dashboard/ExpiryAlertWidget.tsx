import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Clock } from "lucide-react";
import {
  getExpiringBatches,
  type ExpiringBatchAlertItem,
} from "@/admin/services/inventory.service";

const SEVERITY_BADGE: Record<
  ExpiringBatchAlertItem["severity"],
  { label: string; className: string }
> = {
  expired: { label: "Hết hạn", className: "bg-danger/10 text-danger" },
  critical_30d: { label: "≤ 30 ngày", className: "bg-orange-100 text-orange-700" },
  warning_60d: { label: "≤ 60 ngày", className: "bg-warning/10 text-warning" },
  notice_90d: { label: "≤ 90 ngày", className: "bg-info/10 text-info" },
};

export function ExpiryAlertWidget({ days = 90 }: { days?: number }) {
  const { data, isLoading } = useQuery({
    queryKey: ["inventory", "expiring-batches", days],
    queryFn: () => getExpiringBatches(days),
    staleTime: 5 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <div className="bg-surface border border-border rounded-sm p-5 text-sm text-ink-muted">
        Đang tải cảnh báo lô sắp hết hạn...
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="bg-surface border border-border rounded-sm p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-warning shrink-0" />
          <h3 className="text-base font-semibold text-ink">
            Cảnh báo lô mỹ phẩm sắp hết hạn ({data.daysWindow} ngày)
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2 py-0.5 rounded-sm bg-danger/10 text-danger font-medium">
            Hết hạn: {data.summary.expired}
          </span>
          <span className="px-2 py-0.5 rounded-sm bg-orange-100 text-orange-700 font-medium">
            ≤30d: {data.summary.critical30d}
          </span>
          <span className="px-2 py-0.5 rounded-sm bg-warning/10 text-warning font-medium">
            Rủi ro: {data.summary.totalAtRiskValue.toLocaleString("vi-VN")}₫
          </span>
        </div>
      </div>

      {data.items.length === 0 ? (
        <div className="text-sm text-ink-muted py-4 text-center">
          Không có lô hàng nào sắp hết hạn trong {data.daysWindow} ngày tới.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-ink-muted">
                <th className="py-2 pr-3">Sản phẩm / Biến thể</th>
                <th className="py-2 pr-3">Mã lô</th>
                <th className="py-2 pr-3 text-right">Tồn</th>
                <th className="py-2 pr-3 text-right">Giá trị rủi ro</th>
                <th className="py-2 text-right">Hạn dùng</th>
              </tr>
            </thead>
            <tbody>
              {data.items.slice(0, 8).map((item) => {
                const badge = SEVERITY_BADGE[item.severity];
                return (
                  <tr key={item._id} className="border-b border-border/50">
                    <td className="py-2 pr-3">
                      <div className="font-medium text-ink">{item.productName}</div>
                      <div className="text-xs text-ink-muted">
                        {item.variantName} ({item.sku})
                      </div>
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs">
                      {item.batchCode || "—"}
                    </td>
                    <td className="py-2 pr-3 text-right font-medium">
                      {item.remainingQty}
                    </td>
                    <td className="py-2 pr-3 text-right">
                      {item.atRiskValue.toLocaleString("vi-VN")}₫
                    </td>
                    <td className="py-2 text-right">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-xs font-medium ${badge.className}`}
                      >
                        <Clock className="w-3 h-3" />
                        {badge.label} ({item.daysRemaining}d)
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
