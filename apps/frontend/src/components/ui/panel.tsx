import type { ReactNode } from "react";

import { cn } from "@/lib/utils";


export function Panel({
  children,
  className,
  id
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn("glass-panel rounded-[30px] p-6 shadow-panel", className)}>
      {children}
    </section>
  );
}
