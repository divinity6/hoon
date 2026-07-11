"use client";

import { useChat } from "@/features/chat";
import { HomeComposer } from "./HomeComposer";
import { HomeMessages } from "./HomeMessages";

export function HomeClient() {
  const { messages, sendMessage } = useChat();
  const hasMessages = messages.length > 0;

  return (
    <div className="flex h-dvh flex-col">
      <header className="px-6 py-4">
        <span className="text-lg font-semibold tracking-tight">mum-mu</span>
      </header>

      {hasMessages ? (
        <main className="flex min-h-0 flex-1 flex-col">
          <HomeMessages messages={messages} />
          <div className="mx-auto w-full max-w-3xl px-4 pb-6">
            <HomeComposer onSend={sendMessage} />
          </div>
        </main>
      ) : (
        <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 pb-24">
          <h1 className="text-center text-3xl font-semibold sm:text-4xl">
            안녕하세요, 무엇이 궁금하신가요?
          </h1>
          <div className="w-full max-w-3xl">
            <HomeComposer onSend={sendMessage} autoFocus />
          </div>
          <p className="text-sm text-muted-foreground">
            hoon의 프로젝트와 기술 스택에 대해 물어보세요
          </p>
        </main>
      )}
    </div>
  );
}
