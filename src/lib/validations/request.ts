import { z } from "zod";

export const requestDetailSchema = z.object({
  subject_code: z.string().min(1, "Mã học phần không được để trống"),
  subject_name: z.string().min(1, "Tên học phần không được để trống"),
  class_id: z.string().min(1, "Vui lòng chọn lớp học"),
  class_code: z.string().min(1, "Mã lớp không được để trống"),
  class_name: z.string().min(1, "Tên lớp không được để trống"),
  work_description: z
    .string()
    .min(3, "Vui lòng mô tả ngắn nội dung công việc"),
  number_of_papers: z
    .number({ invalid_type_error: "Vui lòng nhập số lượng SV hợp lệ" })
    .int("Số lượng sinh viên phải là số nguyên")
    .positive("Số lượng sinh viên phải lớn hơn 0")
    .max(5000, "Số lượng vượt ngưỡng kiểm tra hợp lệ"),
  payment_rate: z
    .number({ invalid_type_error: "Định mức không hợp lệ" })
    .positive("Định mức phải lớn hơn 0")
    .max(10000000, "Định mức vượt ngưỡng hợp lệ"),
  is_indian_class: z.boolean(),
  coefficient: z
    .number({ invalid_type_error: "Hệ số không hợp lệ" })
    .positive("Hệ số phải lớn hơn 0")
    .max(10, "Hệ số không hợp lệ"),
  notes: z.string().max(300),
});

export const createRequestSchema = z.object({
  academic_year: z
    .string()
    .regex(/^\d{4}-\d{4}$/, "Năm học theo định dạng YYYY-YYYY (VD: 2026-2027)"),
  semester: z.enum(["HK1", "HK2", "HK3"], {
    errorMap: () => ({ message: "Vui lòng chọn học kỳ hợp lệ (HK I, HK II, HK III)" }),
  }),
  org_date_from: z.string().min(1, "Vui lòng chọn ngày bắt đầu tổ chức"),
  org_date_to: z.string().min(1, "Vui lòng chọn ngày kết thúc tổ chức"),
  month: z.string().min(1, "Vui lòng nhập tháng thực hiện"),
  rate_category: z.enum(["KTTX", "TH_DIEU_KIEN", "TH_COT_DIEM_RIENG", "OSCE"]),
  custom_rate: z
    .number({ invalid_type_error: "Định mức phải là số hợp lệ" })
    .positive("Định mức phải lớn hơn 0"),
  work_type: z.string().min(1, "Vui lòng chọn loại công việc"),
  subject_id: z.string().min(1, "Vui lòng chọn học phần"),
  exam_attempt: z.string().min(1, "Vui lòng chọn đợt / lần thi"),
  payment_type: z.enum(["THANH_TOAN", "TAM_UNG", "HOAN_TAM_UNG"]),
  advance_amount: z
    .number({ invalid_type_error: "Số tiền tạm ứng không hợp lệ" })
    .min(0, "Số tiền tạm ứng không hợp lệ"),
  refund_amount: z
    .number({ invalid_type_error: "Số tiền hoàn ứng không hợp lệ" })
    .min(0, "Số tiền hoàn ứng không hợp lệ"),
  notes: z.string().max(1000),
  details: z
    .array(requestDetailSchema)
    .min(1, "Hồ sơ phải có ít nhất 1 dòng chi tiết lớp học"),
});

export const approvalActionSchema = z
  .object({
    action: z.enum(["APPROVE", "RETURN", "REJECT"]),
    expected_version: z.number().int().positive(),
    comment: z.string().max(1000),
    return_target: z.enum(["LECTURER", "HEAD_DEPARTMENT"]).optional(),
  })
  .refine(
    (data) => {
      if (data.action === "RETURN" || data.action === "REJECT") {
        return data.comment.trim().length >= 5;
      }
      return true;
    },
    {
      message: "Bắt buộc nhập lý do tối thiểu 5 ký tự khi trả hồ sơ hoặc từ chối",
      path: ["comment"],
    }
  );

export type CreateRequestInput = z.infer<typeof createRequestSchema>;
export type ApprovalActionInput = z.infer<typeof approvalActionSchema>;
