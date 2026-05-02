"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bot, Send, User } from "lucide-react";

type ChatMessage = {
  role: "assistant" | "user";
  content: string;
};

export function AssistantChat() {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  async function send() {
    const trimmed = input.trim();
    if (!trimmed || isSending) return;

    setInput("");
    setIsSending(true);
    setMessages((current) => [...current, { role: "user", content: trimmed }]);

    const response = await fetch("/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: trimmed }),
    });
    const data = (await response.json()) as { reply?: string };
    setMessages((current) => [
      ...current,
      { role: "assistant", content: data.reply ?? "I could not complete that." },
    ]);
    setIsSending(false);
    router.refresh();
  }

  return (
    <div className="gradient-border-wrap w-full max-w-2xl">
      <div className="gradient-border-inner flex max-h-[min(48vh,380px)] min-h-[170px] flex-col overflow-hidden shadow-lg shadow-violet-500/10">
        <div className="flex flex-1 flex-col gap-2 overflow-y-auto bg-chat-shine px-3 py-3 md:px-4">
          {messages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 py-4 text-center">
              <p className="font-display text-base font-normal text-stone-700">How can I help?</p>
              <p className="max-w-xs text-sm leading-relaxed text-stone-500">
                Describe a schedule, ask what is running, or say run an automation by name.
              </p>
            </div>
          ) : (
            messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {message.role === "assistant" ? (
                  <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-100 to-sky-100 text-violet-700 ring-1 ring-violet-200/60">
                    <Bot size={14} />
                  </span>
                ) : null}
                <div
                  className={`max-w-[88%] whitespace-pre-wrap rounded-xl px-3 py-2 text-sm leading-relaxed shadow-sm ${
                    message.role === "user"
                      ? "bg-gradient-to-br from-rose-500 via-rose-400 to-amber-400 text-white shadow-rose-300/30"
                      : "border border-white/80 bg-white/85 text-stone-700 ring-1 ring-violet-100/80"
                  }`}
                >
                  {message.content}
                </div>
                {message.role === "user" ? (
                  <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-stone-200 to-stone-300 text-stone-700 ring-1 ring-stone-300/80">
                    <User size={14} />
                  </span>
                ) : null}
              </div>
            ))
          )}
        </div>

        <div className="border-t border-white/70 bg-white/60 p-1.5 backdrop-blur-md">
          <div className="flex gap-1.5 rounded-lg border border-stone-200/60 bg-white/90 p-1 shadow-inner shadow-stone-200/40">
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void send();
                }
              }}
              className="min-w-0 flex-1 rounded-md bg-transparent px-2.5 py-1.5 text-sm text-stone-800 outline-none placeholder:text-stone-400"
              placeholder="Message…"
            />
            <button
              type="button"
              onClick={() => void send()}
              disabled={isSending}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md bg-gradient-to-r from-rose-500 to-violet-600 px-3 py-1.5 text-sm font-semibold text-white shadow-md shadow-violet-500/20 transition hover:brightness-105 disabled:opacity-50"
            >
              <Send size={17} className="opacity-95" />
              <span className="hidden sm:inline">{isSending ? "…" : "Send"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
