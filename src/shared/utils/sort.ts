import { getByPath } from "./object";

export function compareValues(a: unknown, b: unknown): number {
  if (a == null && b == null) return 0;
  if (a == null) return -1;
  if (b == null) return 1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  const aStr = String(a).toLocaleLowerCase();
  const bStr = String(b).toLocaleLowerCase();
  return aStr.localeCompare(bStr);
}

export function sortByPath<T>(
  data: T[],
  path: string,
  direction: "asc" | "desc"
) {
  const sorted = [...data].sort((rowA, rowB) => {
    const valA = getByPath(rowA as unknown as Record<string, unknown>, path);
    const valB = getByPath(rowB as unknown as Record<string, unknown>, path);
    return compareValues(valA, valB);
  });
  if (direction === "desc") sorted.reverse();
  return sorted;
}
