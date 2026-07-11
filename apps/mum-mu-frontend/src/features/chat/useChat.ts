"use client";

import { useCallback, useState } from "react";
import type { ChatMessage } from "./types";

const MOCK_REPLY =
  "아직 챗봇을 준비 중이에요. 곧 hoon의 프로젝트와 기술 스택에 대해 무엇이든 답해드릴 수 있도록 연결할 예정입니다.";

/**
 * 채팅 대화 상태를 관리하는 훅.
 * 화면(HomeClient)과 응답 생성 로직 사이의 경계 — 백엔드가 생겨도 이 훅의 인터페이스는 유지된다.
 *
 * @returns messages — 현재 대화 메시지 목록, sendMessage — 사용자 메시지 전송
 */
export const useChat = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const sendMessage = useCallback((content: string) => {
    const trimmed = content.trim();
    if (!trimmed) return;

    // TODO: mum-mu-backend 연결 시 아래 mock 응답을 API 호출로 교체
    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role: "user", content: trimmed },
      { id: crypto.randomUUID(), role: "assistant", content: MOCK_REPLY },
    ]);
  }, []);

  return { messages, sendMessage };
};
