"use client";

import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  PageSizeSelector,
  Pagination,
  EnumFilterSelect,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import Image from "next/image";
import Link from "next/link";

import { FiEdit } from "react-icons/fi";
import { MdOutlineAdd } from "react-icons/md";
import { TbTrashX } from "react-icons/tb";

import { AdminResponsiveList } from "@/components/shell/AdminResponsiveList";
import { SearchEmptyState, SearchInput } from "@/components/ui";
import { useAdminMe } from "@/features/admin/hooks/useAdminMe";
import { usePaginatedArtworks } from "@/features/artworks/hooks/useArtworks";
import { useRemoveArtwork } from "@/features/artworks/hooks/useRemoveArtwork";
import { useArtists } from "@/features/artists/hooks/useArtists";
import { ArtworkCategory, ArtworkCategoryLabels, type ArtworkListSort } from "@/features/artworks/types";
import { ItemStatus, ItemStatusLabels } from "@/types/item";
import { useAdminListQueryParams } from "@/hooks/useAdminListQueryParams";
import { useDebouncedUrlSearch } from "@/hooks/useDebouncedUrlSearch";
import { useTranslation } from "react-i18next";

const ARTWORK_SORT_OPTIONS = ["newest", "oldest"] as const;

export default function AdminArtworksPage() {
  const { t } = useTranslation();
  const { data: adminData } = useAdminMe();

  const isAdmin = adminData?.user.role === "ADMIN";

  const {
    page, pageSize, search: urlSearch, sort, searchParams,
    changePage, changePageSize, changeSearch, changeSort, updateParams,
  } = useAdminListQueryParams<ArtworkListSort>("newest", 10, ARTWORK_SORT_OPTIONS);
  const { search, setSearch } = useDebouncedUrlSearch(urlSearch, changeSearch);
  const { data: artists = [] } = useArtists();

  const rawStatus = searchParams.get("status");
  const status = Object.values(ItemStatus).includes(rawStatus as ItemStatus)
    ? (rawStatus as ItemStatus) : undefined;
  const rawCategory = searchParams.get("category");
  const category = Object.values(ArtworkCategory).includes(rawCategory as ArtworkCategory)
    ? (rawCategory as ArtworkCategory) : undefined;
  const rawArtistId = searchParams.get("artistId");
  const parsedArtistId = rawArtistId ? Number(rawArtistId) : NaN;
  const artistId = Number.isSafeInteger(parsedArtistId) && parsedArtistId > 0
    ? parsedArtistId : undefined;

  const { data, isLoading, isFetching, isError, error } = usePaginatedArtworks({
    page, pageSize, search: urlSearch || undefined, status, category, artistId, sort,
  });

  const removeArtwork = useRemoveArtwork();

  if (isError && error) throw error;

  // Extract data
  const items = data?.items ?? [];
  const total = data?.meta.total ?? 0;
  const totalPages = data ? Math.ceil(total / data.meta.pageSize) : 0;

  const hasSearch = urlSearch.trim().length > 0;
  const hasFilters = Boolean(status || category || artistId);
  const isEmptyDb = !isLoading && total === 0 && !hasSearch && !hasFilters;
  const isSearchEmpty = !isLoading && total === 0 && hasSearch && !hasFilters;
  const isFilterEmpty = !isLoading && total === 0 && hasFilters;
  const isPageOutOfRange = !isLoading && !isFetching && !isError && totalPages > 0 && page > totalPages;

  return (
    <section className="space-y-4">
      {/* ===== HEADER (always visible) ===== */}
      <header className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-semibold tracking-tight">
            {t("Artworks")}
          </h1>

          <Button asChild>
            <Link href="/admin/artworks/new">
              <div className="flex items-center gap-1">
                <MdOutlineAdd size={22} />
                <span>{t("New Artwork")}</span>
              </div>
            </Link>
          </Button>
        </div>

        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={t("Search artworks...")}
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <EnumFilterSelect
            value={status}
            onChange={(value) => updateParams({ status: value, page: 1 })}
            enumObject={ItemStatus}
            labels={ItemStatusLabels}
            allLabel="All statuses"
            ariaLabel="All statuses"
          />
          <EnumFilterSelect
            value={category}
            onChange={(value) => updateParams({ category: value, page: 1 })}
            enumObject={ArtworkCategory}
            labels={ArtworkCategoryLabels}
            allLabel="All categories"
            ariaLabel="All categories"
          />
          <Select
            value={artistId ? String(artistId) : "all"}
            onValueChange={(value) => updateParams({ artistId: value === "all" ? null : value, page: 1 })}
          >
            <SelectTrigger aria-label={t("Artist")}><SelectValue placeholder={t("All artists")} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("All artists")}</SelectItem>
              {artists.map((artist) => (
                <SelectItem key={artist.id} value={String(artist.id)}>{artist.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(value) => changeSort(value as ArtworkListSort)}>
            <SelectTrigger aria-label={t("Sort by")}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">{t("Newest first")}</SelectItem>
              <SelectItem value="oldest">{t("Oldest first")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </header>

      {/* ===== MAIN CONTENT SWITCH ===== */}
      {isLoading || isFetching ? (
        <Card className="p-4 text-sm text-zinc-500">
          {t("Loading artworks…")}
        </Card>
      ) : isPageOutOfRange ? (
        <EmptyState message={t("This page does not exist.")} />
      ) : isEmptyDb ? (
        <EmptyState
          message={t("No artworks available yet.")}
          actionHref="/admin/artworks/new"
          actionLabel={t("Create Artwork")}
        />
      ) : isSearchEmpty ? (
        <SearchEmptyState query={urlSearch} entityLabel="artworks" />
      ) : isFilterEmpty ? (
        <EmptyState message={t("No artworks match the selected filters.")} />
      ) : (
        <>
          {/* ===== Responsive table/cards ===== */}
          <AdminResponsiveList
            items={items}
            isLoading={isLoading}
            loadingContent={
              <Card className="p-4 text-sm text-zinc-500">
                {t("Loading artworks…")}
              </Card>
            }
            renderTable={(items) => (
              <Card className="p-0">
                <table className="w-full border-t border-zinc-200 text-sm dark:border-zinc-800">
                  <thead className="bg-zinc-50 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
                    <tr>
                      <th className="px-4 py-2 w-20">{t("Image")}</th>
                      <th className="px-4 py-2">{t("Title")}</th>
                      <th className="px-4 py-2">{t("Artist")}</th>
                      <th className="px-4 py-2">{t("Status")}</th>
                      <th className="px-4 py-2 text-right">{t("Actions")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((artwork) => (
                      <tr
                        key={artwork.id}
                        className="border-t border-zinc-100 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
                      >
                        {/* Thumbnail */}
                        <td className="px-4 py-2">
                          <div className="h-12 w-12 overflow-hidden rounded border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 flex items-center justify-center">
                            {artwork.imageUrl ? (
                              <Image
                                src={artwork.imageUrl}
                                alt={artwork.title}
                                width={80}
                                height={80}
                                className="h-12 w-auto object-contain"
                              />
                            ) : (
                              <span className="text-[10px] text-zinc-400">
                                {t("No image")}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Title */}
                        <td className="px-4 py-2">{artwork.title}</td>

                        {/* Artist */}
                        <td className="px-4 py-2">{artwork.artist.name}</td>
                        <td className="px-4 py-2">{t(ItemStatusLabels[artwork.status])}</td>

                        {/* Actions */}
                        <td className="px-4 py-2">
                          <div className="flex items-center justify-end gap-3">
                            <Link href={`/admin/artworks/${artwork.id}/edit`}>
                              <FiEdit
                                size={18}
                                className="cursor-pointer text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-50"
                              />
                            </Link>

                            {isAdmin && (
                              <ConfirmDialog
                                title={t("Delete artwork")}
                                description={t(
                                  "This action cannot be undone. This will permanently delete the artwork.",
                                )}
                                onConfirm={() =>
                                  removeArtwork.mutate(artwork.id)
                                }
                                isLoading={removeArtwork.isPending}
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
                {items.map((artwork) => (
                  <Card
                    key={artwork.id}
                    className="flex flex-col gap-2 p-3 text-sm"
                  >
                    <div className="flex gap-3">
                      {/* Thumbnail */}
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 flex items-center justify-center">
                        {artwork.imageUrl ? (
                          <Image
                            src={artwork.imageUrl}
                            alt={artwork.title}
                            width={100}
                            height={100}
                            className="h-16 w-auto object-contain"
                          />
                        ) : (
                          <span className="text-[10px] text-zinc-400">
                            {t("No image")}
                          </span>
                        )}
                      </div>

                      {/* Text + actions */}
                      <div className="flex flex-1 flex-col gap-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-medium">{artwork.title}</div>
                            <div className="text-xs text-zinc-500">
                              {artwork.artist.name}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <Link href={`/admin/artworks/${artwork.id}/edit`}>
                              <FiEdit
                                size={18}
                                className="cursor-pointer text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-50"
                              />
                            </Link>

                            {isAdmin && (
                              <ConfirmDialog
                                title={t("Delete artwork")}
                                description={t(
                                  "This action cannot be undone. This will permanently delete the artwork.",
                                )}
                                onConfirm={() =>
                                  removeArtwork.mutate(artwork.id)
                                }
                                isLoading={removeArtwork.isPending}
                              >
                                <TbTrashX
                                  size={21}
                                  className="cursor-pointer text-red-600 hover:text-red-700"
                                />
                              </ConfirmDialog>
                            )}
                          </div>
                        </div>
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
