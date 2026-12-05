import type {
  PaymentCategory,
  RateCategoryCode,
  RequestStatus,
  UserRole,
} from "@/types/kttx";

export const STATUS_META: Record<
  RequestStatus,
  {
    label: string;
    shortLabel: string;
    badgeClass: string;
    dotClass: string;
    stepIndex: number;
  }
> = {
  DRAFT: {
    label: "Bản nháp",
    shortLabel: "Bản nháp",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    dotClass: "bg-slate-400",
    stepIndex: 0,
  },
  SUBMITTED: {
    label: "Đã gửi hồ sơ",
    shortLabel: "Đã gửi",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    dotClass: "bg-sky-500",
    stepIndex: 1,
  },
  HEAD_DEPARTMENT_REVIEW: {
    label: "Chờ Trưởng Bộ môn duyệt",
    shortLabel: "Chờ Trưởng BM",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    dotClass: "bg-amber-500",
    stepIndex: 1,
  },
  HEAD_DEPARTMENT_APPROVED: {
    label: "Trưởng Bộ môn đã xác nhận",
    shortLabel: "Trưởng BM đã duyệt",
    badgeClass: "bg-blue-50 text-blue-800 border-blue-200",
    dotClass: "bg-blue-600",
    stepIndex: 2,
  },
  TRAINING_DEPARTMENT_REVIEW: {
    label: "Chờ Phòng Đào tạo duyệt",
    shortLabel: "Chờ Phòng ĐT",
    badgeClass: "bg-indigo-50 text-indigo-800 border-indigo-200",
    dotClass: "bg-indigo-500",
    stepIndex: 2,
  },
  COMPLETED: {
    label: "Đã hoàn tất xác nhận",
    shortLabel: "Đã xác nhận đủ",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    dotClass: "bg-emerald-500",
    stepIndex: 3,
  },
  GENERATED: {
    label: "Đã kết xuất bộ hồ sơ",
    shortLabel: "Đã kết xuất",
    badgeClass: "bg-teal-50 text-teal-800 border-teal-200",
    dotClass: "bg-teal-600",
    stepIndex: 4,
  },
  RETURNED_TO_LECTURER: {
    label: "Yêu cầu chỉnh sửa",
    shortLabel: "Cần chỉnh sửa",
    badgeClass: "bg-orange-50 text-orange-800 border-orange-200",
    dotClass: "bg-orange-500",
    stepIndex: 0,
  },
  REJECTED: {
    label: "Từ chối hồ sơ",
    shortLabel: "Từ chối",
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
    dotClass: "bg-rose-500",
    stepIndex: -1,
  },
  CANCELLED: {
    label: "Đã hủy",
    shortLabel: "Đã hủy",
    badgeClass: "bg-slate-100 text-slate-500 border-slate-200",
    dotClass: "bg-slate-400",
    stepIndex: -1,
  },
};

export const ROLE_LABELS: Record<UserRole, string> = {
  LECTURER: "Giảng viên",
  HEAD_DEPARTMENT: "Trưởng Bộ môn",
  TRAINING_DEPARTMENT: "Phòng Đào tạo Đại học",
  ADMIN: "Quản trị hệ thống",
};

export const PAYMENT_CATEGORY_LABELS: Record<PaymentCategory, string> = {
  THANH_TOAN: "Thanh toán",
  TAM_UNG: "Tạm ứng",
  HOAN_TAM_UNG: "Hoàn tạm ứng",
};

export const SEMESTER_LABELS: Record<string, string> = {
  HK1: "Học kỳ I",
  HK2: "Học kỳ II",
  HK3: "HK III",
};

export const RATE_CATEGORY_BADGES: Record<
  RateCategoryCode,
  { label: string; className: string }
> = {
  KTTX: {
    label: "KTTX (5.000đ)",
    className: "bg-sky-50 text-sky-800 border-sky-200",
  },
  TH_DIEU_KIEN: {
    label: "TH điều kiện / TTCĐ (20.000đ)",
    className: "bg-violet-50 text-violet-800 border-violet-200",
  },
  TH_COT_DIEM_RIENG: {
    label: "TH cột điểm riêng (25.000đ)",
    className: "bg-indigo-50 text-indigo-800 border-indigo-200",
  },
  OSCE: {
    label: "Thực hành OSCE (43.000đ)",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
};

export const WORKFLOW_STEPS = [
  { key: "DRAFT", label: "Giảng viên kê khai" },
  { key: "HEAD_DEPARTMENT_REVIEW", label: "Trưởng Bộ môn xác nhận" },
  { key: "TRAINING_DEPARTMENT_REVIEW", label: "Phòng Đào tạo ĐH duyệt" },
  { key: "COMPLETED", label: "Hoàn tất xác nhận" },
  { key: "GENERATED", label: "Kết xuất bộ biểu mẫu" },
];
