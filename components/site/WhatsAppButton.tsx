import { WhatsAppIcon } from "./Brand";

/** Floating WhatsApp button — fixed bottom-left on every public page. */
export default function WhatsAppButton({ number, message, label }: { number: string; message: string; label: string }) {
  const href = `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="group fixed bottom-5 left-5 z-50 flex items-center"
      dir="ltr"
    >
      <span className="relative flex h-14 w-14 shrink-0">
      <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-40 animate-ping [animation-duration:2.4s]" />
      <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-[#25D366]/40 ring-4 ring-white transition-transform duration-200 group-hover:scale-110">
        <WhatsAppIcon className="h-8 w-8" />
      </span>
      </span>
      <span className="pointer-events-none ms-3 hidden whitespace-nowrap rounded-full bg-navy-900 px-4 py-2 text-sm font-medium text-white opacity-0 shadow-lg transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 sm:block -translate-x-2">
        {label}
      </span>
    </a>
  );
}
