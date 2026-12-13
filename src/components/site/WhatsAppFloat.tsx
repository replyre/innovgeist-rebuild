export function WhatsAppFloat({ number }: { number: string }) {
  const text = encodeURIComponent("Hi Innovgeist, I'd like to know more about automation for my business.");
  return (
    <a
      href={`https://wa.me/${number.replace(/\D/g, "")}?text=${text}`}
      aria-label="Chat with Innovgeist on WhatsApp"
      className="fixed end-4 bottom-4 z-30 grid h-[52px] w-[52px] place-items-center rounded-full bg-[#25D366] text-white shadow-lift lg:hidden"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Z" />
      </svg>
    </a>
  );
}
