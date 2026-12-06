export type Plan = { id: string; label: string; amount: number; auto?: boolean; stock?: number };

/** پلن‌های قابل خرید هر محصول. قیمت‌ها نمونه‌اند؛ قبل از انتشار ویرایش کن. */
export const PRODUCT_PLANS: Record<string, Plan[]> = {
  chatgpt: [
    { id: 'm1', label: 'یک‌ماهه', amount: 850000 },
    { id: 'm3', label: 'سه‌ماهه', amount: 2400000 },
  ],
  gemini: [
    { id: 'm1', label: 'یک‌ماهه', amount: 950000 },
    { id: 'm3', label: 'سه‌ماهه', amount: 2650000 },
  ],
  manus: [
    { id: 'm1', label: 'یک‌ماهه', amount: 1200000 },
    { id: 'm3', label: 'سه‌ماهه', amount: 3300000 },
  ],
};
