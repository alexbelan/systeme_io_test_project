import { ReactNode, memo, useCallback, useMemo } from "react";
import { setByPath } from "@shared/utils/object";
import { Input } from "@ui/Input";
import { Checkbox } from "@ui/Checkbox";
import { Select } from "@ui/Select";

export type FieldEditable<T> = boolean | ((value: T) => boolean);

export type FieldConfig<T = any> =
  | {
      type: "text";
      path: string;
      label: string;
      placeholder?: string;
      editable?: FieldEditable<T>;
    }
  | { type: "number"; path: string; label: string; editable?: FieldEditable<T> }
  | {
      type: "boolean";
      path: string;
      label: string;
      editable?: FieldEditable<T>;
    }
  | { type: "date"; path: string; label: string; editable?: FieldEditable<T> }
  | {
      type: "select";
      path: string;
      label: string;
      options: ReadonlyArray<{ value: string; label: string }>;
      placeholder?: string;
      editable?: FieldEditable<T>;
    };

type Props<T> = {
  value: T;
  onChange: (next: T) => void;
  fields: FieldConfig<T>[];
  extra?: ReactNode;
};

export const EditForm = memo(function EditForm<T extends Record<string, any>>({
  value,
  onChange,
  fields,
  extra,
}: Props<T>) {
  const update = useCallback(
    (path: string, next: unknown) => {
      const copy: any = structuredClone(value);
      setByPath(copy, path, next);
      onChange(copy);
    },
    [value, onChange]
  );

  const fieldItems = useMemo(
    () =>
      fields.map((f) => {
        const editable =
          typeof (f as any).editable === "function"
            ? (f as any).editable(value)
            : (f as any).editable !== false;
        if (f.type === "text") {
          return (
            <Field key={f.path} label={f.label}>
              <Input
                aria-label={f.label}
                placeholder={f.placeholder}
                value={String(getValue(value, f.path) ?? "")}
                onChange={(e) => update(f.path, e.target.value)}
                disabled={!editable}
              />
            </Field>
          );
        }
        if (f.type === "number") {
          return (
            <Field key={f.path} label={f.label}>
              <Input
                type="number"
                aria-label={f.label}
                value={Number(getValue(value, f.path) ?? 0)}
                onChange={(e) => update(f.path, Number(e.target.value))}
                disabled={!editable}
              />
            </Field>
          );
        }
        if (f.type === "date") {
          const iso = String(getValue(value, f.path) ?? "");
          const dateVal = iso ? iso.substring(0, 10) : "";
          return (
            <Field key={f.path} label={f.label}>
              <Input
                type="date"
                aria-label={f.label}
                value={dateVal}
                onChange={(e) => update(f.path, e.target.value)}
                disabled={!editable}
              />
            </Field>
          );
        }
        if (f.type === "select") {
          return (
            <Field key={f.path} label={f.label}>
              <Select
                value={String(getValue(value, f.path) ?? "")}
                onValueChange={(v) => update(f.path, v)}
                options={f.options}
                placeholder={f.placeholder ?? f.label}
                className={"w-full"}
              />
            </Field>
          );
        }
        return (
          <Field key={f.path} label={f.label}>
            <Checkbox
              id={f.path}
              checked={Boolean(getValue(value, f.path))}
              onCheckedChange={(v) => update(f.path, v)}
              aria-label={f.label}
              disabled={!editable}
            />
          </Field>
        );
      }),
    [fields, value, update]
  );

  return (
    <div className="grid grid-cols-2 gap-3">
      {fieldItems}
      {extra}
    </div>
  );
});

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs text-foreground/70">{label}</span>
      {children}
    </label>
  );
}

function getValue(obj: any, path: string) {
  const parts = path.split(".");
  let cur = obj;
  for (const p of parts) {
    if (cur == null) return undefined;
    cur = cur[p];
  }
  return cur;
}
