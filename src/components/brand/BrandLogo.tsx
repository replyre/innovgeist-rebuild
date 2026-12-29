import { StepIcon } from "@/components/icons";
import { cn } from "@/lib/cn";
import { isAppIcon, logoFor } from "@/site/logos";

export function BrandLogo({ name, size = 20, fallback = "file", className }: { name: string; size?: number; fallback?: string; className?: string }) {
  const src = logoFor(name);
  if (!src) return <StepIcon name={fallback} size={size} className={cn("text-text-2", className)} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" width={size} height={size} loading="lazy" decoding="async" className={cn("shrink-0 object-contain", isAppIcon(src) && "rounded-[22%]", className)} />
  );
}
