"use client";

import { useEffect, useRef } from "react";
import type { ChatMessage } from "@/features/chat";

interface ChatMessagesProps {
  messages: ChatMessage[];
}

export function ChatMessages({ messages }: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8">
        {messages.map((message) =>
          message.role === "user" ? (
            <div
              key={message.id}
              className="max-w-[80%] self-end whitespace-pre-wrap rounded-2xl bg-secondary px-4 py-2.5 text-secondary-foreground"
            >
              {message.content}
            </div>
          ) : (
            <div key={message.id} className="whitespace-pre-wrap leading-relaxed">
              {message.content}
            </div>
          ),
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
