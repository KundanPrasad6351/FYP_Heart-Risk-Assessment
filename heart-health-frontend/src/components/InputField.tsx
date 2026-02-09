import type { ReactNode } from "react";

interface Props {
  label: string;
  children: ReactNode;
  hint?: string;
}

export function InputField({ label, children, hint }: Props) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium text-slate-600">
      {label}
      {children}
      {hint && <span className="text-xs text-slate-400">{hint}</span>}
    </label>
  );
}
