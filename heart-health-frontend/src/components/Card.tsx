import React, { PropsWithChildren } from "react";
import clsx from "classnames";

export function Card({
  title,
  subtitle,
  children,
  accent,
}: PropsWithChildren<{
  title: string;
  subtitle?: string;
  accent?: "green" | "yellow" | "red";
}>) {
  const borderClass = {
    green: "border-emerald-300",
    yellow: "border-amber-300",
    red: "border-rose-300",
  }[accent || "green"];

  return (
    <div
      className={clsx(
        "rounded-2xl bg-white shadow-xl border",
        borderClass,
        "p-6 space-y-2"
      )}
    >
      <div>
        <h3 className="text-lg font-semibold">{title}</h3>
        {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
