import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Clock } from "lucide-react";
import {
  getExpiringBatches,
  type ExpiringBatchAlertItem,
} from "@/admin/services/inventory.service";

const SEVERITY_BADGE: Record<
  ExpiringBatchAlertItem["severity"],
  { className: string }
> = {
  expired: { className: "bg-danger/10 text-danger" },
  critical_30d: { className: "bg-orange-100 text-orange-700" },
  warning_60d: { className: "bg-warning/10 text-warning" },
  notice_90d: { className: "bg-info/10 text-info" },
};

export function ExpiryAlertWidget({ days = 90 }: { days?: number }) {
  const { data, isLoading } = useQuery({
    queryKey: ["inventory", "expiring-batches", days],
    queryFn: () => getExpiringBatches(days),
    staleTime: 5 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <div className="bg-card border border-border rounded-sm p-5 text-sm text-muted-foreground">
        Loading expiring batches...
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="bg-card border border-border rounded-sm overflow-hidden flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-border">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-warning shrink-0" />
          <h3 className="text-sm font-semibold text-foreground">
            Expiring Batches ({data.daysWindow}d)
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2 py-0.5 rounded-sm bg-danger/10 text-danger font-medium whitespace-nowrap">
            Expired: {data.summary.expired}
          </span>
          <span className="px-2 py-0.5 rounded-sm bg-orange-100 text-orange-700 font-medium whitespace-nowrap">
            ≤30d: {data.summary.critical30d}
          </span>
          <span className="px-2 py-0.5 rounded-sm bg-muted text-foreground font-medium whitespace-nowrap tabular-nums">
            At risk: {data.summary.totalAtRiskValue.toLocaleString("vi-VN")}₫
          </span>
        </div>
      </div>

      {data.items.length === 0 ? (
        <div className="text-sm text-muted-foreground py-8 text-center">
          No batches expiring within the next {data.daysWindow} days.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground whitespace-nowrap">
                  Product
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground whitespace-nowrap">
                  Batch
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground text-right whitespace-nowrap">
                  Stock
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground text-right whitespace-nowrap">
                  At-Risk Value
                </th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground text-right whitespace-nowrap">
                  Expiry
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {data.items.slice(0, 8).map((item) => {
                const badge = SEVERITY_BADGE[item.severity];
                return (
                  <tr
                    key={item._id}
                    className="hover:bg-muted/30 transition-colors duration-100"
                  >
                    <td className="px-5 py-3 max-w-[240px]">
                      <div className="font-medium text-foreground truncate">
                        {item.productName}
                      </div>
                      <div className="text-xs text-muted-foreground truncate">
                        {item.variantName}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground whitespace-nowrap">
                      {item.batchCode || "—"}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-foreground tabular-nums whitespace-nowrap">
                      {item.remainingQty}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-foreground tabular-nums whitespace-nowrap">
                      {item.atRiskValue.toLocaleString("vi-VN")}₫
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-xs font-medium whitespace-nowrap ${badge.className}`}
                      >
                        <Clock className="w-3 h-3 shrink-0" />
                        {item.daysRemaining <= 0
                          ? "Expired"
                          : `${item.daysRemaining}d left`}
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
