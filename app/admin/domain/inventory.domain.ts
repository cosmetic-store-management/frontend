export type StockHealthStatus = "out_of_stock" | "low_stock" | "in_stock";
export type BatchExpirySeverity =
  | "expired"
  | "critical_30d"
  | "warning_60d"
  | "notice_90d"
  | "safe";

/**
 * Pure domain rule: phân loại trạng thái tồn kho sản phẩm.
 */
export function classifyStockStatus(
  stock: number,
  minStock: number,
): StockHealthStatus {
  if (stock <= 0) return "out_of_stock";
  if (stock <= minStock) return "low_stock";
  return "in_stock";
}

/**
 * Pure domain rule: phân loại mức độ cảnh báo hạn sử dụng lô mỹ phẩm (FEFO).
 */
export function classifyBatchExpiry(
  expiryDate: string | Date,
  now: Date = new Date(),
): { daysRemaining: number; severity: BatchExpirySeverity } {
  const exp = typeof expiryDate === "string" ? new Date(expiryDate) : expiryDate;
  const daysRemaining = Math.ceil(
    (exp.getTime() - now.getTime()) / (24 * 60 * 60 * 1000),
  );

  if (daysRemaining <= 0) return { daysRemaining, severity: "expired" };
  if (daysRemaining <= 30) return { daysRemaining, severity: "critical_30d" };
  if (daysRemaining <= 60) return { daysRemaining, severity: "warning_60d" };
  if (daysRemaining <= 90) return { daysRemaining, severity: "notice_90d" };
  return { daysRemaining, severity: "safe" };
}
