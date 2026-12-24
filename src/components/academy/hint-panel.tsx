"use client";

import * as React from "react";
import { Lightbulb, ChevronDown, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { RoomHint } from "@/lib/academy/types";

export function HintPanel({ hints }: { hints: readonly [RoomHint, RoomHint, RoomHint] }) {
  const [unlockedLevel, setUnlockedLevel] = React.useState<0 | 1 | 2 | 3>(0);

  const revealNext = () => {
    setUnlockedLevel((prev) => (prev < 3 ? ((prev + 1) as 1 | 2 | 3) : 3));
  };

  return (
    <div className="space-y-3 rounded-2xl border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-amber-500" aria-hidden="true" />
          <h3 className="text-sm font-bold">Gợi ý mở dần (3 cấp)</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Đã mở {unlockedLevel}/3</span>
          {unlockedLevel < 3 ? (
            <Button type="button" size="sm" variant="outline" onClick={revealNext}>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              Mở gợi ý cấp {unlockedLevel + 1}
            </Button>
          ) : null}
        </div>
      </div>

      {unlockedLevel === 0 ? (
        <p className="text-xs leading-relaxed text-muted-foreground">
          Hãy thử làm trước rồi nhấn “Kiểm tra”. Nếu bị kẹt, bạn có thể mở lần lượt từng cấp gợi ý
          từ câu hỏi định hướng đến ví dụ tương tự.
        </p>
      ) : (
        <ol className="space-y-2.5">
          {hints.map((hint) => {
            const isOpen = hint.level <= unlockedLevel;
            return (
              <li
                key={hint.level}
                className={`rounded-xl border p-3 text-sm ${
                  isOpen ? "border-amber-500/30 bg-amber-500/5" : "bg-muted/30 text-muted-foreground"
                }`}
              >
                <p className="flex items-center gap-1.5 text-xs font-bold">
                  {!isOpen ? <Lock className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                  {hint.title}
                </p>
                {isOpen ? (
                  <>
                    <p className="mt-1.5 text-sm leading-relaxed">{hint.body}</p>
                    {hint.exampleCode ? (
                      <pre className="academy-code-editor mt-2 overflow-x-auto rounded-lg p-3 text-xs">
                        <code>{hint.exampleCode}</code>
                      </pre>
                    ) : null}
                  </>
                ) : (
                  <p className="mt-1 text-xs">Mở gợi ý trước đó để xem cấp này.</p>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
