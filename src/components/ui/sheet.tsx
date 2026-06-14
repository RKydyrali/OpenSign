"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SheetProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

interface SheetContentProps extends React.HTMLAttributes<HTMLDivElement> {
  side?: "left" | "right";
}

/**
 * Lightweight sheet panel (mobile-friendly drawer).
 */
export function Sheet({ open, onOpenChange, children }: SheetProps): JSX.Element | null {
  if (!open) {
    return null;
  }
  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        className="absolute inset-0 bg-black/80"
        aria-label="Close sheet"
        onClick={() => onOpenChange?.(false)}
      />
      {children}
    </div>
  );
}

export function SheetContent({
  className,
  side = "right",
  children,
  ...props
}: SheetContentProps): JSX.Element {
  return (
    <div
      className={cn(
        "fixed z-50 h-full w-3/4 max-w-sm border bg-background p-6 shadow-lg",
        side === "right" ? "right-0 top-0" : "left-0 top-0",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
