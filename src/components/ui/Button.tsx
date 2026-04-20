import Link from "next/link";
import { clsx } from "clsx";
import type { ComponentProps } from "react";

type Props = ComponentProps<"button"> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
};

export function Button({ className, variant = "primary", ...props }: Props) {
  return (
    <button
      {...props}
      className={clsx(
        "inline-flex select-none items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        variant === "primary" &&
          "btn-primary",
        variant === "secondary" &&
          "bg-white text-zinc-900 shadow-sm ring-1 ring-inset ring-zinc-200 hover:bg-zinc-50 active:bg-zinc-100",
        variant === "ghost" &&
          "bg-transparent text-zinc-900 hover:bg-zinc-100 active:bg-zinc-200",
        variant === "danger" &&
          "bg-red-600 text-white shadow-sm hover:bg-red-700 active:bg-red-800",
        className,
      )}
    />
  );
}

type LinkButtonProps = ComponentProps<typeof Link> & {
  variant?: Props["variant"];
};

export function LinkButton({
  className,
  variant = "primary",
  ...props
}: LinkButtonProps) {
  return (
    <Link
      {...props}
      className={clsx(
        "inline-flex select-none items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition",
        variant === "primary" &&
          "btn-primary",
        variant === "secondary" &&
          "bg-white text-zinc-900 shadow-sm ring-1 ring-inset ring-zinc-200 hover:bg-zinc-50 active:bg-zinc-100",
        variant === "ghost" &&
          "bg-transparent text-zinc-900 hover:bg-zinc-100 active:bg-zinc-200",
        variant === "danger" &&
          "bg-red-600 text-white shadow-sm hover:bg-red-700 active:bg-red-800",
        className,
      )}
    />
  );
}

