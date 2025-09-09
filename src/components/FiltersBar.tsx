"use client";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@ui/Button";
import { Select } from "@ui/Select";
import type { Filter } from "@shared/utils/filter";

export type FiltersConfig = {
  text?: { paths: string[]; placeholder?: string };
  booleans?: { path: string; label: string }[];
  dates?: { path: string; label: string }[];
};

type Props = {
  config: FiltersConfig;
  onChange: (filters: Filter[]) => void;
};

export const FiltersBar = memo(function FiltersBar({
  config,
  onChange,
}: Props) {
  const [query, setQuery] = useState("");
  const [boolStates, setBoolStates] = useState<
    Record<string, "all" | "true" | "false">
  >({});
  const [dateFrom, setDateFrom] = useState<Record<string, string>>({});
  const [dateTo, setDateTo] = useState<Record<string, string>>({});
  const [lastEmittedKey, setLastEmittedKey] = useState<string>("");

  const filters = useMemo<Filter[]>(() => {
    const f: Filter[] = [];
    if (config.text && query.trim()) {
      f.push({ type: "textAny", paths: config.text.paths, query });
    }
    if (config.booleans) {
      for (const b of config.booleans) {
        const state = boolStates[b.path];
        if (state === "true")
          f.push({ type: "boolean", path: b.path, value: true });
        if (state === "false")
          f.push({ type: "boolean", path: b.path, value: false });
      }
    }
    if (config.dates) {
      for (const d of config.dates) {
        const from = dateFrom[d.path];
        const to = dateTo[d.path];
        if (from || to) f.push({ type: "dateRange", path: d.path, from, to });
      }
    }
    return f;
  }, [config, query, boolStates, dateFrom, dateTo]);

  useEffect(() => {
    const key = JSON.stringify(filters);
    if (key !== lastEmittedKey) {
      onChange(filters);
      setLastEmittedKey(key);
    }
  }, [filters, onChange, lastEmittedKey]);

  const clearAll = useCallback(() => {
    setQuery("");
    setBoolStates({});
    setDateFrom({});
    setDateTo({});
    onChange([]);
  }, [onChange]);

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-md border border-foreground/10 bg-foreground/5 p-3">
      {config.text && (
        <label className="flex flex-col gap-1">
          <span className="text-xs text-foreground/70">Search</span>
          <input
            aria-label="Search"
            className="border border-foreground/20 rounded px-2 py-1 bg-transparent min-w-[220px]"
            placeholder={config.text.placeholder ?? "Search..."}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      )}
      {config.booleans?.map((b) => (
        <label key={b.path} className="flex flex-col gap-1">
          <span className="text-xs text-foreground/70">{b.label}</span>
          <Select
            value={boolStates[b.path] ?? "all"}
            onValueChange={(v) =>
              setBoolStates((s) => ({
                ...s,
                [b.path]: v as "all" | "true" | "false",
              }))
            }
            options={[
              { value: "all", label: "All" },
              { value: "true", label: "True" },
              { value: "false", label: "False" },
            ]}
            placeholder={b.label}
          />
        </label>
      ))}
      {config.dates?.map((d) => (
        <div key={d.path} className="flex flex-col gap-1">
          <span className="text-xs text-foreground/70">{d.label}</span>
          <div className="flex items-center gap-2">
            <input
              aria-label={`${d.label} from`}
              className="border border-foreground/20 rounded px-2 py-1 bg-transparent"
              type="date"
              value={dateFrom[d.path] ?? ""}
              onChange={(e) =>
                setDateFrom((s) => ({ ...s, [d.path]: e.target.value }))
              }
            />
            <span className="text-xs text-foreground/60">to</span>
            <input
              aria-label={`${d.label} to`}
              className="border border-foreground/20 rounded px-2 py-1 bg-transparent"
              type="date"
              value={dateTo[d.path] ?? ""}
              onChange={(e) =>
                setDateTo((s) => ({ ...s, [d.path]: e.target.value }))
              }
            />
          </div>
        </div>
      ))}
      <div className="ml-auto">
        <Button variant="secondary" onClick={clearAll}>
          Clear
        </Button>
      </div>
    </div>
  );
});
