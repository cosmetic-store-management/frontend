export interface CartLineInput {
  price: number;
  quantity: number;
}

export interface CartSummaryResult {
  subtotal: number;
  totalItems: number;
  finalTotal: number;
}

/**
 * Pure domain rule: tính giảm giá theo hạng thành viên (đồng bộ với Backend).
 */
export function calculateTierDiscount(
  userTotalSpent: number,
  subtotal: number,
): number {
  if (userTotalSpent >= 20_000_000) return Math.round(subtotal * 0.15); // Diamond
  if (userTotalSpent >= 10_000_000) return Math.round(subtotal * 0.1); // Gold
  if (userTotalSpent >= 5_000_000) return Math.round(subtotal * 0.05); // Silver
  return 0;
}

/**
 * Pure domain rule: tính tổng giỏ hàng (O(N), không side-effect).
 */
export function calculateCartSummary(
  items: readonly CartLineInput[],
  discountAmount: number = 0,
  shippingFee: number = 0,
): CartSummaryResult {
  let subtotal = 0;
  let totalItems = 0;

  for (const item of items) {
    subtotal += item.price * item.quantity;
    totalItems += item.quantity;
  }

  const finalTotal = Math.max(0, subtotal - discountAmount + shippingFee);
  return { subtotal, totalItems, finalTotal };
}
