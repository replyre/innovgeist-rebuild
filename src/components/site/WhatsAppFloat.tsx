"use client";

import { useEffect, useState } from "react";

export function WhatsAppFloat({ number }: { number: string }) {
  const [scrollShow, setScrollShow] = useState(true);
  const [footerInView, setFooterInView] = useState(false);
  const text = encodeURIComponent("Hi Innovgeist, I'd like to know more about automation for my business.");

  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - last;
        if (y < 240) setScrollShow(true);
        else if (delta > 6) setScrollShow(false);
        else if (delta < -6) setScrollShow(true);
        if (Math.abs(delta) > 6) last = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const footer = document.querySelector("footer");
    const io = footer ? new IntersectionObserver(([e]) => setFooterInView(e.isIntersecting)) : null;
    if (footer && io) io.observe(footer);

    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      io?.disconnect();
    };
  }, []);

  const visible = scrollShow && !footerInView;

  return (
    <a
      href={`https://wa.me/${number.replace(/\D/g, "")}?text=${text}`}
      aria-label="Chat with Innovgeist on WhatsApp"
      aria-hidden={!visible}
      tabIndex={visible ? undefined : -1}
      data-visible={visible}
      className={`fixed end-4 bottom-4 z-30 grid h-[52px] w-[52px] place-items-center rounded-full bg-[#25D366] text-white shadow-lift transition-[opacity,translate] duration-200 motion-reduce:transition-none lg:hidden ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-20 opacity-0"
      }`}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Z" />
      </svg>
    </a>
  );
}
