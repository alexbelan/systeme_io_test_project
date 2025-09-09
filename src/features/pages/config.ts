import { Column } from "@shared/types";
import { FiltersConfig } from "@components/FiltersBar";
import { CmsPage } from "@shared/entities";

export const PAGES_COLUMNS: Column<CmsPage>[] = [
  { key: "id", header: "ID" },
  { key: "title", header: "Title", sortable: true, editable: true },
  { key: "updatedAt", header: "Updated At", sortable: true },
  { key: "active", header: "Active", sortable: true, editable: true },
  { key: "publishedAt", header: "Published At", sortable: true },
];

export const PAGES_FILTERS: FiltersConfig = {
  text: { paths: ["id", "title"], placeholder: "Search pages..." },
  booleans: [{ path: "active", label: "Active" }],
  dates: [
    { path: "publishedAt", label: "Published At" },
    { path: "updatedAt", label: "Updated At" },
  ],
};

export const PAGES_EDIT_FIELDS = [
  { type: "text", path: "title", label: "Title" } as const,
  { type: "text", path: "publishedAt", label: "Published At" } as const,
];
