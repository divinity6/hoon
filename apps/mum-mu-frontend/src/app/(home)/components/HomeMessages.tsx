"use client";

import { useEffect, useRef } from "react";
import type { ChatMessage } from "@/features/chat";

interface HomeMessagesProps {
  messages: ChatMessage[];
}

/**
 * 대화 메시지 목록.
 * 사용자 메시지는 우측 말풍선, 어시스턴트 응답은 좌측 일반 텍스트로 렌더링한다.
 */
export function HomeMessages({ messages }: HomeMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // 새 메시지가 추가되면 목록 하단으로 자동 스크롤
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
