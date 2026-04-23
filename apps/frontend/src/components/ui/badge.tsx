import { cn } from "@/lib/utils";


export function Badge({
  children,
  tone = "default"
}: {
  children: string;
  tone?: "default" | "high" | "medium" | "low";
}) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em]",
        tone === "high" && "border-red-500/30 bg-red-500/12 text-red-200",
        tone === "medium" && "border-amber-500/30 bg-amber-500/12 text-amber-200",
        tone === "low" && "border-emerald-500/30 bg-emerald-500/12 text-emerald-200",
        tone === "default" && "border-slate-600 bg-slate-900/70 text-slate-200"
      )}
    >
      {children}
    </span>
  );
}
