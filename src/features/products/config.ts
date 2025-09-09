import { Column } from "@shared/types";
import { FiltersConfig } from "@components/FiltersBar";
import { Product } from "@shared/entities";

export const PRODUCT_COLUMNS: Column<Product>[] = [
  { key: "id", header: "ID" },
  { key: "name", header: "Name", sortable: true, editable: true },
  { key: "options.amount", header: "Amount", sortable: true, editable: true },
  { key: "active", header: "Active", sortable: true, editable: true },
  { key: "options.size", header: "Size", sortable: true, editable: true },
  { key: "createdAt", header: "Created At", sortable: true },
];

export const PRODUCT_FILTERS: FiltersConfig = {
  text: {
    paths: ["id", "name", "options.size"],
    placeholder: "Search products...",
  },
  booleans: [{ path: "active", label: "Active" }],
  dates: [{ path: "createdAt", label: "Created At" }],
};

export const PRODUCT_EDIT_FIELDS = [
  {
    type: "text",
    path: "name",
    label: "Name",
    editable: (v: any) => v.active !== false,
  } as const,
  { type: "number", path: "options.amount", label: "Amount" } as const,
  {
    type: "select",
    path: "options.size",
    label: "Size",
    options: [
      { value: "XS", label: "XS" },
      { value: "S", label: "S" },
      { value: "M", label: "M" },
      { value: "L", label: "L" },
      { value: "XL", label: "XL" },
      { value: "XXL", label: "XXL" },
    ],
  } as const,
];
