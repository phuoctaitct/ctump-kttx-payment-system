"use client";

import * as React from "react";
import {
  Upload,
  FileSpreadsheet,
  Download,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  Plus,
  Globe2,
  AlertCircle,
  Layers,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  buildDepartmentTemplateWorkbook,
  buildSampleDepartmentRows,
  parseCalculationWorkbook,
  revalidateImportedRow,
  type ImportedCalculationRow,
  type ParsedWorkbookResult,
} from "@/lib/excel-chiet-tinh";
import { formatVnd, numberToVietnameseWords } from "@/lib/utils";
import { RATE_CATEGORY_BADGES } from "@/lib/workflow";
import type { RateCategoryCode } from "@/types/kttx";

export function triggerWorkbookDownload(buffer: ArrayBuffer, fileName: string) {
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

interface ExcelImportPanelProps {
  defaultCategory: RateCategoryCode;
  defaultRate: number;
  rows: ImportedCalculationRow[];
  onRowsChange: (rows: ImportedCalculationRow[]) => void;
  showLecturerColumn?: boolean;
  onApplyToForm?: (rows: ImportedCalculationRow[], mode: "replace" | "append") => void;
}

export function ExcelImportPanel({
  defaultCategory,
  defaultRate,
  rows,
  onRowsChange,
  showLecturerColumn = true,
  onApplyToForm,
}: ExcelImportPanelProps) {
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [parsedWorkbook, setParsedWorkbook] =
    React.useState<ParsedWorkbookResult | null>(null);
  const [selectedSheetName, setSelectedSheetName] = React.useState<string>("ALL");
  const [parseError, setParseError] = React.useState<string | null>(null);
  const [applyMode, setApplyMode] = React.useState<"replace" | "append">("replace");

  const handleFile = async (file: File) => {
    setParseError(null);
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!["xlsx", "xls", "csv"].includes(ext)) {
      setParseError(
        "Định dạng tệp không được hỗ trợ. Vui lòng chọn tệp Excel (.xlsx, .xls) hoặc CSV (.csv)."
      );
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const result = parseCalculationWorkbook(
        buffer,
        file.name,
        defaultRate,
        defaultCategory
      );

      if (result.sheets.length === 0) {
        setParseError(
          "Không tìm thấy bảng chiết tính hợp lệ trong tệp. Vui lòng đảm bảo tệp có dòng tiêu đề gồm: Tên học phần / Lớp / Số lượng sinh viên / Định mức (hoặc tải file Excel mẫu chuẩn CTUMP)."
        );
        setParsedWorkbook(null);
        return;
      }

      setParsedWorkbook(result);
      setSelectedSheetName("ALL");
      onRowsChange(result.sheets.flatMap((s) => s.rows));
    } catch {
      setParseError(
        "Không thể đọc tệp Excel/CSV này. Vui lòng kiểm tra tệp không bị đặt mật khẩu hoặc bị hỏng."
      );
    }
  };

  const handleSelectSheet = (sheetName: string) => {
    setSelectedSheetName(sheetName);
    if (!parsedWorkbook) return;
    if (sheetName === "ALL") {
      onRowsChange(parsedWorkbook.sheets.flatMap((s) => s.rows));
    } else {
      const found = parsedWorkbook.sheets.find((s) => s.sheet_name === sheetName);
      onRowsChange(found ? found.rows : []);
    }
  };

  const handleDownloadTemplate = () => {
    const buffer = buildDepartmentTemplateWorkbook(defaultCategory, defaultRate);
    triggerWorkbookDownload(
      buffer,
      `MAU_CHIET_TINH_BO_MON_${defaultCategory}.xlsx`
    );
  };

  const handleLoadSample = () => {
    setParseError(null);
    const sampleRows = buildSampleDepartmentRows(defaultCategory, defaultRate);
    setParsedWorkbook({
      file_name: `MAU_CHIET_TINH_BO_MON_${defaultCategory}.xlsx (Dữ liệu mẫu)`,
      sheets: [
        {
          sheet_name: `CHIET_TINH_${defaultCategory}`,
          detected_category: defaultCategory,
          header_row_index: 8,
          rows: sampleRows,
        },
      ],
      total_valid_rows: sampleRows.length,
      total_error_rows: 0,
      total_warning_rows: 0,
    });
    setSelectedSheetName("ALL");
    onRowsChange(sampleRows);
  };

  const updateRow = (
    rowId: string,
    patch: Partial<ImportedCalculationRow>
  ) => {
    onRowsChange(
      rows.map((r) => {
        if (r.row_id !== rowId) return r;
        const merged = { ...r, ...patch };
        return revalidateImportedRow(merged);
      })
    );
  };

  const toggleIndian = (row: ImportedCalculationRow) => {
    const nextIndian = !row.is_indian_class;
    const nextNotes =
      nextIndian && !row.notes
        ? "Lớp Ấn Độ tính hệ số 2"
        : !nextIndian && row.notes === "Lớp Ấn Độ tính hệ số 2"
        ? ""
        : row.notes;
    updateRow(row.row_id, {
      is_indian_class: nextIndian,
      coefficient: nextIndian ? 2 : 1,
      notes: nextNotes,
    });
  };

  const handleAddManualRow = () => {
    const newRow = revalidateImportedRow({
      row_id: `manual-${Date.now()}`,
      source_sheet: "NHAP_TAY",
      source_row_number: rows.length + 1,
      subject_name: "",
      subject_code: "",
      class_code: "",
      lecturer_name: "",
      number_of_papers: 40,
      payment_rate: defaultRate,
      is_indian_class: false,
      coefficient: 1,
      amount: 0,
      excel_amount: null,
      notes: "",
      detected_category: defaultCategory,
      warnings: [],
      errors: [],
    });
    onRowsChange([...rows, newRow]);
  };

  const handleRemoveRow = (rowId: string) => {
    onRowsChange(rows.filter((r) => r.row_id !== rowId));
  };

  const validRows = rows.filter((r) => r.errors.length === 0);
  const errorRows = rows.filter((r) => r.errors.length > 0);
  const warningRows = rows.filter((r) => r.warnings.length > 0);
  const indianCount = rows.filter((r) => r.is_indian_class).length;
  const totalStudents = rows.reduce((s, r) => s + r.number_of_papers, 0);
  const totalAmount = rows.reduce((s, r) => s + r.amount, 0);

  return (
    <div className="space-y-5">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const dropped = e.dataTransfer.files?.[0];
          if (dropped) void handleFile(dropped);
        }}
        className={`rounded-2xl border-2 border-dashed p-6 text-center transition-all ${
          isDragging
            ? "border-ctump-600 bg-ctump-50"
            : "border-slate-300 bg-gradient-to-b from-slate-50/80 to-white hover:border-ctump-400"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          className="hidden"
          onChange={(e) => {
            const picked = e.target.files?.[0];
            if (picked) void handleFile(picked);
            e.target.value = "";
          }}
        />

        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-ctump-100 text-ctump-800 shadow-2xs">
          <Upload className="h-6 w-6" />
        </div>
        <h3 className="mt-3 text-sm font-bold text-slate-900">
          Kéo thả tệp Excel (.xlsx, .xls) hoặc CSV bảng chiết tính của Bộ môn vào đây
        </h3>
        <p className="mx-auto mt-1 max-w-xl text-xs text-slate-500">
          Hỗ trợ đọc trực tiếp file Excel nhiều sheet theo đúng mẫu CTUMP (tự động nhận diện tiêu đề bảng, tách cột Học phần – Lớp – SL SV – Định mức – Hệ số Lớp Ấn Độ ×2 và tự tính lại thành tiền).
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <Button
            type="button"
            variant="primary"
            onClick={() => fileInputRef.current?.click()}
          >
            <FileSpreadsheet className="h-4 w-4" />
            Chọn tệp Excel / CSV từ máy
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={handleDownloadTemplate}
          >
            <Download className="h-4 w-4" />
            Tải file Excel mẫu (.xlsx)
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleLoadSample}
          >
            <Sparkles className="h-4 w-4 text-amber-600" />
            Nạp dữ liệu mẫu để thử
          </Button>
        </div>
      </div>

      {parseError ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-900">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div className="flex-1">
            <p className="font-semibold">Không thể đọc tệp import</p>
            <p className="mt-0.5 text-xs text-rose-800">{parseError}</p>
          </div>
          <button
            type="button"
            onClick={() => setParseError(null)}
            className="rounded-lg p-1 text-rose-500 hover:bg-rose-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {parsedWorkbook ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ctump-100 bg-ctump-50/70 px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <Layers className="h-4 w-4 text-ctump-700" />
            <span className="font-semibold text-ctump-900">
              Tệp đã đọc: {parsedWorkbook.file_name}
            </span>
            <span className="text-slate-500">
              ({parsedWorkbook.sheets.length} sheet chiết tính)
            </span>
          </div>
          {parsedWorkbook.sheets.length > 1 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSelectSheet("ALL")}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                  selectedSheetName === "ALL"
                    ? "bg-ctump-800 text-white"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                Gộp tất cả ({parsedWorkbook.sheets.reduce((s, sh) => s + sh.rows.length, 0)} dòng)
              </button>
              {parsedWorkbook.sheets.map((sh) => (
                <button
                  key={sh.sheet_name}
                  type="button"
                  onClick={() => handleSelectSheet(sh.sheet_name)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    selectedSheetName === sh.sheet_name
                      ? "bg-ctump-800 text-white"
                      : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {sh.sheet_name} ({sh.rows.length})
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {rows.length > 0 ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
              <p className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Dòng hợp lệ
              </p>
              <p className="mt-1 text-lg font-bold text-emerald-900">
                {validRows.length} / {rows.length}
              </p>
            </div>
            <div
              className={`rounded-xl border p-3 ${
                errorRows.length > 0
                  ? "border-rose-200 bg-rose-50/80"
                  : "border-slate-200 bg-white"
              }`}
            >
              <p className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                <AlertCircle className="h-3.5 w-3.5 text-rose-600" />
                Dòng cần sửa lỗi
              </p>
              <p
                className={`mt-1 text-lg font-bold ${
                  errorRows.length > 0 ? "text-rose-700" : "text-slate-800"
                }`}
              >
                {errorRows.length}
              </p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
              <p className="flex items-center gap-1 text-[11px] font-semibold text-amber-800">
                <Globe2 className="h-3.5 w-3.5" />
                Lớp Ấn Độ (×2)
              </p>
              <p className="mt-1 text-lg font-bold text-amber-950">
                {indianCount} lớp
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="text-[11px] font-semibold text-slate-500">
                Tổng SL sinh viên
              </p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {totalStudents} SV
              </p>
            </div>
            <div className="col-span-2 rounded-xl border border-ctump-200 bg-ctump-50/70 p-3 lg:col-span-1">
              <p className="text-[11px] font-semibold text-ctump-700">
                Tổng thành tiền
              </p>
              <p className="mt-1 text-lg font-extrabold text-ctump-900">
                {formatVnd(totalAmount)}
              </p>
            </div>
          </div>

          {warningRows.length > 0 ? (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p>
                Phát hiện <strong>{warningRows.length} dòng</strong> có cột Thành tiền trên file Excel lệch với công thức{" "}
                <code>Số lượng SV × Định mức × Hệ số</code>. Hệ thống đã tự động tính lại số tiền chính xác.
              </p>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-600">
              Có thể chỉnh sửa trực tiếp dữ liệu sau khi import (nhấn nút <strong>Ấn Độ ×2</strong> hoặc sửa số định mức):
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleAddManualRow}
              >
                <Plus className="h-3.5 w-3.5" />
                Thêm dòng
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  onRowsChange([]);
                  setParsedWorkbook(null);
                }}
              >
                Xóa bảng
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="admin-table w-full text-left text-xs sm:text-sm">
              <thead>
                <tr>
                  <th className="w-10 px-2 py-2.5 text-center">STT</th>
                  <th className="min-w-[155px] px-2 py-2.5">Tên học phần</th>
                  <th className="w-24 px-2 py-2.5">Mã HP</th>
                  <th className="w-28 px-2 py-2.5">Lớp</th>
                  {showLecturerColumn ? (
                    <th className="min-w-[150px] px-2 py-2.5">Giảng viên chấm</th>
                  ) : null}
                  <th className="w-22 px-2 py-2.5 text-right">SL SV</th>
                  <th className="w-28 px-2 py-2.5 text-right">Định mức (đ)</th>
                  <th className="w-32 px-2 py-2.5 text-center">Hệ số</th>
                  <th className="w-32 px-2 py-2.5 text-right">Thành tiền</th>
                  <th className="min-w-[140px] px-2 py-2.5">Ghi chú / Trạng thái</th>
                  <th className="w-10 px-2 py-2.5 text-center">Xóa</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => {
                  const hasErr = row.errors.length > 0;
                  const catBadge = RATE_CATEGORY_BADGES[row.detected_category];
                  return (
                    <tr
                      key={row.row_id}
                      className={hasErr ? "bg-rose-50/60" : undefined}
                    >
                      <td className="px-2 py-2 text-center font-semibold text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="px-2 py-2">
                        <input
                          type="text"
                          value={row.subject_name}
                          onChange={(e) =>
                            updateRow(row.row_id, { subject_name: e.target.value })
                          }
                          placeholder="Tên học phần..."
                          className="h-8.5 w-full rounded-lg border border-slate-300 bg-white px-2 text-xs focus:border-ctump-700 focus:outline-none"
                        />
                        <span
                          className={`mt-1 inline-flex rounded border px-1.5 py-0.2 text-[10px] font-semibold ${catBadge.className}`}
                        >
                          {catBadge.label}
                        </span>
                      </td>
                      <td className="px-2 py-2">
                        <input
                          type="text"
                          value={row.subject_code}
                          onChange={(e) =>
                            updateRow(row.row_id, { subject_code: e.target.value })
                          }
                          placeholder="NOI301"
                          className="h-8.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-2 font-mono text-xs font-semibold focus:border-ctump-700 focus:bg-white focus:outline-none"
                        />
                      </td>
                      <td className="px-2 py-2">
                        <input
                          type="text"
                          value={row.class_code}
                          onChange={(e) =>
                            updateRow(row.row_id, { class_code: e.target.value })
                          }
                          placeholder="YK48A"
                          className="h-8.5 w-full rounded-lg border border-slate-300 bg-white px-2 font-mono text-xs font-semibold focus:border-ctump-700 focus:outline-none"
                        />
                      </td>
                      {showLecturerColumn ? (
                        <td className="px-2 py-2">
                          <input
                            type="text"
                            value={row.lecturer_name}
                            onChange={(e) =>
                              updateRow(row.row_id, {
                                lecturer_name: e.target.value,
                              })
                            }
                            placeholder="Họ tên giảng viên..."
                            className="h-8.5 w-full rounded-lg border border-slate-300 bg-white px-2 text-xs focus:border-ctump-700 focus:outline-none"
                          />
                        </td>
                      ) : null}
                      <td className="px-2 py-2">
                        <input
                          type="number"
                          min={0}
                          value={row.number_of_papers}
                          onChange={(e) =>
                            updateRow(row.row_id, {
                              number_of_papers: Number(e.target.value),
                            })
                          }
                          className="h-8.5 w-full rounded-lg border border-slate-300 bg-white px-2 text-right text-xs font-bold focus:border-ctump-700 focus:outline-none"
                        />
                      </td>
                      <td className="px-2 py-2">
                        <input
                          type="number"
                          min={0}
                          step={1000}
                          value={row.payment_rate}
                          onChange={(e) =>
                            updateRow(row.row_id, {
                              payment_rate: Number(e.target.value),
                            })
                          }
                          className="h-8.5 w-full rounded-lg border border-ctump-200 bg-ctump-50/40 px-2 text-right font-mono text-xs font-bold text-ctump-900 focus:border-ctump-700 focus:bg-white focus:outline-none"
                        />
                      </td>
                      <td className="px-2 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => toggleIndian(row)}
                          className={`inline-flex h-8.5 w-full items-center justify-center gap-1 rounded-lg border px-2 text-[11px] font-bold transition-all cursor-pointer ${
                            row.is_indian_class
                              ? "border-amber-400 bg-amber-100 text-amber-900"
                              : "border-slate-200 bg-slate-50 text-slate-600 hover:border-amber-300"
                          }`}
                        >
                          <Globe2 className="h-3 w-3" />
                          {row.is_indian_class ? "Ấn Độ ×2" : `Hệ số ×${row.coefficient}`}
                        </button>
                      </td>
                      <td className="px-2 py-2 text-right font-bold text-ctump-900">
                        {formatVnd(row.amount)}
                      </td>
                      <td className="px-2 py-2">
                        <input
                          type="text"
                          value={row.notes}
                          onChange={(e) =>
                            updateRow(row.row_id, { notes: e.target.value })
                          }
                          placeholder="Ghi chú..."
                          className="h-8.5 w-full rounded-lg border border-slate-300 bg-white px-2 text-xs focus:border-ctump-700 focus:outline-none"
                        />
                        {row.errors.map((err) => (
                          <p key={err} className="mt-1 text-[11px] font-medium text-rose-700">
                            • {err}
                          </p>
                        ))}
                        {row.warnings.map((warn) => (
                          <p key={warn} className="mt-1 text-[11px] text-amber-800">
                            ! {warn}
                          </p>
                        ))}
                      </td>
                      <td className="px-2 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveRow(row.row_id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          title="Xóa dòng này"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-ctump-50/70">
                <tr>
                  <td
                    colSpan={showLecturerColumn ? 5 : 4}
                    className="px-3 py-2.5 text-xs font-bold text-ctump-900"
                  >
                    TỔNG CỘNG ({rows.length} dòng)
                  </td>
                  <td className="px-2 py-2.5 text-right text-xs font-bold text-ctump-900">
                    {totalStudents} SV
                  </td>
                  <td colSpan={2} />
                  <td className="px-2 py-2.5 text-right text-sm font-extrabold text-ctump-800">
                    {formatVnd(totalAmount)}
                  </td>
                  <td colSpan={2} />
                </tr>
                <tr>
                  <td
                    colSpan={showLecturerColumn ? 11 : 10}
                    className="border-t border-ctump-100 px-3 py-2 text-xs text-slate-700"
                  >
                    <strong>Bằng chữ:</strong>{" "}
                    <span className="italic font-medium">
                      {numberToVietnameseWords(totalAmount)}
                    </span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {onApplyToForm ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ctump-200 bg-ctump-50/60 p-3.5">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="font-bold text-slate-800">Cách nhập vào hồ sơ:</span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-slate-700">
                  <input
                    type="radio"
                    name="applyMode"
                    checked={applyMode === "replace"}
                    onChange={() => setApplyMode("replace")}
                  />
                  Thay thế toàn bộ bảng hiện tại
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-slate-700">
                  <input
                    type="radio"
                    name="applyMode"
                    checked={applyMode === "append"}
                    onChange={() => setApplyMode("append")}
                  />
                  Nối thêm vào bảng hiện tại
                </label>
              </div>
              <Button
                type="button"
                variant="primary"
                disabled={validRows.length === 0}
                onClick={() => onApplyToForm(validRows, applyMode)}
              >
                <CheckCircle2 className="h-4 w-4" />
                Đưa {validRows.length} dòng hợp lệ vào bảng chiết tính
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
                                          }
