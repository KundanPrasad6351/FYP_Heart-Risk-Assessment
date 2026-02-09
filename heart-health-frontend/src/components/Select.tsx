import type React from "react";

interface Props extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options: { value: number | string; label: string }[];
}

export function Select({ options, ...rest }: Props) {
  return (
    <select
      {...rest}
      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
    >
      {options.map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  );
}
