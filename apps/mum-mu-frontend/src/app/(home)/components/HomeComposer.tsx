"use client";

import { useRef, useState } from "react";
import { Button } from "@hoon/ui";

interface HomeComposerProps {
  onSend: (content: string) => void;
  autoFocus?: boolean;
}

export function HomeComposer({ onSend, autoFocus = false }: HomeComposerProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const canSend = value.trim().length > 0;

  const handleSend = () => {
    if (!canSend) return;
    onSend(value);
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        handleSend();
      }}
      className="rounded-2xl border border-border bg-background p-3 shadow-sm transition-shadow focus-within:shadow-md"
    >
      <textarea
        ref={textareaRef}
        value={value}
        rows={2}
        autoFocus={autoFocus}
        placeholder="무엇이든 물어보세요"
        aria-label="메시지 입력"
        className="max-h-40 w-full resize-none bg-transparent px-1 py-1 outline-none placeholder:text-muted-foreground"
        onChange={(event) => {
          setValue(event.target.value);
          event.target.style.height = "auto";
          event.target.style.height = `${event.target.scrollHeight}px`;
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            handleSend();
          }
        }}
      />
      <div className="flex items-center justify-end">
        <Button
          type="submit"
          size="icon"
          disabled={!canSend}
          aria-label="메시지 전송"
          className="h-8 w-8 rounded-full"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M8 13V3" />
            <path d="M3.5 7.5 8 3l4.5 4.5" />
          </svg>
        </Button>
      </div>
    </form>
  );
}
