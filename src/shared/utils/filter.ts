import { getByPath } from "./object";

export type TextFilter = {
  type: "text";
  path: string; // путь к полю, в т.ч. вложенный
  query: string;
};

export type TextAnyFilter = {
  type: "textAny";
  paths: string[]; // несколько путей, матч по любому полю
  query: string;
};

export type BooleanFilter = {
  type: "boolean";
  path: string;
  value: boolean;
};

export type DateRangeFilter = {
  type: "dateRange";
  path: string;
  from?: string | Date;
  to?: string | Date;
};

export type Filter =
  | TextFilter
  | TextAnyFilter
  | BooleanFilter
  | DateRangeFilter;

export function applyFilters<T>(rows: T[], filters: Filter[]): T[] {
  if (!filters.length) return rows;
  return rows.filter((row) => filters.every((f) => matchFilter(row, f)));
}

function matchFilter<T>(row: T, filter: Filter): boolean {
  const value =
    "path" in filter
      ? getByPath<any>(
          row as unknown as Record<string, unknown>,
          (filter as any).path
        )
      : undefined;
  switch (filter.type) {
    case "text": {
      if (filter.query.trim() === "") return true;
      const valStr = value == null ? "" : String(value).toLocaleLowerCase();
      return valStr.includes(filter.query.toLocaleLowerCase());
    }
    case "textAny": {
      if (filter.query.trim() === "") return true;
      const q = filter.query.toLocaleLowerCase();
      return filter.paths.some((p) => {
        const v = getByPath<any>(row as unknown as Record<string, unknown>, p);
        const s = v == null ? "" : String(v).toLocaleLowerCase();
        return s.includes(q);
      });
    }
    case "boolean": {
      return Boolean(value) === filter.value;
    }
    case "dateRange": {
      if (value == null) return false;
      const time = new Date(value).getTime();
      const from = filter.from ? new Date(filter.from).getTime() : -Infinity;
      const to = filter.to ? new Date(filter.to).getTime() : Infinity;
      return time >= from && time <= to;
    }
  }
}
