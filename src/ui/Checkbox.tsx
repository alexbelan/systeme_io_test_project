import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Label } from "@radix-ui/react-label";

type Props = {
  id: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
  label?: string;
  disabled?: boolean;
};

export function Checkbox({
  id,
  checked,
  onCheckedChange,
  label,
  disabled,
}: Props) {
  return (
    <div className="inline-flex items-center gap-2">
      <CheckboxPrimitive.Root
        id={id}
        checked={checked}
        onCheckedChange={(v) => onCheckedChange(Boolean(v))}
        disabled={disabled}
        className="h-4 w-4 rounded border border-foreground/40 data-[state=checked]:bg-foreground data-[state=checked]:text-background flex items-center justify-center"
        aria-label={label}
      >
        <CheckboxPrimitive.Indicator>
          <span className="text-background">✓</span>
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      {label && (
        <Label htmlFor={id} className="text-sm">
          {label}
        </Label>
      )}
    </div>
  );
}
