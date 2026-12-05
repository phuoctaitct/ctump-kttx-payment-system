const DIGITS = [
  "không",
  "một",
  "hai",
  "ba",
  "bốn",
  "năm",
  "sáu",
  "bảy",
  "tám",
  "chín",
];

function readThreeDigits(num: number, showZeroHundred: boolean): string {
  const hundred = Math.floor(num / 100);
  const ten = Math.floor((num % 100) / 10);
  const unit = num % 10;
  const parts: string[] = [];

  if (hundred > 0 || showZeroHundred) {
    parts.push(`${DIGITS[hundred]} trăm`);
  }

  if (ten > 1) {
    parts.push(`${DIGITS[ten]} mươi`);
    if (unit === 1) {
      parts.push("mốt");
    } else if (unit === 4) {
      parts.push("tư");
    } else if (unit === 5) {
      parts.push("lăm");
    } else if (unit > 0) {
      parts.push(DIGITS[unit]);
    }
  } else if (ten === 1) {
    parts.push("mười");
    if (unit === 5) {
      parts.push("lăm");
    } else if (unit > 0) {
      parts.push(DIGITS[unit]);
    }
  } else if (unit > 0) {
    if (hundred > 0 || showZeroHundred) {
      parts.push("lẻ");
    }
    parts.push(DIGITS[unit]);
  }

  return parts.join(" ");
}

/**
 * Chuyển đổi số tiền sang chữ tiếng Việt chuẩn chứng từ kế toán hành chính.
 * Ví dụ: 350000 -> "Ba trăm năm mươi nghìn đồng chẵn./."
 */
export function numberToVietnameseWords(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) return "";
  const rounded = Math.round(amount);
  if (rounded === 0) return "Không đồng.";

  const scales = ["", "nghìn", "triệu", "tỷ", "nghìn tỷ", "triệu tỷ"];
  const groups: number[] = [];
  let n = rounded;

  while (n > 0) {
    groups.push(n % 1000);
    n = Math.floor(n / 1000);
  }

  const parts: string[] = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    const groupVal = groups[i];
    if (groupVal === 0) continue;
    const isMostSignificant = i === groups.length - 1;
    const groupText = readThreeDigits(groupVal, !isMostSignificant);
    const scale = scales[i] ?? "";
    parts.push(scale ? `${groupText} ${scale}` : groupText);
  }

  const sentence = parts.join(" ").replace(/\s+/g, " ").trim();
  const capitalized = sentence.charAt(0).toUpperCase() + sentence.slice(1);
  return `${capitalized} đồng chẵn./.`;
}
