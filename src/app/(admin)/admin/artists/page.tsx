"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "react-i18next";

import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  EnumFilterSelect,
  PageSizeSelector,
  Pagination,
} from "@/components/ui";

import { FiEdit } from "react-icons/fi";
import { MdOutlineAdd } from "react-icons/md";
import { TbTrashX } from "react-icons/tb";

import { AdminResponsiveList } from "@/components/shell/AdminResponsiveList";
import {
  SearchEmptyState,
  SearchInput,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import { useAdminMe } from "@/features/admin/hooks/useAdminMe";
import { usePaginatedArtists } from "@/features/artists/hooks/useArtists";
import { useRemoveArtist } from "@/features/artists/hooks/useRemoveArtist";
import type { ArtistListSort } from "@/features/artists/types";
import { useAdminListQueryParams } from "@/hooks/useAdminListQueryParams";
import { useDebouncedUrlSearch } from "@/hooks/useDebouncedUrlSearch";
import {
  ItemStatus,
  ItemStatusLabels,
  ItemVisibility,
  ItemVisibilityLabels,
} from "@/types/item";

const ARTIST_SORT_OPTIONS = [
  "newest",
  "oldest",
  "name_asc",
  "name_desc",
] as const;

export default function AdminArtistsPage() {
  const { t } = useTranslation();
  const { data: adminData } = useAdminMe();
  const isAdmin = adminData?.user.role === "ADMIN";
  const canEdit = isAdmin || adminData?.user.role === "EDITOR";

  const {
    page,
    pageSize,
    search: urlSearch,
    sort,
    searchParams,
    changePage,
    changePageSize,
    changeSearch,
    changeSort,
    updateParams,
  } = useAdminListQueryParams<ArtistListSort>(
    "newest",
    10,
    ARTIST_SORT_OPTIONS,
  );

  const { search, setSearch } = useDebouncedUrlSearch(urlSearch, changeSearch);

  const status = searchParams.get("status");
  const visibility = searchParams.get("visibility");

  const validStatus = Object.values(ItemStatus).includes(status as ItemStatus)
    ? (status as ItemStatus)
    : undefined;

  const validVisibility = Object.values(ItemVisibility).includes(
    visibility as ItemVisibility,
  )
    ? (visibility as ItemVisibility)
    : undefined;

  const { data, error, isError, isLoading, isFetching } = usePaginatedArtists({
    page,
    pageSize,
    search: urlSearch || undefined,
    status: validStatus,
    visibility: validVisibility,
    sort,
  });

  const removeArtist = useRemoveArtist();

  if (isError && error) throw error;

  // Extract data
  const items = data?.items ?? [];
  const total = data?.meta.total ?? 0;
  const totalPages = data ? Math.ceil(total / data.meta.pageSize) : 0;

  const isPageOutOfRange =
    !isLoading &&
    !isFetching &&
    !isError &&
    totalPages > 0 &&
    page > totalPages;

  const hasSearch = urlSearch.trim().length > 0;
  const hasFilters = Boolean(validStatus || validVisibility);

  const isEmptyDb = !isLoading && total === 0 && !hasSearch && !hasFilters;

  const isSearchEmpty = !isLoading && total === 0 && hasSearch && !hasFilters;

  const isFilterEmpty = !isLoading && total === 0 && hasFilters;

  return (
    <section className="space-y-4">
      {/* ===== HEADER (always visible) ===== */}
      <header className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-semibold tracking-tight">
            {t("Artists")}
          </h1>

          {isAdmin && (
            <Button asChild>
              <Link href="/admin/artists/new">
                <div className="flex items-center gap-1">
                  <MdOutlineAdd size={22} />
                  <span>{t("New Artist")}</span>
                </div>
              </Link>
            </Button>
          )}
        </div>

        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={t("Search artists...")}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <EnumFilterSelect
            value={validStatus}
            onChange={(value) =>
              updateParams({ status: value ?? null, page: 1 })
            }
            enumObject={ItemStatus}
            labels={ItemStatusLabels}
            allLabel="All statuses"
            ariaLabel="Status"
          />

          <EnumFilterSelect
            value={validVisibility}
            onChange={(value) =>
              updateParams({ visibility: value ?? null, page: 1 })
            }
            enumObject={ItemVisibility}
            labels={ItemVisibilityLabels}
            allLabel="All visibility"
            ariaLabel="Visibility"
          />

          <Select
            value={sort}
            onValueChange={(value) => changeSort(value as ArtistListSort)}
          >
            <SelectTrigger aria-label={t("Sort by")}>
              <SelectValue placeholder={t("Sort by")} />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="newest">{t("Newest first")}</SelectItem>
              <SelectItem value="oldest">{t("Oldest first")}</SelectItem>
              <SelectItem value="name_asc">{t("Name A–Z")}</SelectItem>
              <SelectItem value="name_desc">{t("Name Z–A")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </header>

      {/* ===== MAIN CONTENT SWITCH ===== */}
      {isLoading || isFetching ? (
        <Card className="p-4 text-sm text-zinc-500">
          {t("Loading artists…")}
        </Card>
      ) : isPageOutOfRange ? (
        <EmptyState message={t("This page does not exist.")} />
      ) : isEmptyDb ? (
        <EmptyState
          message={t("No artists available yet.")}
          {...(isAdmin
            ? {
                actionHref: "/admin/artists/new",
                actionLabel: t("Create Artist"),
              }
            : {})}
        />
      ) : isSearchEmpty ? (
        <SearchEmptyState query={urlSearch} entityLabel="artists" />
      ) : isFilterEmpty ? (
        <EmptyState message={t("No artists match the selected filters.")} />
      ) : (
        <>
          {/* ===== Responsive table/cards ===== */}
          <AdminResponsiveList
            items={items}
            isLoading={isLoading}
            loadingContent={
              <Card className="p-4 text-sm text-zinc-500">
                {t("Loading artists…")}
              </Card>
            }
            renderTable={(items) => (
              <Card className="p-0">
                <table className="w-full border-t border-zinc-200 text-sm dark:border-zinc-800">
                  <thead className="bg-zinc-50 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
                    <tr>
                      <th className="px-4 py-2">{t("Artist")}</th>
                      <th className="px-4 py-2">{t("Country")}</th>
                      <th className="px-4 py-2">{t("Status")}</th>
                      <th className="px-4 py-2">{t("Visibility")}</th>
                      <th className="px-4 py-2">{t("Artworks")}</th>
                      <th className="px-4 py-2 text-right">{t("Actions")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((artist) => (
                      <tr
                        key={artist.id}
                        className="border-t border-zinc-100 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
                      >
                        {/* Avatar + name */}
                        <td className="px-4 py-2">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900">
                              {artist.avatarUrl ? (
                                <Image
                                  src={artist.avatarUrl}
                                  alt={artist.name}
                                  width={32}
                                  height={32}
                                  className="h-8 w-8 object-cover"
                                />
                              ) : (
                                <span className="text-[10px] text-zinc-400">
                                  {t("NA")}
                                </span>
                              )}
                            </div>
                            <span className="font-medium">{artist.name}</span>
                          </div>
                        </td>

                        {/* Country */}
                        <td className="px-4 py-2">
                          {artist.country || (
                            <span className="text-zinc-400">—</span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="px-4 py-2">
                          <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs font-medium dark:bg-zinc-800">
                            {t(ItemStatusLabels[artist.status])}
                          </span>
                        </td>

                        {/* Visibility */}
                        <td className="px-4 py-2">
                          <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs font-medium dark:bg-zinc-800">
                            {t(ItemVisibilityLabels[artist.visibility])}
                          </span>
                        </td>

                        {/* Artworks count */}
                        <td className="px-4 py-2">
                          <Link
                            href={`/admin/artworks?artistId=${artist.id}`}
                            className="font-medium text-blue-600 hover:underline dark:text-blue-400"
                          >
                            {artist.artworksCount ?? 0}
                          </Link>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-2">
                          <div className="flex items-center justify-end gap-3">
                            {canEdit && (
                              <Link href={`/admin/artists/${artist.id}/edit`}>
                                <FiEdit
                                  size={18}
                                  className="cursor-pointer text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-50"
                                />
                              </Link>
                            )}

                            {isAdmin && (
                              <ConfirmDialog
                                title={t("Delete artist")}
                                description={t(
                                  "This action cannot be undone. The artist can only be deleted if they have no artworks, CMS accounts, or invitations. All inquiries associated with this artist will also be permanently deleted.",
                                )}
                                onConfirm={() => removeArtist.mutate(artist.id)}
                                isLoading={removeArtist.isPending}
                              >
                                <TbTrashX
                                  size={21}
                                  className="cursor-pointer text-red-600 hover:text-red-700"
                                />
                              </ConfirmDialog>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            )}
            renderCards={(items) => (
              <>
                {items.map((artist) => (
                  <Card key={artist.id} className="p-3 text-sm">
                    <div className="flex items-start justify-between gap-2">
                      {/* Avatar + name + country */}
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900">
                          {artist.avatarUrl ? (
                            <Image
                              src={artist.avatarUrl}
                              alt={artist.name}
                              width={40}
                              height={40}
                              className="h-10 w-10 object-cover"
                            />
                          ) : (
                            <span className="text-[10px] text-zinc-400">
                              {t("NA")}
                            </span>
                          )}
                        </div>
                        <div>
                          <div className="font-medium">{artist.name}</div>
                          <div className="text-xs text-zinc-500">
                            {artist.country || t("Unknown country")}
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            {/* Status */}
                            <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs font-medium dark:bg-zinc-800">
                              {t(ItemStatusLabels[artist.status])}
                            </span>

                            {/* Visibility */}
                            <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs font-medium dark:bg-zinc-800">
                              {t(ItemVisibilityLabels[artist.visibility])}
                            </span>

                            {/* Artworks count */}
                            <Link
                              href={`/admin/artworks?artistId=${artist.id}`}
                              className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                            >
                              {t("Artworks")}: {artist.artworksCount ?? 0}
                            </Link>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        {canEdit && (
                          <Link href={`/admin/artists/${artist.id}/edit`}>
                            <FiEdit
                              size={18}
                              className="cursor-pointer text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-50"
                            />
                          </Link>
                        )}

                        {isAdmin && (
                          <ConfirmDialog
                            title={t("Delete artist")}
                            description={t(
                              "This action cannot be undone. The artist can only be deleted if they have no artworks, CMS accounts, or invitations. All inquiries associated with this artist will also be permanently deleted.",
                            )}
                            onConfirm={() => removeArtist.mutate(artist.id)}
                            isLoading={removeArtist.isPending}
                          >
                            <TbTrashX
                              size={21}
                              className="cursor-pointer text-red-600 hover:text-red-700"
                            />
                          </ConfirmDialog>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </>
            )}
          />

          {/* ===== Pagination ===== */}
          {total > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 text-xs">
              <PageSizeSelector
                value={pageSize}
                onChange={changePageSize}
                options={[5, 10, 20, 50]}
              />

              <Pagination
                page={data?.meta.page ?? page}
                totalPages={totalPages}
                onPageChange={changePage}
              />
            </div>
          )}
        </>
      )}
    </section>
  );
}
