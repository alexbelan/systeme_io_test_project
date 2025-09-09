import { useEffect, useState } from "react";
import type { Filter } from "@shared/utils/filter";
import type { Product } from "@shared/entities";

export function useProductsPage() {
  const [rows, setRows] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const update = (index: number, next: Product) => {
    const newRows = rows.map((r, i) => (i === index ? next : r));
    setRows(newRows);
    void fetch("/api/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: "products", data: newRows }),
    });
  };
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [filters, setFilters] = useState<Filter[]>([]);
  const [draft, setDraft] = useState<Product | null>(null);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      const qs = new URLSearchParams({ target: "products" });
      for (const f of filters) {
        if (f.type === "text" || f.type === "textAny") {
          if (f.query.trim()) qs.set("q", f.query);
        } else if (f.type === "boolean") {
          qs.set("active", String(f.value));
        } else if (f.type === "dateRange") {
          if (f.from) qs.set("dateFrom", String(f.from));
          if (f.to) qs.set("dateTo", String(f.to));
        }
      }
      try {
        const res = await fetch(`/api/list?${qs.toString()}`);
        const data = (await res.json()) as Product[];
        setRows(data);
      } finally {
        setLoading(false);
      }
    })();
  }, [filters]);

  async function openEdit(index: number) {
    setEditIndex(index);
    const id = rows[index]?.id as number | string;
    const qs = new URLSearchParams({ target: "products", id: String(id) });
    const res = await fetch(`/api/item?${qs.toString()}`);
    const json = (await res.json()) as Product;
    setDraft(json);
  }

  async function onSave(updated: Product) {
    if (editIndex != null) update(editIndex, updated);
    setEditIndex(null);
    setDraft(null);
  }

  function onCancel() {
    setEditIndex(null);
    setDraft(null);
  }

  return {
    rows,
    loading,
    filters,
    setFilters,
    editIndex,
    draft,
    setDraft,
    openEdit,
    onSave,
    onCancel,
  };
}
