import { cn } from "@/lib/cn";

const MARK =
  "M89 23a23.5 23.5 0 1 0 47 0a23.5 23.5 0 1 0 -47 0ZM88.35 55.75C91.35 60.95 102.5 65 112.5 65C122.5 65 133.65 60.95 136.65 55.75A23.5 23.5 0 1 1 136.65 79.25C133.65 74.05 122.5 70 112.5 70C102.5 70 91.35 74.05 88.35 79.25A23.5 23.5 0 1 1 88.35 55.75ZM43.85 100.25C46.85 105.45 58 109.5 68 109.5C78 109.5 89.15 105.45 92.15 100.25A23.5 23.5 0 1 1 92.15 123.75C89.15 118.55 78 114.5 68 114.5C58 114.5 46.85 118.55 43.85 123.75A23.5 23.5 0 1 1 43.85 100.25ZM178 112a23.5 23.5 0 1 0 47 0a23.5 23.5 0 1 0 -47 0ZM88.35 144.75C91.35 149.95 102.5 154 112.5 154C122.5 154 133.65 149.95 136.65 144.75A23.5 23.5 0 1 1 136.65 168.25C133.65 163.05 122.5 159 112.5 159C102.5 159 91.35 163.05 88.35 168.25A23.5 23.5 0 1 1 88.35 144.75Z";

export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 225 180"
      className={cn("h-6 w-auto", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path fill="currentColor" d={MARK} />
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
