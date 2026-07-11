export type ChatRole = "user" | "assistant";

/** 대화 메시지 한 건 — id는 리스트 렌더링 key용 (crypto.randomUUID) */
export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
}
