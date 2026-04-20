"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@/components/ui/Button";

export function AddToCartButton({
  productId,
  disabled,
  variant = "primary",
  label = "Add to cart",
}: {
  productId: string;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  label?: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <Button
      type="button"
      disabled={disabled || pending}
      onClick={() => {
        start(async () => {
          const res = await fetch("/api/cart/add", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ productId, quantity: 1 }),
          });

          if (res.status === 401) {
            router.push("/auth");
            return;
          }

          if (!res.ok) {
            alert("Could not add to cart.");
            return;
          }

          router.refresh();
        });
      }}
      className="w-full"
      variant={variant}
    >
      {label}
    </Button>
  );
}

