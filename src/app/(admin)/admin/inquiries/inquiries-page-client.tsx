"use client";

import {
  Button,
  ConfirmDialog,
  ErrorState,
  PageSizeSelector,
  Pagination,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import { useAdminMe } from "@/features/admin/hooks/useAdminMe";
import {
  InquiriesToolbar,
  useInquiriesUrlState,
  useInquiryStats,
  usePaginatedInquiries,
} from "@/features/inquiries";
import { useDeleteInquiry } from "@/features/inquiries/hooks/useInquiries";
import { useUpdateInquiryStatus } from "@/features/inquiries/hooks/useUpdateInquiryStatus";
import { getErrorMessage } from "@/lib/getErrorMessage";
import Link from "next/link";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { MdArrowForward, MdOutlineArchive } from "react-icons/md";
import { PiEnvelopeSimpleOpen } from "react-icons/pi";
import { TbTrashX } from "react-icons/tb";

export function InquiriesPageClient() {
  const { t } = useTranslation();

  const {
    search,
    setSearch,
    status,
    apiStatus,
    debouncedSearch,
    sort,
    page,
    pageSize,
    onStatusChange,
    onClearSearch,
    onPageChange,
    onPageSizeChange,
    onSortChange,
  } = useInquiriesUrlState();

  const { data: adminData } = useAdminMe();
  const isAdmin = adminData?.user.role === "ADMIN";

  const { data, isLoading, isError, error, refetch, isPlaceholderData } =
    usePaginatedInquiries({
      page,
      pageSize,
      search: debouncedSearch || undefined,
      status: apiStatus,
      sort,
    });

  const { data: stats } = useInquiryStats();

  const items = data?.items ?? [];
  const total = data?.meta.total ?? 0;

  const totalPages = data ? Math.ceil(total / data.meta.pageSize) : 0;

  const isPageOutOfRange = !isPlaceholderData && total > 0 && page > totalPages;

  const hasActiveFilters = Boolean(debouncedSearch || apiStatus);

  const { mutateAsync: updateStatus, isPending: isUpdating } =
    useUpdateInquiryStatus();

  const deleteInquiry = useDeleteInquiry();

  const handleDeleteInquiry = (id: number) => {
    deleteInquiry.mutate(id, {
      onSuccess: () => {
        toast.success(t("Inquiry deleted successfully."));

        if (items.length === 1 && page > 1) {
          onPageChange(page - 1);
        }
      },
      onError: (error) => {
        toast.error(getErrorMessage(error, t("Failed to delete inquiry.")));
      },
    });
  };

  const emptyMessage = isPageOutOfRange
    ? t("This page does not exist.")
    : hasActiveFilters
      ? t("No inquiries match the selected filters.")
      : t("No inquiries yet.");

  return (
    <>
      <div className="mb-2 space-y-4">
        <div>
          <h1 className="text-3xl font-semibold">{t("Inquiries")}</h1>
          <p className="text-sm text-muted-foreground">
            {t("Inbox for incoming inquiries.")}
          </p>
        </div>

        <InquiriesToolbar
          status={status}
          onStatusChange={onStatusChange}
          search={search}
          onSearchChange={setSearch}
          onClearSearch={onClearSearch}
          stats={stats}
          sortControl={
            <Select value={sort} onValueChange={onSortChange}>
              <SelectTrigger className="w-full" aria-label={t("Sort by")}>
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="newest">{t("Newest first")}</SelectItem>
                <SelectItem value="oldest">{t("Oldest first")}</SelectItem>
              </SelectContent>
            </Select>
          }
        />
      </div>

      {isLoading ? (
        <div className="mt-6 rounded-2xl border p-6 text-sm text-muted-foreground">
          {t("Loading inquiries…")}
        </div>
      ) : isError ? (
        <ErrorState
          title={t("Couldn't load inquiries")}
          message={getErrorMessage(error, t("Please try again."))}
          onRetry={() => refetch()}
        />
      ) : isPlaceholderData ? (
        <div className="mt-6 rounded-2xl border p-6 text-sm text-muted-foreground">
          {t("Loading inquiries…")}
        </div>
      ) : items.length === 0 || isPageOutOfRange ? (
        <div className="mt-10 rounded-2xl border p-8 text-center text-sm text-muted-foreground">
          {emptyMessage}
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {items.map((i) => {
            const regarding = i.artwork
              ? t("Artwork: {{title}}", {
                  title: i.artwork.title,
                })
              : i.artist
                ? t("Artist: {{name}}", {
                    name: i.artist.name,
                  })
                : i.artworkId
                  ? t("Artwork ID {{id}}", {
                      id: i.artworkId,
                    })
                  : i.artistId
                    ? t("Artist ID {{id}}", {
                        id: i.artistId,
                      })
                    : "—";

            const created = new Date(i.createdAt).toLocaleString();

            return (
              <div
                key={i.id}
                className={`rounded-2xl border p-4 ${
                  i.status === "NEW"
                    ? "border-primary/30 bg-primary/5 font-bold"
                    : ""
                }`}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-xs ${
                          i.status === "NEW"
                            ? "border-primary/30 bg-primary/10 text-primary"
                            : "text-muted-foreground"
                        }`}
                      >
                        {t(i.status)}
                      </span>

                      <span className="text-sm font-medium">{i.name}</span>

                      <span className="text-xs text-muted-foreground">
                        {i.email}
                      </span>
                    </div>

                    <div className="mt-1 text-xs text-muted-foreground">
                      {regarding} • {created}
                    </div>

                    <div className="mt-3 line-clamp-3 text-sm text-muted-foreground">
                      {i.message}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
                    {i.status !== "READ" && (
                      <Button
                        variant="link"
                        disabled={isUpdating}
                        title={t("Mark as read")}
                        aria-label={t("Mark as read")}
                        onClick={async () => {
                          try {
                            await updateStatus({
                              id: i.id,
                              status: "READ",
                            });

                            toast.success(t("Marked as read"));
                          } catch (error) {
                            toast.error(
                              getErrorMessage(
                                error,
                                t("Failed to update inquiry."),
                              ),
                            );
                          }
                        }}
                      >
                        <PiEnvelopeSimpleOpen size={20} />
                      </Button>
                    )}

                    {i.status !== "ARCHIVED" && (
                      <Button
                        variant="link"
                        disabled={isUpdating}
                        title={t("Mark as archived")}
                        aria-label={t("Mark as archived")}
                        onClick={async () => {
                          try {
                            await updateStatus({
                              id: i.id,
                              status: "ARCHIVED",
                            });

                            toast.success(t("Marked as archived"));
                          } catch (error) {
                            toast.error(
                              getErrorMessage(
                                error,
                                t("Failed to update inquiry."),
                              ),
                            );
                          }
                        }}
                      >
                        <MdOutlineArchive size={20} />
                      </Button>
                    )}

                    {isAdmin && (
                      <ConfirmDialog
                        title={t("Delete inquiry")}
                        description={t(
                          "This action cannot be undone. This will permanently delete the inquiry.",
                        )}
                        onConfirm={() => handleDeleteInquiry(i.id)}
                        isLoading={deleteInquiry.isPending}
                      >
                        <TbTrashX
                          size={21}
                          className="cursor-pointer text-red-600 hover:text-red-700"
                        />
                      </ConfirmDialog>
                    )}

                    <Link
                      title={t("Open")}
                      aria-label={t("Open")}
                      href={`/admin/inquiries/${i.id}`}
                    >
                      <MdArrowForward size={20} />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!isPlaceholderData && (
        <div className="flex items-center justify-between gap-3 pt-6">
          <PageSizeSelector
            value={pageSize}
            onChange={onPageSizeChange}
            options={[10, 20, 50]}
          />

          {totalPages > 1 && (
            <Pagination
              page={Math.min(page, totalPages)}
              totalPages={totalPages}
              onPageChange={onPageChange}
            />
          )}
        </div>
      )}
    </>
  );
}
