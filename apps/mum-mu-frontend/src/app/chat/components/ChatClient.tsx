"use client";

import { useChat } from "@/features/chat";
import { ChatComposer } from "./ChatComposer";
import { ChatMessages } from "./ChatMessages";

/**
 * 채팅 화면의 클라이언트 경계 루트.
 * 채팅 상태(useChat)를 소유하고, 메시지 유무에 따라
 * 첫 화면(중앙 인사말 + 입력창) ↔ 대화 뷰(메시지 목록 + 하단 입력창)를 전환한다.
 */
export function ChatClient() {
  const { messages, sendMessage } = useChat();
  const hasMessages = messages.length > 0;

  return (
    <div className="flex h-dvh flex-col">
      <header className="px-6 py-4">
        <span className="text-lg font-semibold tracking-tight">mum-mu</span>
      </header>

      {hasMessages ? (
        <main className="flex min-h-0 flex-1 flex-col">
          <ChatMessages messages={messages} />
          <div className="mx-auto w-full max-w-3xl px-4 pb-6">
            <ChatComposer onSend={sendMessage} />
          </div>
        </main>
      ) : (
        <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 pb-24">
          <h1 className="text-center text-3xl font-semibold sm:text-4xl">
            안녕하세요, 무엇이 궁금하신가요?
          </h1>
          <div className="w-full max-w-3xl">
            <ChatComposer onSend={sendMessage} autoFocus />
          </div>
          <p className="text-sm text-muted-foreground">
            hoon의 프로젝트와 기술 스택에 대해 물어보세요
          </p>
        </main>
      )}
    </div>
  );
}
