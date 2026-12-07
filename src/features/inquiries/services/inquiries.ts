import {
  del,
  delWithBody,
  get,
  getById,
  post,
  put,
  putWithBody,
} from "@/lib/api-client";
import { PaginatedResult } from "@/types/api";
import {
  BulkDeleteInquiriesDTO,
  BulkDeleteInquiriesResponse,
  BulkUpdateInquiriesDTO,
BulkUpdateInquiriesResponse,
  CreateInquiryDTO,
  Inquiry,
  InquiryListRequest,
  InquiryStats,
  InquiryStatus,
} from "../types";

export const inquiriesService = {
  getPaginated: ({
    page,
    pageSize,
    status,
    search,
    sort,
  }: InquiryListRequest) => {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });

    if (status) {
      params.set("status", status);
    }

    if (search?.trim()) {
      params.set("search", search.trim());
    }

    if (sort) {
      params.set("sort", sort);
    }

    return get<PaginatedResult<Inquiry>>(`/api/inquiries?${params.toString()}`);
  },

  getOne: (id: number) => getById<Inquiry>("/api/inquiries", id),
  create: (data: CreateInquiryDTO) =>
    post<{ id: number }, CreateInquiryDTO>("/api/inquiries", data),

  update: (id: number, status: InquiryStatus) =>
    put<Inquiry, { status: InquiryStatus }>("/api/inquiries", id, { status }),
  remove: (id: number) => del<void>("/api/inquiries", id),
  bulkRemove: (ids: number[]) =>
  delWithBody<
    BulkDeleteInquiriesResponse,
    BulkDeleteInquiriesDTO
  >("/api/inquiries/bulk", { ids }),
  bulkUpdateStatus: (data: BulkUpdateInquiriesDTO) =>
  putWithBody<
    BulkUpdateInquiriesResponse,
    BulkUpdateInquiriesDTO
  >("/api/inquiries/bulk", data),
  getStats: () => get<InquiryStats>("/api/inquiries/stats"),
};
