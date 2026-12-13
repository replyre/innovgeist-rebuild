import { cn } from "@/lib/cn";
import { LOGO_MARK_PATH } from "./mark-path";

export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 225 180"
      className={cn("h-6 w-auto", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path fill="currentColor" d={LOGO_MARK_PATH} />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-n-900", className)}>
      <LogoMark className="h-[22px]" />
      <span className="text-[18px] font-[650] tracking-[-0.015em] [font-stretch:92%]">Innovgeist</span>
    </span>
  );
}
