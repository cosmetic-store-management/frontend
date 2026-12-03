import { useQuery } from "@tanstack/react-query";
import { TrendingUp } from "lucide-react";
import { getCogsMarginReport } from "@/admin/services/report.service";

interface CogsMarginWidgetProps {
  startDate?: string;
  endDate?: string;
}

export function CogsMarginWidget({ startDate, endDate }: CogsMarginWidgetProps) {
  const { data, isLoading } = useQuery({
    queryKey: ["reports", "cogs-margin", startDate, endDate],
    queryFn: () => getCogsMarginReport(startDate, endDate, 10),
    staleTime: 5 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <div className="bg-surface border border-border rounded-sm p-5 text-sm text-ink-muted">
        Đang tải báo cáo giá vốn & biên lợi nhuận...
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="bg-surface border border-border rounded-sm p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-600" />
          <h3 className="text-base font-semibold text-ink">
            Giá vốn (COGS) & Biên lợi nhuận gộp theo lô
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="text-ink-muted">
            Giá vốn:{" "}
            <strong className="text-ink">
              {data.summary.totalCogs.toLocaleString("vi-VN")}₫
            </strong>
          </span>
          <span className="text-ink-muted">
            Lãi gộp:{" "}
            <strong className="text-emerald-600">
              {data.summary.grossProfit.toLocaleString("vi-VN")}₫
            </strong>
          </span>
          <span className="px-2 py-0.5 rounded-sm bg-emerald-100 text-emerald-700 font-semibold">
            Margin: {data.summary.grossMarginPercent}%
          </span>
        </div>
      </div>

      {data.products.length === 0 ? (
        <div className="text-sm text-ink-muted py-4 text-center">
          Chưa có dữ liệu đơn hoàn thành trong khoảng thời gian này.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-ink-muted">
                <th className="py-2 pr-3">Sản phẩm / Biến thể</th>
                <th className="py-2 pr-3 text-right">Đã bán</th>
                <th className="py-2 pr-3 text-right">Doanh thu</th>
                <th className="py-2 pr-3 text-right">Giá vốn</th>
                <th className="py-2 pr-3 text-right">Lãi gộp</th>
                <th className="py-2 text-right">Biên (%)</th>
              </tr>
            </thead>
            <tbody>
              {data.products.map((p) => (
                <tr key={p.variantId} className="border-b border-border/50">
                  <td className="py-2 pr-3">
                    <div className="font-medium text-ink">{p.productName}</div>
                    <div className="text-xs text-ink-muted">{p.variantName}</div>
                  </td>
                  <td className="py-2 pr-3 text-right">{p.unitsSold}</td>
                  <td className="py-2 pr-3 text-right">
                    {p.revenue.toLocaleString("vi-VN")}₫
                  </td>
                  <td className="py-2 pr-3 text-right text-ink-muted">
                    {p.cogs.toLocaleString("vi-VN")}₫
                  </td>
                  <td className="py-2 pr-3 text-right font-medium text-emerald-600">
                    {p.grossProfit.toLocaleString("vi-VN")}₫
                  </td>
                  <td className="py-2 text-right font-semibold">
                    {p.grossMarginPercent}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
