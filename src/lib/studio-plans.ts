export const PRO_TEMPLATE_COUNT = 24;
export const FREE_TEMPLATE_COUNT = 40;

export function formatVnd(amount: number): string {
  if (amount <= 0) return "0đ";
  return `${new Intl.NumberFormat("vi-VN").format(amount)}đ`;
}
