import { ReactNode } from "react";

export type SortDirection = "asc" | "desc";

export type SortState = {
  key: string;
  direction: SortDirection;
};

export type Accessor<T> = (row: T, rowIndex: number) => ReactNode;

export type Column<T> = {
  key: string; // путь до поля, например: "name" или "options.size"
  header: ReactNode;
  accessor?: Accessor<T>;
  sortable?: boolean;
  editable?: boolean;
};

export type EditFieldRule = {
  key: string;
  editable: boolean | ((row: unknown) => boolean);
};
