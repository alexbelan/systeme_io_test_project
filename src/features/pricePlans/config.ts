import { Column } from "@shared/types";
import { FiltersConfig } from "@components/FiltersBar";
import { PricePlan } from "@shared/entities";

export const PRICE_PLAN_COLUMNS: Column<PricePlan>[] = [
  { key: "id", header: "ID" },
  { key: "description", header: "Description", sortable: true, editable: true },
  { key: "active", header: "Active", sortable: true, editable: true },
  { key: "createdAt", header: "Created At", sortable: true },
  { key: "removedAt", header: "Removed At", sortable: true },
];

export const PRICE_PLAN_FILTERS: FiltersConfig = {
  text: { paths: ["id", "description"], placeholder: "Search plans..." },
  booleans: [{ path: "active", label: "Active" }],
  dates: [
    { path: "createdAt", label: "Created At" },
    { path: "removedAt", label: "Removed At" },
  ],
};

export const PRICE_PLAN_EDIT_FIELDS = [
  { type: "text", path: "description", label: "Description" } as const,
];
