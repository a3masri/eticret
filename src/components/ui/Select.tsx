import { clsx } from "clsx";
import type { ComponentProps } from "react";

type Props = ComponentProps<"select"> & { label?: string };

export function Select({ className, label, children, ...props }: Props) {
  return (
    <label className="grid gap-1 text-sm">
      {label ? <span className="text-zinc-700">{label}</span> : null}
      <select
        {...props}
        className={clsx(
          "w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 outline-none shadow-sm",
          "focus:border-zinc-300",
          className,
        )}
      >
        {children}
      </select>
    </label>
  );
}

