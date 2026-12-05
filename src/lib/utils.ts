import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export { numberToVietnameseWords } from "./vietnamese-number";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Định dạng tiền tệ theo chuẩn Việt Nam: 350.000 đồng
 */
export function formatVnd(amount: number, includeSuffix = true): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = new Intl.NumberFormat("vi-VN").format(safeAmount);
  return includeSuffix ? `${formatted} đồng` : formatted;
}

/**
 * Định dạng ngày theo chuẩn Việt Nam: DD/MM/YYYY
 */
export function formatDateVn(isoDate: string | Date): string {
  const date = typeof isoDate === "string" ? new Date(isoDate) : isoDate;
  if (Number.isNaN(date.getTime())) return "—";
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function formatDateTimeVn(isoDate: string | Date): string {
  const date = typeof isoDate === "string" ? new Date(isoDate) : isoDate;
  if (Number.isNaN(date.getTime())) return "—";
  const hh = String(date.getHours()).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");
  return `${hh}:${min} - ${formatDateVn(date)}`;
}
