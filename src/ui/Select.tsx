import * as SelectPrimitive from "@radix-ui/react-select";

type Option = { value: string; label: string };

type Props = {
  value: string;
  onValueChange: (v: string) => void;
  options: ReadonlyArray<Option>;
  placeholder?: string;
  className?: string;
};

export function Select({
  value,
  onValueChange,
  options,
  placeholder,
  className = "",
}: Props) {
  return (
    <SelectPrimitive.Root value={value} onValueChange={onValueChange}>
      <SelectPrimitive.Trigger
        className={`inline-flex items-center justify-between gap-2 border border-foreground/20 rounded px-2 py-1 bg-transparent ${className}`}
        aria-label={placeholder}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon>▾</SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={4}
          className="z-[70] rounded-md border border-foreground/10 bg-background shadow-md"
        >
          <SelectPrimitive.Viewport className="py-1 min-w-[160px]">
            {options.map((opt) => (
              <SelectPrimitive.Item
                key={opt.value}
                value={opt.value}
                className="px-3 py-2 text-sm hover:bg-foreground/10 cursor-pointer outline-none"
              >
                <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
