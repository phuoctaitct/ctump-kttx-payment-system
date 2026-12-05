export type UserRole =
  | "LECTURER"
  | "HEAD_DEPARTMENT"
  | "TRAINING_DEPARTMENT"
  | "ADMIN";

export type RequestStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "HEAD_DEPARTMENT_REVIEW"
  | "HEAD_DEPARTMENT_APPROVED"
  | "TRAINING_DEPARTMENT_REVIEW"
  | "COMPLETED"
  | "GENERATED"
  | "RETURNED_TO_LECTURER"
  | "REJECTED"
  | "CANCELLED";

export type PaymentCategory = "THANH_TOAN" | "TAM_UNG" | "HOAN_TAM_UNG";

export type RateCategoryCode =
  | "KTTX"
  | "TH_DIEU_KIEN"
  | "TH_COT_DIEM_RIENG"
  | "OSCE";

export interface Lecturer {
  lecturer_id: string;
  google_sub: string;
  email: string;
  full_name: string;
  employee_code: string;
  department_id: string;
  department_name: string;
  faculty_id: string;
  faculty_name: string;
  bank_account_name: string;
  bank_account_number: string;
  bank_name: string;
  roles: UserRole[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Department {
  department_id: string;
  department_name: string;
  faculty_id: string;
  faculty_name: string;
  head_name: string;
  head_email: string;
  is_active: boolean;
}

export interface Subject {
  subject_id: string;
  subject_name: string;
  subject_code: string;
  department_id: string;
  is_active: boolean;
}

export interface ClassItem {
  class_id: string;
  class_code: string;
  class_name: string;
  subject_id: string;
  academic_year: string;
  semester: string;
  training_program: string;
  is_indian_class?: boolean;
  is_active: boolean;
}

export interface PaymentRate {
  rate_id: string;
  category_code: RateCategoryCode;
  short_label: string;
  work_type: string;
  sheet_title: string;
  payment_rate: number;
  effective_from: string;
  effective_to: string;
  approval_reference: string;
  is_active: boolean;
}

export interface RequestDetail {
  detail_id: string;
  request_id: string;
  subject_code: string;
  subject_name: string;
  class_id: string;
  class_code: string;
  class_name: string;
  work_description: string;
  number_of_papers: number;
  payment_rate: number;
  is_indian_class: boolean;
  coefficient: number;
  amount: number;
  notes: string;
}

export interface ApprovalRecord {
  approval_id: string;
  request_id: string;
  approver_email: string;
  approver_name: string;
  approval_role: "HEAD_DEPARTMENT" | "TRAINING_DEPARTMENT";
  action: "APPROVED" | "RETURNED" | "REJECTED";
  comment: string;
  approved_at: string;
  request_version: number;
}

export interface AuditLog {
  log_id: string;
  request_id: string;
  actor_email: string;
  actor_role: UserRole;
  action: string;
  old_value: string;
  new_value: string;
  timestamp: string;
  ip_address: string;
  request_idempotency_key: string;
}

export interface KttxRequest {
  request_id: string;
  request_code: string;
  lecturer_id: string;
  lecturer_name: string;
  lecturer_email: string;
  employee_code: string;
  academic_year: string;
  semester: string;
  org_date_from: string;
  org_date_to: string;
  month: string;
  rate_category: RateCategoryCode;
  work_type: string;
  payment_type: PaymentCategory;
  subject_id: string;
  subject_code_snapshot: string;
  subject_name_snapshot: string;
  exam_attempt: string;
  department_id: string;
  department_name_snapshot: string;
  faculty_name_snapshot: string;
  total_papers: number;
  total_amount: number;
  amount_in_words: string;
  advance_amount: number;
  refund_amount: number;
  bank_account_snapshot: {
    bank_account_name: string;
    bank_account_number: string;
    bank_name: string;
  };
  notes: string;
  status: RequestStatus;
  version: number;
  submitted_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  details: RequestDetail[];
  approvals: ApprovalRecord[];
  last_return_reason?: string;
}
