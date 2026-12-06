import * as XLSX from "xlsx";
import type { RateCategoryCode } from "@/types/kttx";

export interface ImportedCalculationRow {
  row_id: string;
  source_sheet: string;
  source_row_number: number;
  subject_name: string;
  subject_code: string;
  class_code: string;
  lecturer_name: string;
  number_of_papers: number;
  payment_rate: number;
  is_indian_class: boolean;
  coefficient: number;
  amount: number;
  excel_amount: number | null;
  notes: string;
  detected_category: RateCategoryCode;
  warnings: string[];
  errors: string[];
}

export interface ParsedSheetResult {
  sheet_name: string;
  detected_category: RateCategoryCode;
  header_row_index: number;
  rows: ImportedCalculationRow[];
}

export interface ParsedWorkbookResult {
  file_name: string;
  sheets: ParsedSheetResult[];
  total_valid_rows: number;
  total_error_rows: number;
  total_warning_rows: number;
}

function normalizeHeader(value: unknown): string {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function parseNumericCell(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const raw = String(value ?? "").trim();
  if (!raw) return 0;
  const cleaned = raw
    .replace(/đồng|vnd|đ/gi, "")
    .replace(/\s+/g, "")
    .replace(/\.(?=\d{3}(\D|$))/g, "")
    .replace(/,(?=\d{3}(\D|$))/g, "")
    .replace(",", ".");
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function detectCategoryFromContext(
  sheetText: string,
  rate: number
): RateCategoryCode {
  const norm = normalizeHeader(sheetText);
  if (norm.includes("osce") || rate === 43000) return "OSCE";
  if (
    norm.includes("cot diem rieng") ||
    norm.includes("ma hoc phan rieng") ||
    rate === 25000
  ) {
    return "TH_COT_DIEM_RIENG";
  }
  if (
    norm.includes("dieu kien") ||
    norm.includes("cong dong") ||
    norm.includes("lam sang") ||
    rate === 20000
  ) {
    return "TH_DIEU_KIEN";
  }
  return "KTTX";
}

export function getStandardRateByCategory(category: RateCategoryCode): number {
  switch (category) {
    case "OSCE":
      return 43000;
    case "TH_COT_DIEM_RIENG":
      return 25000;
    case "TH_DIEU_KIEN":
      return 20000;
    case "KTTX":
    default:
      return 5000;
  }
}

export function revalidateImportedRow(
  row: ImportedCalculationRow
): ImportedCalculationRow {
  const papers = Number.isFinite(row.number_of_papers)
    ? Math.max(0, Math.round(row.number_of_papers))
    : 0;
  const rate = Number.isFinite(row.payment_rate)
    ? Math.max(0, Math.round(row.payment_rate))
    : 0;
  const coeff = row.is_indian_class ? 2 : Math.max(1, Number(row.coefficient) || 1);
  const amount = Math.round(papers * rate * coeff);

  const errors: string[] = [];
  const warnings: string[] = [];

  if (!row.subject_name.trim() && !row.subject_code.trim()) {
    errors.push("Thiếu Tên học phần / Mã học phần");
  }
  if (!row.class_code.trim()) {
    errors.push("Thiếu thông tin Lớp");
  }
  if (papers <= 0) {
    errors.push("Số lượng sinh viên phải lớn hơn 0");
  }
  if (rate <= 0) {
    errors.push("Định mức phải lớn hơn 0");
  }
  if (
    row.excel_amount !== null &&
    row.excel_amount > 0 &&
    Math.abs(row.excel_amount - amount) > 1
  ) {
    warnings.push(
      `Thành tiền trong file (${row.excel_amount.toLocaleString("vi-VN")}đ) khác kết quả tính lại (${amount.toLocaleString("vi-VN")}đ)`
    );
  }

  return {
    ...row,
    number_of_papers: papers,
    payment_rate: rate,
    coefficient: coeff,
    amount,
    errors,
    warnings,
  };
}

interface ColumnMap {
  stt: number;
  subject_name: number;
  subject_code: number;
  class_code: number;
  lecturer_name: number;
  number_of_papers: number;
  payment_rate: number;
  coefficient: number;
  amount: number;
  notes: number;
}

function findHeaderRow(
  matrix: unknown[][]
): { rowIndex: number; cols: ColumnMap } | null {
  for (let r = 0; r < Math.min(matrix.length, 45); r++) {
    const row = matrix[r] ?? [];
    const cols: ColumnMap = {
      stt: -1,
      subject_name: -1,
      subject_code: -1,
      class_code: -1,
      lecturer_name: -1,
      number_of_papers: -1,
      payment_rate: -1,
      coefficient: -1,
      amount: -1,
      notes: -1,
    };

    row.forEach((cell, c) => {
      const h = normalizeHeader(cell);
      if (!h) return;
      if (h === "stt" || h === "tt") cols.stt = c;
      else if (
        h.includes("ma hp") ||
        h.includes("ma mon") ||
        h.includes("ma hoc phan")
      ) {
        cols.subject_code = c;
      } else if (
        h.includes("ten hoc phan") ||
        h.includes("mon hoc") ||
        h.includes("hoc phan")
      ) {
        if (cols.subject_name === -1) cols.subject_name = c;
      } else if (h === "lop" || h.includes("ma lop") || h.includes("ten lop")) {
        cols.class_code = c;
      } else if (
        h.includes("giang vien") ||
        h.includes("can bo") ||
        h.includes("ho va ten")
      ) {
        cols.lecturer_name = c;
      } else if (
        h.includes("so luong") ||
        h.includes("sl sv") ||
        h.includes("so bai") ||
        h.includes("sinh vien")
      ) {
        cols.number_of_papers = c;
      } else if (h.includes("dinh muc") || h.includes("don gia")) {
        cols.payment_rate = c;
      } else if (h.includes("he so")) {
        cols.coefficient = c;
      } else if (h.includes("thanh tien") || h === "so tien") {
        cols.amount = c;
      } else if (h.includes("ghi chu")) {
        cols.notes = c;
      }
    });

    const hasSubjectOrClass =
      cols.subject_name !== -1 || cols.class_code !== -1;
    const hasNumbers =
      cols.number_of_papers !== -1 || cols.payment_rate !== -1;
    if (hasSubjectOrClass && hasNumbers) {
      return { rowIndex: r, cols };
    }
  }
  return null;
}

export function parseCalculationWorkbook(
  buffer: ArrayBuffer,
  fileName: string,
  fallbackRate?: number,
  fallbackCategory?: RateCategoryCode
): ParsedWorkbookResult {
  const workbook = XLSX.read(buffer, { type: "array" });
  const parsedSheets: ParsedSheetResult[] = [];

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) continue;

    const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      raw: true,
      defval: "",
    });

    const headerMatch = findHeaderRow(matrix);
    if (!headerMatch) continue;

    const { rowIndex, cols } = headerMatch;
    const bannerText = [
      sheetName,
      ...matrix.slice(0, rowIndex).flat().map((v) => String(v ?? "")),
    ].join(" ");

    const sheetRows: ImportedCalculationRow[] = [];

    for (let r = rowIndex + 1; r < matrix.length; r++) {
      const row = matrix[r] ?? [];
      const joinedNorm = normalizeHeader(row.join(" "));

      if (!joinedNorm) continue;
      if (
        joinedNorm.startsWith("tong") ||
        joinedNorm.includes("tong cong") ||
        joinedNorm.includes("danh sach can bo ky nhan") ||
        joinedNorm.includes("nguoi lap bang") ||
        joinedNorm.includes("bang chu:")
      ) {
        break;
      }

      const sttText = cols.stt !== -1 ? String(row[cols.stt] ?? "").trim() : "";
      const subjectName =
        cols.subject_name !== -1
          ? String(row[cols.subject_name] ?? "").trim()
          : "";
      const subjectCode =
        cols.subject_code !== -1
          ? String(row[cols.subject_code] ?? "").trim()
          : "";
      const classCode =
        cols.class_code !== -1
          ? String(row[cols.class_code] ?? "").trim()
          : "";
      const lecturerName =
        cols.lecturer_name !== -1
          ? String(row[cols.lecturer_name] ?? "").trim()
          : "";
      const notes =
        cols.notes !== -1 ? String(row[cols.notes] ?? "").trim() : "";

      const papers =
        cols.number_of_papers !== -1
          ? Math.round(parseNumericCell(row[cols.number_of_papers]))
          : 0;

      if (
        (sttText === "…" || sttText === "...") &&
        !subjectName &&
        !classCode &&
        papers === 0
      ) {
        continue;
      }
      if (!subjectName && !subjectCode && !classCode && papers === 0) {
        continue;
      }

      const rawRate =
        cols.payment_rate !== -1 ? parseNumericCell(row[cols.payment_rate]) : 0;
      const detectedCategory =
        rawRate > 0
          ? detectCategoryFromContext(bannerText, rawRate)
          : fallbackCategory ?? detectCategoryFromContext(bannerText, 0);
      const effectiveRate =
        rawRate > 0
          ? rawRate
          : fallbackRate ?? getStandardRateByCategory(detectedCategory);

      const rawCoeff =
        cols.coefficient !== -1 ? parseNumericCell(row[cols.coefficient]) : 0;

      const indiaHints = normalizeHeader(`${classCode} ${notes} ${subjectName}`);
      const isIndian =
        rawCoeff >= 2 ||
        indiaHints.includes("an do") ||
        indiaHints.includes("india") ||
        indiaHints.includes("he so 2");

      const coefficient = rawCoeff > 0 ? rawCoeff : isIndian ? 2 : 1;

      const excelAmountRaw =
        cols.amount !== -1 && String(row[cols.amount] ?? "").trim() !== ""
          ? parseNumericCell(row[cols.amount])
          : null;

      const baseRow: ImportedCalculationRow = {
        row_id: `imp-${sheetName}-${r + 1}`,
        source_sheet: sheetName,
        source_row_number: r + 1,
        subject_name: subjectName || subjectCode,
        subject_code: subjectCode || "CHUA_CO_MA",
        class_code: classCode,
        lecturer_name: lecturerName,
        number_of_papers: papers,
        payment_rate: effectiveRate,
        is_indian_class: isIndian,
        coefficient,
        amount: 0,
        excel_amount: excelAmountRaw,
        notes: notes || (isIndian ? "Lớp Ấn Độ tính hệ số 2" : ""),
        detected_category: detectedCategory,
        warnings: [],
        errors: [],
      };

      sheetRows.push(revalidateImportedRow(baseRow));
    }

    if (sheetRows.length > 0) {
      const primaryCategory =
        sheetRows[0]?.detected_category ??
        detectCategoryFromContext(bannerText, 0);
      parsedSheets.push({
        sheet_name: sheetName,
        detected_category: primaryCategory,
        header_row_index: rowIndex + 1,
        rows: sheetRows,
      });
    }
  }

  const allRows = parsedSheets.flatMap((s) => s.rows);
  return {
    file_name: fileName,
    sheets: parsedSheets,
    total_valid_rows: allRows.filter((r) => r.errors.length === 0).length,
    total_error_rows: allRows.filter((r) => r.errors.length > 0).length,
    total_warning_rows: allRows.filter((r) => r.warnings.length > 0).length,
  };
}

export function buildSampleDepartmentRows(
  category: RateCategoryCode = "KTTX",
  customRate?: number
): ImportedCalculationRow[] {
  const rate =
    customRate && customRate > 0 ? customRate : getStandardRateByCategory(category);
  const rawSamples: Omit<ImportedCalculationRow, "amount" | "errors" | "warnings">[] = [
    {
      row_id: "sample-1",
      source_sheet: `CHIET_TINH_${category}`,
      source_row_number: 9,
      subject_name: "Nội bệnh lý 1",
      subject_code: "NOI301",
      class_code: "YK48-INDIA",
      lecturer_name: "TS. Trần Minh Quân",
      number_of_papers: 40,
      payment_rate: rate,
      is_indian_class: true,
      coefficient: 2,
      excel_amount: 40 * rate * 2,
      notes: "Lớp Ấn Độ tính hệ số 2",
      detected_category: category,
    },
    {
      row_id: "sample-2",
      source_sheet: `CHIET_TINH_${category}`,
      source_row_number: 10,
      subject_name: "Nội bệnh lý 1",
      subject_code: "NOI301",
      class_code: "YK48A",
      lecturer_name: "TS. Trần Minh Quân",
      number_of_papers: 65,
      payment_rate: rate,
      is_indian_class: false,
      coefficient: 1,
      excel_amount: 65 * rate,
      notes: "",
      detected_category: category,
    },
    {
      row_id: "sample-3",
      source_sheet: `CHIET_TINH_${category}`,
      source_row_number: 11,
      subject_name: "Nội bệnh lý 2",
      subject_code: "NOI402",
      class_code: "YK47A",
      lecturer_name: "PGS.TS. Lê Thị Hồng Nhung",
      number_of_papers: 55,
      payment_rate: rate,
      is_indian_class: false,
      coefficient: 1,
      excel_amount: 55 * rate,
      notes: "",
      detected_category: category,
    },
  ];

  return rawSamples.map((item) =>
    revalidateImportedRow({
      ...item,
      amount: 0,
      errors: [],
      warnings: [],
    })
  );
}

export function buildDepartmentTemplateWorkbook(
  category: RateCategoryCode = "KTTX",
  customRate?: number
): ArrayBuffer {
  const rate =
    customRate && customRate > 0 ? customRate : getStandardRateByCategory(category);
  const titleMap: Record<RateCategoryCode, string> = {
    KTTX: "BẢNG CHIẾT TÍNH TIỀN CHẤM KIỂM TRA THƯỜNG XUYÊN",
    TH_DIEU_KIEN:
      "BẢNG CHIẾT TÍNH TIỀN CHẤM THI LÂM SÀNG ĐIỀU KIỆN – THỰC HÀNH LÀ ĐIỀU KIỆN THI LÝ THUYẾT, THỰC TẬP CỘNG ĐỒNG",
    TH_COT_DIEM_RIENG:
      "BẢNG CHIẾT TÍNH TIỀN CHẤM THI THỰC HÀNH CÓ CỘT ĐIỂM RIÊNG, MÃ HỌC PHẦN RIÊNG",
    OSCE: "BẢNG CHIẾT TÍNH TIỀN CHẤM THI THỰC HÀNH OSCE",
  };

  const rows: (string | number)[][] = [
    ["BỘ Y TẾ", "", "", "", "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM"],
    ["TRƯỜNG ĐẠI HỌC Y DƯỢC CẦN THƠ", "", "", "", "Độc lập - Tự do - Hạnh phúc"],
    [],
    [titleMap[category]],
    ["HỌC KỲ: HK I, NĂM HỌC: 2026 - 2027"],
    ["Thời gian tổ chức từ: 10/11/2026 đến 25/11/2026"],
    [],
    [
      "STT",
      "Tên học phần",
      "Mã học phần",
      "Lớp",
      "Giảng viên chấm",
      "Số lượng sinh viên",
      "Định mức",
      "Hệ số",
      "Thành tiền",
      "Ghi chú",
    ],
    [
      1,
      "Nội bệnh lý 1",
      "NOI301",
      "YK48-INDIA",
      "TS. Trần Minh Quân",
      40,
      rate,
      2,
      40 * rate * 2,
      "Lớp Ấn Độ tính hệ số 2",
    ],
    [
      2,
      "Nội bệnh lý 1",
      "NOI301",
      "YK48A",
      "TS. Trần Minh Quân",
      65,
      rate,
      1,
      65 * rate,
      "",
    ],
    [
      3,
      "Nội bệnh lý 2",
      "NOI402",
      "YK47A",
      "PGS.TS. Lê Thị Hồng Nhung",
      55,
      rate,
      1,
      55 * rate,
      "",
    ],
    [
      "Tổng",
      "",
      "",
      "",
      "",
      160,
      "",
      "",
      40 * rate * 2 + 65 * rate + 55 * rate,
      "",
    ],
  ];

  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws["!cols"] = [
    { wch: 6 },
    { wch: 28 },
    { wch: 14 },
    { wch: 14 },
    { wch: 24 },
    { wch: 18 },
    { wch: 12 },
    { wch: 8 },
    { wch: 16 },
    { wch: 26 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, `CHIET_TINH_${category}`);
  return XLSX.write(wb, { bookType: "xlsx", type: "array" }) as ArrayBuffer;
}

export function exportCheckedCalculationWorkbook(
  rows: ImportedCalculationRow[],
  meta: {
    departmentName: string;
    academicYear: string;
    semesterLabel: string;
    dateFrom: string;
    dateTo: string;
    sheetTitle: string;
  }
): ArrayBuffer {
  const totalStudents = rows.reduce((s, r) => s + r.number_of_papers, 0);
  const totalAmount = rows.reduce((s, r) => s + r.amount, 0);

  const data: (string | number)[][] = [
    ["BỘ Y TẾ", "", "", "", "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM"],
    ["TRƯỜNG ĐẠI HỌC Y DƯỢC CẦN THƠ", "", "", "", "Độc lập - Tự do - Hạnh phúc"],
    [`Đơn vị: ${meta.departmentName}`],
    [],
    [meta.sheetTitle],
    [`HỌC KỲ: ${meta.semesterLabel}, NĂM HỌC: ${meta.academicYear}`],
    [`Thời gian tổ chức từ: ${meta.dateFrom} đến ${meta.dateTo}`],
    [],
    [
      "STT",
      "Tên học phần",
      "Mã học phần",
      "Lớp",
      "Giảng viên chấm",
      "Số lượng sinh viên",
      "Định mức",
      "Hệ số",
      "Thành tiền",
      "Ghi chú",
    ],
    ...rows.map((r, idx) => [
      idx + 1,
      r.subject_name,
      r.subject_code,
      r.class_code,
      r.lecturer_name,
      r.number_of_papers,
      r.payment_rate,
      r.coefficient,
      r.amount,
      r.notes,
    ]),
    ["Tổng", "", "", "", "", totalStudents, "", "", totalAmount, ""],
  ];

  const ws = XLSX.utils.aoa_to_sheet(data);
  ws["!cols"] = [
    { wch: 6 },
    { wch: 28 },
    { wch: 14 },
    { wch: 14 },
    { wch: 24 },
    { wch: 18 },
    { wch: 12 },
    { wch: 8 },
    { wch: 16 },
    { wch: 28 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "CHIET_TINH_BO_MON");
  return XLSX.write(wb, { bookType: "xlsx", type: "array" }) as ArrayBuffer;
}
