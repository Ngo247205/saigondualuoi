export const PRO_TEMPLATE_COUNT = 44;
export const FREE_TEMPLATE_COUNT = 56;
export const TOTAL_TEMPLATE_COUNT = FREE_TEMPLATE_COUNT + PRO_TEMPLATE_COUNT;

export function formatVnd(amount: number): string {
  if (amount <= 0) return "0đ";
  return `${new Intl.NumberFormat("vi-VN").format(amount)}đ`;
}
