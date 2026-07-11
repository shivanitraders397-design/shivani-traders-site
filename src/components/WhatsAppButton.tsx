import { MessageCircle } from "lucide-react";

const WHATSAPP_NUMBER = "917006453464";
const WHATSAPP_MSG = encodeURIComponent(
  "Hello Shivani Traders, I'd like to know more about your wholesale collection.",
);

export function WhatsAppButton() {
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MSG}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-8px_rgba(37,211,102,0.6)] transition-transform hover:scale-110 sm:bottom-8 sm:right-8"
    >
      <MessageCircle className="h-6 w-6" fill="currentColor" />
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#25D366] opacity-30" />
    </a>
  );
}
