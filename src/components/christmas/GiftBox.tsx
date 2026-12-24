import Image from "next/image";
import { cn } from "@/lib/cn";
import styles from "./christmas.module.css";

export function GiftArt({ withSanta = false, priority = false }: { withSanta?: boolean; priority?: boolean }) {
  return (
    <span className={styles.gift}>
      {withSanta && (
        <span className={styles.santaClip}>
          <Image src="/christmas/santa.webp" alt="" width={420} height={548} className={styles.santa} priority={priority} />
        </span>
      )}
      <Image src="/christmas/box.webp" alt="" width={292} height={237} className={styles.box} priority={priority} />
      <Image src="/christmas/lid.webp" alt="" width={335} height={164} className={styles.lid} priority={priority} />
    </span>
  );
}

export function GiftBox({ open, onOpen }: { open: boolean; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      data-open={open}
      aria-label={open ? "Gift opened" : "Open the gift"}
      aria-pressed={open}
      className={styles.stage}
    >
      <GiftArt withSanta priority />
    </button>
  );
}

export function MiniGift({ className }: { className?: string }) {
  return (
    <span className={cn(styles.stage, styles.small, styles.tileBox, "pointer-events-none block", className)}>
      <GiftArt />
    </span>
  );
}
