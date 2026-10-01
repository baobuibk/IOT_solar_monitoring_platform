/**
 * Bảng màu dùng chung cho mọi chart (ComboChart/DonutChart/RingStat). Tailwind JIT chỉ sinh CSS cho
 * class xuất hiện dạng chuỗi literal trong source — vì vậy màu phải chọn qua key ở đây (không được
 * ghép chuỗi kiểu `bg-${color}-500` ở nơi khác) để chắc chắn được scan và sinh CSS.
 */
export type ChartColorKey = 'blue' | 'green' | 'amber' | 'purple' | 'red' | 'slate' | 'gray' | 'brand'

export const CHART_COLORS: Record<ChartColorKey, { fill: string; stroke: string; bg: string; text: string }> = {
  blue: { fill: 'fill-sky-500', stroke: 'stroke-sky-500', bg: 'bg-sky-500', text: 'text-sky-600' },
  green: { fill: 'fill-emerald-500', stroke: 'stroke-emerald-500', bg: 'bg-emerald-500', text: 'text-emerald-600' },
  amber: { fill: 'fill-amber-400', stroke: 'stroke-amber-400', bg: 'bg-amber-400', text: 'text-amber-600' },
  purple: { fill: 'fill-purple-400', stroke: 'stroke-purple-400', bg: 'bg-purple-400', text: 'text-purple-600' },
  red: { fill: 'fill-red-500', stroke: 'stroke-red-500', bg: 'bg-red-500', text: 'text-red-600' },
  slate: { fill: 'fill-slate-700', stroke: 'stroke-slate-700', bg: 'bg-slate-700', text: 'text-slate-600' },
  gray: { fill: 'fill-gray-300', stroke: 'stroke-gray-300', bg: 'bg-gray-300', text: 'text-gray-500' },
  brand: { fill: 'fill-brand-500', stroke: 'stroke-brand-500', bg: 'bg-brand-500', text: 'text-brand-600' },
}
