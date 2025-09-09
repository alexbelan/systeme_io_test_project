import { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  small?: boolean;
};

export function Button({
  variant = "primary",
  small,
  className = "",
  ...rest
}: Props) {
  const base =
    "inline-flex items-center justify-center rounded-md transition-colors";
  const size = small ? "px-2 py-1 text-sm" : "px-3 py-2";
  const variants: Record<string, string> = {
    primary: "bg-foreground text-background hover:opacity-90",
    secondary:
      "bg-transparent text-foreground border border-foreground/20 hover:bg-foreground/5",
    ghost: "bg-transparent text-foreground hover:bg-foreground/10",
  };
  return (
    <button
      className={`${base} ${size} ${variants[variant]} ${className}`}
      {...rest}
    />
  );
}
