import { clsx } from "clsx";
import type { ComponentProps } from "react";

type Props = ComponentProps<"input"> & { label?: string; hint?: string };

export function Input({ className, label, hint, ...props }: Props) {
  return (
    <label className="grid gap-1 text-sm">
      {label ? <span className="text-zinc-700">{label}</span> : null}
      <input
        {...props}
        className={clsx(
          "w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 outline-none shadow-sm",
          "placeholder:text-zinc-400 focus:border-zinc-300",
          className,
        )}
      />
      {hint ? <span className="text-xs text-zinc-500">{hint}</span> : null}
    </label>
  );
}

