"use client";
import { memo, useCallback, useMemo, useState, type JSX } from "react";
import { Column, SortState } from "@shared/types";
import { sortByPath } from "@shared/utils/sort";
import { getByPath } from "@shared/utils/object";
import { Button } from "@ui/Button";

type Props<T> = {
  rows: T[];
  columns: Column<T>[];
  onEdit?: (row: T, index: number) => void;
  loading?: boolean;
  isRowEditable?: (row: T, index: number) => boolean;
};

function DataTableInner<T>({
  rows,
  columns,
  onEdit,
  loading,
  isRowEditable,
}: Props<T>) {
  const [sort, setSort] = useState<SortState | null>(null);

  const sortedRows = useMemo(() => {
    if (loading || !sort) return rows;
    return sortByPath(rows, sort.key, sort.direction);
  }, [rows, sort, loading]);

  const toggleSort = useCallback(
    (key: string) => {
      if (loading) return;
      setSort((prev) => {
        if (!prev || prev.key !== key) return { key, direction: "asc" };
        return { key, direction: prev.direction === "asc" ? "desc" : "asc" };
      });
    },
    [loading]
  );

  return (
    <div className="w-full overflow-auto border border-foreground/10 rounded-md">
      <table className="w-full border-collapse text-sm">
        <thead className="bg-foreground/5">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className="text-left px-3 py-2 whitespace-nowrap align-middle"
              >
                <div className="inline-flex items-center gap-2">
                  <span>{col.header}</span>
                  {col.sortable && (
                    <Button
                      small
                      variant="ghost"
                      disabled={loading}
                      onClick={() => toggleSort(col.key)}
                    >
                      {sort?.key === col.key
                        ? sort.direction === "asc"
                          ? "▲"
                          : "▼"
                        : "⇅"}
                    </Button>
                  )}
                </div>
              </th>
            ))}
            {onEdit && <th className="px-3 py-2" />}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td
                className="px-3 py-10 text-center text-foreground/60"
                colSpan={columns.length + (onEdit ? 1 : 0)}
                aria-busy="true"
              >
                <div className="inline-flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-foreground/30 border-t-foreground" />
                  Loading...
                </div>
              </td>
            </tr>
          ) : sortedRows.length === 0 ? (
            <tr>
              <td
                className="px-3 py-10 text-center text-foreground/60"
                colSpan={columns.length + (onEdit ? 1 : 0)}
              >
                No data
              </td>
            </tr>
          ) : (
            sortedRows.map((row, rowIndex) => (
              <RowItem
                key={rowIndex}
                row={row}
                rowIndex={rowIndex}
                columns={columns}
                onEdit={onEdit}
                isRowEditable={isRowEditable}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

type RowItemProps<T> = {
  row: T;
  rowIndex: number;
  columns: Column<T>[];
  onEdit?: (row: T, index: number) => void;
  isRowEditable?: (row: T, index: number) => boolean;
};

const RowItem = memo(function RowItem<T>({
  row,
  rowIndex,
  columns,
  onEdit,
  isRowEditable,
}: RowItemProps<T>) {
  return (
    <tr className="border-t border-foreground/10">
      {columns.map((col) => (
        <td key={col.key} className="px-3 py-2 align-top">
          {col.accessor ? (
            col.accessor(row, rowIndex)
          ) : (
            <CellValue
              value={getByPath(
                row as unknown as Record<string, unknown>,
                col.key
              )}
            />
          )}
        </td>
      ))}
      {onEdit && (
        <td className="px-3 py-2 text-right">
          <Button
            onClick={() => onEdit(row, rowIndex)}
            disabled={isRowEditable ? !isRowEditable(row, rowIndex) : false}
            title={
              isRowEditable && !isRowEditable(row, rowIndex)
                ? "Not editable"
                : undefined
            }
          >
            Edit
          </Button>
        </td>
      )}
    </tr>
  );
}) as <T>(p: RowItemProps<T>) => JSX.Element;

export const DataTable = memo(DataTableInner) as <T>(
  props: Props<T>
) => JSX.Element;

function CellValue({ value }: { value: unknown }) {
  if (value == null) return <span className="text-foreground/50">—</span>;
  if (Array.isArray(value)) return <span>[{value.length}]</span>;
  if (value instanceof Date) return <span>{value.toLocaleString()}</span>;
  if (typeof value === "object") return <span>{JSON.stringify(value)}</span>;
  return <span>{String(value)}</span>;
}
