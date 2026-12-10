"use client";

import { MessageCircle } from "lucide-react";

export default function ChatbotFab() {
  return (
    <a
      href="#"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with El-Moore on WhatsApp"
      className="fixed right-5 bottom-[calc(1.25rem+var(--bottom-bar,0px))] z-45 transition-[bottom,transform] duration-300 ease-(--ease-editorial) sm:right-8 sm:bottom-[calc(2rem+var(--bottom-bar,0px))] flex size-[min(3.25rem,60px)] items-center justify-center rounded-full bg-gold text-secondary-foreground shadow-[0_14px_30px_rgba(10,21,18,0.28)] transition-transform hover:scale-105"
    >
      <span className="pointer-events-none absolute -inset-1.5 animate-ping-slow rounded-full border-[1.5px] border-gold/50" />
      <MessageCircle className="h-6 w-6" strokeWidth={2.25} />
    </a>
  );
}
