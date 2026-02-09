import React from "react";

interface Props extends React.InputHTMLAttributes<HTMLInputElement> {}

export function NumberInput(props: Props) {
  return (
    <input
      type="number"
      {...props}
      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
    />
  );
}
