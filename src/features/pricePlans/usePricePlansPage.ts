import { useEffect, useState } from "react";
import type { Filter } from "@shared/utils/filter";
import type { PricePlan } from "@shared/entities";

export function usePricePlansPage() {
  const [rowsRaw, setRows] = useState<PricePlan[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const update = (index: number, next: PricePlan) => {
    setRows((prev) => prev.map((r, i) => (i === index ? next : r)));
    void fetch("/api/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: "price-plans", data: rowsRaw }),
    });
  };
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [filters, setFilters] = useState<Filter[]>([]);
  const [draft, setDraft] = useState<PricePlan | null>(null);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      const qs = new URLSearchParams({ target: "price-plans" });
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
        const data = (await res.json()) as PricePlan[];
        setRows(data);
      } finally {
        setLoading(false);
      }
    })();
  }, [filters]);

  const current = editIndex != null ? rowsRaw[editIndex] : null;

  async function openEdit(index: number) {
    setEditIndex(index);
    const id = rowsRaw[index]?.id as number | string;
    const qs = new URLSearchParams({ target: "price-plans", id: String(id) });
    const res = await fetch(`/api/item?${qs.toString()}`);
    const json = (await res.json()) as PricePlan;
    setDraft(json);
  }

  async function onSave(updated: PricePlan) {
    if (editIndex != null) update(editIndex, updated);
    setEditIndex(null);
    setDraft(null);
  }

  function onCancel() {
    setEditIndex(null);
    setDraft(null);
  }

  return {
    rows: rowsRaw,
    loading,
    setFilters,
    editIndex,
    draft,
    setDraft,
    openEdit,
    onSave,
    onCancel,
  };
}
